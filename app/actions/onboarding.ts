'use server'

import { and, eq, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { z } from 'zod'
import { getSession } from '@/lib/auth'
import { getAdminAccess } from '@/lib/admin'
import { db } from '@/lib/db'
import { onboardingProfiles, onboardingSignatures, user } from '@/lib/db/schema'
import { getReviewerAccess } from '@/lib/onboarding/access'
import { signableFor } from '@/lib/onboarding/config'
import { computeProgress, hashDoc, isLocked, loadOnboarding } from '@/lib/onboarding/data'
import { notifyNewHireSubmitted, notifyPacketSubmitted } from '@/lib/onboarding/notify'

export type OnboardingState = { ok: boolean; message: string } | null

async function requireUserId() {
  const session = await getSession()
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

const profileSchema = z.object({
  legalName: z.string().trim().min(2, 'Enter your full legal name').max(120),
  phone: z
    .string()
    .trim()
    .max(40)
    .transform((v) => v || null),
  position: z
    .string()
    .trim()
    .max(80)
    .transform((v) => v || null),
  startDate: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Use a valid date')
    .transform((v) => v || null),
  perDiem: z.boolean(),
})

export async function saveProfile(_prev: OnboardingState, formData: FormData): Promise<OnboardingState> {
  const userId = await requireUserId()
  const parsed = profileSchema.safeParse({
    legalName: formData.get('legalName') ?? '',
    phone: formData.get('phone') ?? '',
    position: formData.get('position') ?? '',
    startDate: formData.get('startDate') ?? '',
    perDiem: formData.get('perDiem') === 'on',
  })
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? 'Check your entries' }

  const current = await loadOnboarding(userId)
  if (isLocked(current.profile?.status)) {
    return { ok: false, message: 'Your onboarding packet is locked while under review.' }
  }

  const values = parsed.data
  await db
    .insert(onboardingProfiles)
    .values({ userId, ...values })
    .onConflictDoUpdate({
      target: onboardingProfiles.userId,
      set: { ...values, updatedAt: new Date() },
    })

  revalidatePath('/onboarding')
  return { ok: true, message: 'Profile saved.' }
}

const signSchema = z.object({
  docKey: z.string(),
  typedName: z.string().trim().min(2, 'Type your full legal name').max(120),
  signatureImage: z
    .string()
    .max(300_000, 'Signature is too large. Clear it and sign again.')
    .regex(/^data:image\/png;base64,[A-Za-z0-9+/=]+$/, 'Draw your signature in the box'),
  agree: z.literal(true, { errorMap: () => ({ message: 'Check the box to confirm you agree' }) }),
  answers: z.array(z.number().int().min(-1).max(5)).max(20).optional(),
})

const normalizeName = (v: string) => v.toLowerCase().replace(/\s+/g, ' ').trim()

export async function signDocument(input: {
  docKey: string
  typedName: string
  signatureImage: string
  agree: boolean
  answers?: number[]
}): Promise<OnboardingState> {
  const userId = await requireUserId()
  const parsed = signSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? 'Check your signature' }

  const doc = signableFor(parsed.data.docKey)
  if (!doc) return { ok: false, message: 'Unknown document.' }

  const current = await loadOnboarding(userId)
  if (!current.profile) return { ok: false, message: 'Save your profile before signing.' }
  if (isLocked(current.profile.status)) {
    return { ok: false, message: 'Your onboarding packet is locked while under review.' }
  }
  if (normalizeName(parsed.data.typedName) !== normalizeName(current.profile.legalName)) {
    return { ok: false, message: 'Your typed name must match the legal name on your profile.' }
  }
  if (current.signatures.some((s) => s.docKey === doc.key)) {
    return { ok: false, message: 'You already signed this document.' }
  }

  let quizCorrect: number | null = null
  let quizTotal: number | null = null
  if (doc.quiz) {
    const answers = parsed.data.answers ?? []
    const passMin = doc.passMin ?? doc.quiz.length
    quizTotal = doc.quiz.length
    quizCorrect = doc.quiz.filter((q, i) => answers[i] === q.answer).length
    if (quizCorrect < passMin) {
      return {
        ok: false,
        message: `You scored ${quizCorrect} of ${quizTotal}. Review the lessons and try again (${passMin} needed).`,
      }
    }
  }

  const h = await headers()
  const ipAddress = (h.get('x-forwarded-for') ?? '').split(',')[0]?.trim() || h.get('x-real-ip') || null
  await db
    .insert(onboardingSignatures)
    .values({
      userId,
      docKey: doc.key,
      docVersion: doc.version,
      docTitle: doc.title,
      contentHash: hashDoc(doc),
      typedName: parsed.data.typedName,
      signatureImage: parsed.data.signatureImage,
      quizCorrect,
      quizTotal,
      ipAddress,
      userAgent: h.get('user-agent')?.slice(0, 400) ?? null,
    })
    .onConflictDoNothing()

  revalidatePath('/onboarding')
  return { ok: true, message: `${doc.title} signed.` }
}

