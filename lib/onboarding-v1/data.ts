import { createHash } from 'node:crypto'
import { asc, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { onboardingDocuments, onboardingProfiles, onboardingSignatures } from '@/lib/db/schema'
import { requiredSlots, SIGNABLE_DOCS, type SignableDoc } from '@/lib/onboarding-v1/config'

export function hashDoc(doc: SignableDoc) {
  return createHash('sha256')
    .update([doc.key, doc.version, doc.title, ...doc.body].join('\n'))
    .digest('hex')
}

export async function loadOnboarding(userId: string) {
  const [profile] = await db
    .select()
    .from(onboardingProfiles)
    .where(eq(onboardingProfiles.userId, userId))
    .limit(1)
  const documents = await db
    .select()
    .from(onboardingDocuments)
    .where(eq(onboardingDocuments.userId, userId))
    .orderBy(asc(onboardingDocuments.createdAt))
  const signatures = await db
    .select()
    .from(onboardingSignatures)
    .where(eq(onboardingSignatures.userId, userId))
    .orderBy(asc(onboardingSignatures.signedAt))
  return { profile: profile ?? null, documents, signatures }
}

export type OnboardingData = Awaited<ReturnType<typeof loadOnboarding>>

export function computeProgress(data: OnboardingData) {
  const perDiem = data.profile?.perDiem ?? false
  const signedKeys = new Set(data.signatures.map((s) => s.docKey))
  const uploadedKinds = new Set(data.documents.map((d) => d.kind))
  const missingSignatures = SIGNABLE_DOCS.filter((d) => !signedKeys.has(d.key))
  const missingUploads = requiredSlots(perDiem).filter((s) => !uploadedKinds.has(s.kind))
  const total = 1 + SIGNABLE_DOCS.length + requiredSlots(perDiem).length
  const done =
    (data.profile ? 1 : 0) +
    (SIGNABLE_DOCS.length - missingSignatures.length) +
    (requiredSlots(perDiem).length - missingUploads.length)
  return {
    waiverSigned: signedKeys.has('document_waiver'),
    missingSignatures,
    missingUploads,
    done,
    total,
    complete: Boolean(data.profile) && missingSignatures.length === 0 && missingUploads.length === 0,
  }
}

export function isLocked(status: string | undefined) {
  return status === 'submitted' || status === 'approved'
}
