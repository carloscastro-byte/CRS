'use server'

import { randomBytes } from 'node:crypto'
import { and, desc, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { getSession } from '@/lib/auth'
import { db } from '@/lib/db'
import { certifications, checkIns, trainees } from '@/lib/db/schema'
import { getCertStatus, isCleared } from '@/lib/cert-status'

export type FormState = { ok: boolean; message: string } | null

async function getUserId() {
  const session = await getSession()
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : null))

const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a valid date')

const traineeSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  company: optionalText(120),
  employeeId: optionalText(60),
  email: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((v) => (v ? v : null))
    .pipe(z.string().email('Enter a valid email').nullable()),
  phone: optionalText(40),
})

export async function createTrainee(_prev: FormState, formData: FormData): Promise<FormState> {
  const userId = await getUserId()
  const parsed = traineeSchema.safeParse({
    name: formData.get('name') ?? '',
    company: formData.get('company') ?? undefined,
    employeeId: formData.get('employeeId') ?? undefined,
    email: formData.get('email') ?? undefined,
    phone: formData.get('phone') ?? undefined,
  })
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message }

  await db.insert(trainees).values({ ...parsed.data, userId })
  revalidatePath('/training')
  return { ok: true, message: `${parsed.data.name} added to the roster.` }
}

const certSchema = z
  .object({
    traineeId: z.coerce.number().int().positive('Select a worker'),
    title: z.string().trim().min(1, 'Training title is required').max(160),
    provider: optionalText(160),
    certNumber: optionalText(80),
    issuedOn: dateString,
    expiresOn: z
      .string()
      .optional()
      .transform((v) => (v ? v : null))
      .pipe(dateString.nullable()),
  })
  .refine((d) => !d.expiresOn || d.expiresOn >= d.issuedOn, {
    message: 'Expiration must be on or after the issue date',
  })

export async function createCertification(_prev: FormState, formData: FormData): Promise<FormState> {
  const userId = await getUserId()
  const parsed = certSchema.safeParse({
    traineeId: formData.get('traineeId') ?? '',
    title: formData.get('title') ?? '',
    provider: formData.get('provider') ?? undefined,
    certNumber: formData.get('certNumber') ?? undefined,
    issuedOn: formData.get('issuedOn') ?? '',
    expiresOn: formData.get('expiresOn') ?? undefined,
  })
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message }

  const [owner] = await db
    .select({ id: trainees.id })
    .from(trainees)
    .where(and(eq(trainees.id, parsed.data.traineeId), eq(trainees.userId, userId)))
  if (!owner) return { ok: false, message: 'Select a worker from your roster' }

  await db.insert(certifications).values({
    ...parsed.data,
    userId,
    verifyCode: randomBytes(9).toString('base64url'),
  })
  revalidatePath('/training')
  return { ok: true, message: `${parsed.data.title} recorded.` }
}

export async function deleteCertification(formData: FormData) {
  const userId = await getUserId()
  const id = z.coerce.number().int().positive().parse(formData.get('id'))
  await db.delete(checkIns).where(and(eq(checkIns.certificationId, id), eq(checkIns.userId, userId)))
  await db.delete(certifications).where(and(eq(certifications.id, id), eq(certifications.userId, userId)))
  revalidatePath('/training')
}

export async function recordCheckIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const userId = await getUserId()
  const code = z.string().trim().min(1).max(64).safeParse(formData.get('code'))
  const site = optionalText(160).safeParse(formData.get('site') ?? undefined)
  if (!code.success || !site.success) return { ok: false, message: 'Invalid check-in' }

  const [cert] = await db
    .select({ id: certifications.id, expiresOn: certifications.expiresOn })
    .from(certifications)
    .where(and(eq(certifications.verifyCode, code.data), eq(certifications.userId, userId)))
  if (!cert) return { ok: false, message: 'Only the account that issued this record can log a check-in.' }

  const cleared = isCleared(getCertStatus(cert.expiresOn).status)
  await db.insert(checkIns).values({
    userId,
    certificationId: cert.id,
    site: site.data,
    status: cleared ? 'cleared' : 'denied',
  })
  revalidatePath('/training')
  revalidatePath(`/verify/${code.data}`)
  return {
    ok: cleared,
    message: cleared ? 'Check-in logged: worker cleared for site.' : 'Check-in logged: certification expired, not cleared.',
  }
}

export async function getTrainingData() {
  const userId = await getUserId()
  const [roster, certs, recent] = await Promise.all([
    db.select().from(trainees).where(eq(trainees.userId, userId)).orderBy(trainees.name),
    db
      .select({
        id: certifications.id,
        title: certifications.title,
        provider: certifications.provider,
        certNumber: certifications.certNumber,
        issuedOn: certifications.issuedOn,
        expiresOn: certifications.expiresOn,
        verifyCode: certifications.verifyCode,
        traineeName: trainees.name,
        company: trainees.company,
      })
      .from(certifications)
      .innerJoin(trainees, and(eq(trainees.id, certifications.traineeId), eq(trainees.userId, userId)))
      .where(eq(certifications.userId, userId))
      .orderBy(certifications.expiresOn),
    db
      .select({
        id: checkIns.id,
        site: checkIns.site,
        status: checkIns.status,
        createdAt: checkIns.createdAt,
        title: certifications.title,
        traineeName: trainees.name,
      })
      .from(checkIns)
      .innerJoin(certifications, eq(certifications.id, checkIns.certificationId))
      .innerJoin(trainees, eq(trainees.id, certifications.traineeId))
      .where(eq(checkIns.userId, userId))
      .orderBy(desc(checkIns.createdAt))
      .limit(8),
  ])
  return { roster, certs, recent }
}