export async function submitOnboarding(): Promise<OnboardingState> {
  const userId = await requireUserId()
  const data = await loadOnboarding(userId)
  if (!data.profile) return { ok: false, message: 'Save your profile first.' }
  if (isLocked(data.profile.status)) return { ok: false, message: 'Already submitted.' }
  const progress = computeProgress(data)
  if (!progress.complete) return { ok: false, message: 'Finish every required step before submitting.' }

  const updated = await db
    .update(onboardingProfiles)
    .set({ status: 'submitted', submittedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(onboardingProfiles.userId, userId),
        sql`${onboardingProfiles.status} not in ('submitted', 'approved')`,
      ),
    )
    .returning({ userId: onboardingProfiles.userId })
  if (updated.length === 0) return { ok: false, message: 'Already submitted.' }

  const [account] = await db.select({ email: user.email }).from(user).where(eq(user.id, userId))
  await Promise.all([
    notifyPacketSubmitted({
      legalName: data.profile.legalName,
      email: account?.email ?? 'unknown',
      position: data.profile.position,
      startDate: data.profile.startDate,
      reviewUrl: 'https://www.controlledriskservices.com/admin/onboarding',
    }),
    account?.email
      ? notifyNewHireSubmitted({
          legalName: data.profile.legalName,
          email: account.email,
          statusUrl: 'https://www.controlledriskservices.com/onboarding',
        })
      : undefined,
  ])

  revalidatePath('/onboarding')
  revalidatePath('/admin/onboarding')
  return { ok: true, message: 'Submitted. CRS will review your packet.' }
}

const reviewSchema = z.object({
  userId: z.string().min(1).max(100),
  decision: z.enum(['approved', 'needs_changes']),
  note: z
    .string()
    .trim()
    .max(1000)
    .transform((v) => v || null),
})

export async function reviewOnboarding(_prev: OnboardingState, formData: FormData): Promise<OnboardingState> {
  const access = await getReviewerAccess()
  if (access.status !== 'ok') return { ok: false, message: 'Admin or HR access required.' }

  const parsed = reviewSchema.safeParse({
    userId: formData.get('userId') ?? '',
    decision: formData.get('decision') ?? '',
    note: formData.get('note') ?? '',
  })
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid review' }
  if (parsed.data.decision === 'needs_changes' && !parsed.data.note) {
    return { ok: false, message: 'Add a note explaining what needs to change.' }
  }

  const updated = await db
    .update(onboardingProfiles)
    .set({
      status: parsed.data.decision,
      reviewedBy: access.email,
      reviewedAt: new Date(),
      reviewNote: parsed.data.note,
      updatedAt: new Date(),
    })
    .where(eq(onboardingProfiles.userId, parsed.data.userId))
    .returning({ userId: onboardingProfiles.userId })
  if (updated.length === 0) return { ok: false, message: 'Employee not found.' }

  revalidatePath('/admin/onboarding')
  revalidatePath(`/admin/onboarding/${parsed.data.userId}`)
  revalidatePath('/onboarding')
  return {
    ok: true,
    message: parsed.data.decision === 'approved' ? 'Packet approved.' : 'Changes requested.',
  }
}

const staffSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email').max(200),
  grant: z.boolean(),
})

export async function setHrAccess(_prev: OnboardingState, formData: FormData): Promise<OnboardingState> {
  const access = await getAdminAccess()
  if (access.status !== 'ok') return { ok: false, message: 'Only admins can change HR access.' }

  const parsed = staffSchema.safeParse({
    email: formData.get('email') ?? '',
    grant: formData.get('grant') === 'true',
  })
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? 'Check the email' }

  const [target] = await db
    .select({ id: user.id, role: user.role })
    .from(user)
    .where(eq(sql`lower(${user.email})`, parsed.data.email))
    .limit(1)
  if (!target) return { ok: false, message: 'No account uses that email. Ask them to create an account first.' }
  if (target.role === 'admin') return { ok: false, message: 'That account is already an admin.' }

  await db
    .update(user)
    .set({ role: parsed.data.grant ? 'hr' : 'user', updatedAt: new Date() })
    .where(and(eq(user.id, target.id), sql`${user.role} <> 'admin'`))

  revalidatePath('/admin/onboarding')
  return {
    ok: true,
    message: parsed.data.grant ? `${parsed.data.email} now has HR access.` : `HR access removed for ${parsed.data.email}.`,
  }
}
