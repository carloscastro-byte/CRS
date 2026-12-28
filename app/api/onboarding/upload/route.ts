import { randomBytes } from 'node:crypto'
import { del, put } from '@vercel/blob'
import { and, count, eq } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { onboardingDocuments, onboardingProfiles } from '@/lib/db/schema'
import { ALLOWED_UPLOAD_TYPES, MAX_UPLOAD_BYTES, slotFor } from '@/lib/onboarding/config'
import { encryptFile } from '@/lib/onboarding/crypto'
import { computeProgress, isLocked, loadOnboarding } from '@/lib/onboarding/data'

const MAX_FILES_PER_SLOT = 4
const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
}

async function isTrustedOrigin(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin || origin === 'null') return false
  const context = await auth.$context
  return context.trustedOrigins.includes(origin)
}

async function authorize(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 })
  if (!(await isTrustedOrigin(request))) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  return session.user.id
}

function matchesSignature(buf: Buffer, type: string) {
  const hex = buf.subarray(0, 12).toString('hex')
  if (type === 'image/jpeg') return hex.startsWith('ffd8ff')
  if (type === 'image/png') return hex.startsWith('89504e47')
  if (type === 'image/webp') return hex.startsWith('52494646') && hex.slice(16, 24) === '57454250'
  if (type === 'application/pdf') return hex.startsWith('25504446')
  return false
}

const safeSegment = (v: string) => v.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80)

export async function POST(request: NextRequest) {
  try {
    const userId = await authorize(request)
    if (userId instanceof Response) return userId

    const data = await loadOnboarding(userId)
    if (!data.profile) return NextResponse.json({ error: 'Save your profile first.' }, { status: 400 })
    if (isLocked(data.profile.status)) {
      return NextResponse.json({ error: 'Your packet is locked while under review.' }, { status: 409 })
    }
    if (!computeProgress(data).waiverSigned) {
      return NextResponse.json(
        { error: 'Sign the Document Authorization and Waiver before uploading.' },
        { status: 403 },
      )
    }

    const formData = await request.formData()
    const slot = slotFor(String(formData.get('kind') ?? ''))
    if (!slot) return NextResponse.json({ error: 'Choose a document type.' }, { status: 400 })
    if (slot.perDiemOnly && !data.profile.perDiem) {
      return NextResponse.json({ error: 'Per diem is not selected on your profile.' }, { status: 400 })
    }
    if (data.documents.filter((d) => d.kind === slot.kind).length >= MAX_FILES_PER_SLOT) {
      return NextResponse.json(
        { error: `You can upload up to ${MAX_FILES_PER_SLOT} files for this item. Remove one first.` },
        { status: 400 },
      )
    }

    const file = formData.get('file')
    if (
      !(file instanceof File) ||
      file.size === 0 ||
      file.size > MAX_UPLOAD_BYTES ||
      !ALLOWED_UPLOAD_TYPES.includes(file.type)
    ) {
      return NextResponse.json({ error: 'Upload a JPEG, PNG, WebP, or PDF up to 4 MB.' }, { status: 400 })
    }

    const ext = EXTENSIONS[file.type]
    const stamp = new Date().toISOString().slice(0, 10)
    const pathname = `onboarding/${safeSegment(userId)}/${slot.folder}/${slot.kind}-${stamp}-${randomBytes(6).toString('hex')}.${ext}`
    const displayName =
      file.name
        .replace(/[^a-zA-Z0-9._ -]/g, '_')
        .slice(0, 100)
        .trim() || `${slot.kind}.${ext}`

    const plain = Buffer.from(await file.arrayBuffer())
    if (!matchesSignature(plain, file.type)) {
      return NextResponse.json({ error: 'That file does not look like a valid image or PDF.' }, { status: 400 })
    }
    const sealed = encryptFile(plain, pathname)
    const blob = await put(pathname, sealed.body, {
      access: 'private',
      contentType: 'application/octet-stream',
      addRandomSuffix: false,
      allowOverwrite: false,
    })

    let result: { id: number } | { error: string; status: number }
    try {
      result = await db.transaction(async (tx) => {
        // Locking the profile row serializes concurrent uploads and packet submission for this user.
        const [profile] = await tx
          .select({ status: onboardingProfiles.status })
          .from(onboardingProfiles)
          .where(eq(onboardingProfiles.userId, userId))
          .for('update')
        if (!profile) return { error: 'Save your profile first.', status: 400 }
        if (isLocked(profile.status)) {
          return { error: 'Your packet is locked while under review.', status: 409 }
        }
        const [{ value: existing }] = await tx
          .select({ value: count() })
          .from(onboardingDocuments)
          .where(and(eq(onboardingDocuments.userId, userId), eq(onboardingDocuments.kind, slot.kind)))
        if (existing >= MAX_FILES_PER_SLOT) {
          return {
            error: `You can upload up to ${MAX_FILES_PER_SLOT} files for this item. Remove one first.`,
            status: 400,
          }
        }
        const [row] = await tx
          .insert(onboardingDocuments)
          .values({
            userId,
            kind: slot.kind,
            pathname: blob.pathname,
            filename: displayName,
            contentType: file.type,
            size: file.size,
            iv: sealed.iv,
          })
          .returning({ id: onboardingDocuments.id })
        return { id: row.id }
      })
    } catch (error) {
      await del(blob.pathname).catch(() => {})
      throw error
    }

    if ('error' in result) {
      await del(blob.pathname).catch(() => {})
      return NextResponse.json({ error: result.error }, { status: result.status })
    }

    return NextResponse.json({ id: result.id, folder: slot.folder })
  } catch (error) {
    console.error('Onboarding upload error:', error)
    return NextResponse.json({ error: 'Upload failed. Try again.' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const userId = await authorize(request)
    if (userId instanceof Response) return userId

    const body: unknown = await request.json().catch(() => null)
    const id = Number((body as { id?: unknown } | null)?.id)
    if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const data = await loadOnboarding(userId)
    if (isLocked(data.profile?.status)) {
      return NextResponse.json({ error: 'Your packet is locked while under review.' }, { status: 409 })
    }

    const [doc] = await db
      .select()
      .from(onboardingDocuments)
      .where(and(eq(onboardingDocuments.id, id), eq(onboardingDocuments.userId, userId)))
      .limit(1)
    if (!doc) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    await del(doc.pathname)
    await db.delete(onboardingDocuments).where(eq(onboardingDocuments.id, doc.id))
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Onboarding delete error:', error)
    return NextResponse.json({ error: 'Delete failed.' }, { status: 500 })
  }
}
