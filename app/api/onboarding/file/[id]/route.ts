import { eq } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { getUserRole } from '@/lib/admin'
import { db } from '@/lib/db'
import { onboardingDocuments } from '@/lib/db/schema'
import { isReviewerRole } from '@/lib/onboarding/access'
import { readStoredFile } from '@/lib/onboarding/crypto'

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth.api.getSession({ headers: request.headers })
    if (!session?.user) return new NextResponse('Unauthorized', { status: 401 })

    const id = Number((await params).id)
    if (!Number.isInteger(id) || id <= 0) return new NextResponse('Not found', { status: 404 })

    const [doc] = await db.select().from(onboardingDocuments).where(eq(onboardingDocuments.id, id)).limit(1)
    if (!doc) return new NextResponse('Not found', { status: 404 })

    const isOwner = doc.userId === session.user.id
    if (!isOwner && !isReviewerRole(await getUserRole(session.user.id))) {
      return new NextResponse('Not found', { status: 404 })
    }

    const file = await readStoredFile(doc)
    if (!file) return new NextResponse('Not found', { status: 404 })

    const inline = request.nextUrl.searchParams.get('download') !== '1' && doc.contentType.startsWith('image/')
    const safeName = doc.filename.replace(/["\\\r\n]/g, '_')
    return new NextResponse(new Uint8Array(file), {
      headers: {
        'Content-Type': doc.contentType,
        'Content-Length': String(file.length),
        'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename="${safeName}"`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, no-store',
      },
    })
  } catch (error) {
    console.error('Onboarding file error:', error)
    return new NextResponse('Failed to load file', { status: 500 })
  }
}
