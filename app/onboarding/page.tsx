import { redirect } from 'next/navigation'
import { Lock } from 'lucide-react'
import { getSession } from '@/lib/auth'
import { DOCUMENT_SLOTS, SIGNABLE_DOCS, STATUS_LABEL } from '@/lib/onboarding/config'
import { computeProgress, isLocked, loadOnboarding } from '@/lib/onboarding/data'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { ProfileForm } from '@/components/onboarding/profile-form'
import { SignDocumentCard } from '@/components/onboarding/sign-document-card'
import { DocumentSlotCard } from '@/components/onboarding/document-slot-card'
import { SubmitPacket } from '@/components/onboarding/submit-packet'

export const metadata = {
  title: 'New Hire Onboarding',
  description: 'Complete your Controlled Risk Services onboarding online.',
  robots: { index: false, follow: false },
}

export default async function OnboardingPage() {
  const session = await getSession()
  if (!session?.user) redirect('/sign-in?next=%2Fonboarding')

  const data = await loadOnboarding(session.user.id)
  const progress = computeProgress(data)
  const status = data.profile?.status ?? 'in_progress'
  const locked = isLocked(status)
  const perDiem = data.profile?.perDiem ?? false
  const signedBy = new Map(
    data.signatures.map((s) => [s.docKey, { typedName: s.typedName, signedAt: s.signedAt.toISOString() }]),
  )
  const agreements = SIGNABLE_DOCS.filter((d) => d.group === 'agreement')
  const training = SIGNABLE_DOCS.filter((d) => d.group === 'training')
  const slots = DOCUMENT_SLOTS.filter((s) => !s.perDiemOnly || perDiem)
  const pct = Math.round((progress.done / progress.total) * 100)
  const needProfile = data.profile ? undefined : 'Save your profile first.'

  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-12 px-4 pb-16 pt-28 lg:pt-32">
        <header className="flex flex-col gap-4">
          <span className="font-mono text-xs tracking-[0.3em] text-gold">NEW HIRE ONBOARDING</span>
          <h1 className="font-serif text-3xl font-bold text-foreground text-balance md:text-4xl">
            Welcome to Controlled Risk Services
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground text-pretty">
            Complete each step below, then submit your packet. Your progress is saved as you go.
          </p>
          <div className="flex flex-col gap-2 border border-border bg-card p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-foreground">{STATUS_LABEL[status] ?? status}</span>
              <span className="font-mono text-muted-foreground">
                {progress.done} / {progress.total} steps
              </span>
            </div>
            <div
              className="h-2 w-full bg-muted"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Onboarding progress"
            >
              <div className="h-full bg-gold" style={{ width: `${pct}%` }} />
            </div>
            {status === 'needs_changes' && data.profile?.reviewNote && (
              <p className="text-sm leading-relaxed text-accent">HR note: {data.profile.reviewNote}</p>
            )}
          </div>
        </header>

        <Step n="Step 1" title="Your information">
          <ProfileForm profile={data.profile} defaultName={session.user.name ?? ''} locked={locked} />
        </Step>

        <Step n="Step 2" title="Agreements and waiver" note="Sign the document waiver before uploading any files.">
          {agreements.map((doc) => (
            <SignDocumentCard
              key={doc.key}
              doc={doc}
              signed={signedBy.get(doc.key) ?? null}
              disabled={needProfile}
              locked={locked}
              highlight={doc.key === 'document_waiver' && !progress.waiverSigned}
            />
          ))}
        </Step>

        <Step n="Step 3" title="Tax forms and identification" note="Files are encrypted and visible only to you, HR, and admins.">
          {slots.map((slot) => (
            <DocumentSlotCard
              key={slot.kind}
              slot={slot}
              required
              locked={locked}
              disabledReason={needProfile ?? (progress.waiverSigned ? undefined : 'Sign the document waiver first.')}
              files={data.documents
                .filter((d) => d.kind === slot.kind)
                .map((d) => ({
                  id: d.id,
                  filename: d.filename,
                  contentType: d.contentType,
                  size: d.size,
                  createdAt: d.createdAt.toISOString(),
                }))}
            />
          ))}
        </Step>

        <Step n="Step 4" title="CRS training" note="Review each course, pass the knowledge check, and sign.">
          {training.map((doc) => (
            <SignDocumentCard
              key={doc.key}
              doc={doc}
              signed={signedBy.get(doc.key) ?? null}
              disabled={needProfile}
              locked={locked}
            />
          ))}
        </Step>

        <Step n="Step 5" title="Submit your packet">
          {locked ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Lock className="h-4 w-4" aria-hidden="true" />
              {status === 'approved' ? 'Your onboarding is approved.' : 'Your packet is with HR for review.'}
            </p>
          ) : (
            <SubmitPacket ready={progress.complete} />
          )}
        </Step>
      </main>
      <Footer />
    </>
  )
}

function Step({ n, title, note, children }: { n: string; title: string; note?: string; children: React.ReactNode }) {
  const id = `step-${n.replace(/\s/g, '-').toLowerCase()}`
  return (
    <section className="flex flex-col gap-4" aria-labelledby={id}>
      <div className="flex flex-col gap-1 border-b border-border pb-3">
        <span className="font-mono text-xs tracking-[0.2em] text-muted-foreground">{n.toUpperCase()}</span>
        <h2 id={id} className="font-serif text-2xl font-bold text-foreground">
          {title}
        </h2>
        {note && <p className="text-sm leading-relaxed text-muted-foreground">{note}</p>}
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  )
}
