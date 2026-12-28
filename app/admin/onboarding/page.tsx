import Link from 'next/link'
import { desc, eq } from 'drizzle-orm'
import { Download, ShieldAlert } from 'lucide-react'
import { db } from '@/lib/db'
import { onboardingProfiles, user } from '@/lib/db/schema'
import { getReviewerAccess } from '@/lib/onboarding/access'
import { slotFor, STATUS_LABEL } from '@/lib/onboarding/config'
import { computeProgress, loadOnboarding } from '@/lib/onboarding/data'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ReviewForm } from '@/components/onboarding/review-form'
import { HrAccessForm } from '@/components/onboarding/hr-access-form'

export const metadata = {
  title: 'Onboarding Review',
  robots: { index: false, follow: false },
}

const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export default async function OnboardingReviewPage() {
  const access = await getReviewerAccess()
  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 pb-16 pt-28 lg:pt-32">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-xs tracking-[0.3em] text-gold">ADMIN / HR</span>
          <h1 className="font-serif text-3xl font-bold text-foreground text-balance md:text-4xl">
            New hire onboarding
          </h1>
        </div>
        {access.status === 'ok' ? <Packets isAdmin={access.role === 'admin'} /> : <Gate signedIn={access.status === 'denied'} />}
      </main>
      <Footer />
    </>
  )
}

function Gate({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="flex items-start gap-3 border border-border bg-card p-6">
      <ShieldAlert className="mt-1 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
      <div className="flex flex-col gap-3">
        <h2 className="font-serif text-2xl font-bold text-foreground">{signedIn ? 'HR and admins only' : 'Sign in required'}</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {signedIn ? 'Your account does not have HR or admin access.' : 'Sign in with an HR or admin account.'}
        </p>
        {!signedIn && (
          <Button asChild className="h-11 self-start">
            <Link href="/sign-in?next=%2Fadmin%2Fonboarding">Sign in</Link>
          </Button>
        )}
      </div>
    </section>
  )
}

async function Packets({ isAdmin }: { isAdmin: boolean }) {
  const rows = await db
    .select({ userId: onboardingProfiles.userId, email: user.email })
    .from(onboardingProfiles)
    .innerJoin(user, eq(user.id, onboardingProfiles.userId))
    .orderBy(desc(onboardingProfiles.updatedAt))
    .limit(200)
  const packets = await Promise.all(rows.map(async (r) => ({ ...r, data: await loadOnboarding(r.userId) })))

  return (
    <div className="flex flex-col gap-8">
      <p className="text-sm leading-relaxed text-muted-foreground">
        Download a packet as a ZIP. It keeps the same folder layout as the CRS Google Drive (tax-forms, identification,
        signed-documents, training-records), so you can drag the folder straight into Drive.
      </p>

      {packets.length === 0 && <p className="border border-border bg-card p-6 text-sm text-muted-foreground">No new hires have started onboarding yet.</p>}

      <ul className="flex flex-col gap-4">
        {packets.map(({ userId, email, data }) => {
          const p = data.profile!
          const progress = computeProgress(data)
          return (
            <li key={userId} className="flex flex-col gap-4 border border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <h2 className="font-serif text-xl font-bold text-foreground">{p.legalName}</h2>
                  <p className="text-sm text-muted-foreground break-all">
                    {email}
                    {p.position ? ` · ${p.position}` : ''}
                    {p.startDate ? ` · starts ${p.startDate}` : ''}
                    {p.perDiem ? ' · per diem' : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={p.status === 'approved' ? 'default' : 'secondary'}>{STATUS_LABEL[p.status] ?? p.status}</Badge>
                  <span className="font-mono text-xs text-muted-foreground">
                    {progress.done}/{progress.total}
                  </span>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <h3 className="text-sm font-semibold text-foreground">Files</h3>
                  {data.documents.length === 0 ? (
                    <p className="text-sm text-muted-foreground">None uploaded.</p>
                  ) : (
                    <ul className="flex flex-col gap-1 text-sm">
                      {data.documents.map((d) => (
                        <li key={d.id} className="flex items-center justify-between gap-2">
                          <span className="truncate text-muted-foreground">
                            <span className="font-mono text-xs">{slotFor(d.kind)?.folder ?? d.kind}/</span> {d.filename}
                          </span>
                          <a href={`/api/onboarding/file/${d.id}`} target="_blank" rel="noopener" className="shrink-0 text-foreground underline underline-offset-4">
                            View
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                  {progress.missingUploads.length > 0 && (
                    <p className="text-xs text-accent">Missing: {progress.missingUploads.map((s) => s.title).join(', ')}</p>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="text-sm font-semibold text-foreground">Signatures</h3>
                  <p className="text-sm text-muted-foreground">
                    {data.signatures.length} signed
                    {progress.missingSignatures.length > 0 ? `, ${progress.missingSignatures.length} remaining` : ''}
                  </p>
                  {p.submittedAt && <p className="text-xs text-muted-foreground">Submitted {dateFmt.format(p.submittedAt)}</p>}
                  {p.reviewedBy && p.reviewedAt && (
                    <p className="text-xs text-muted-foreground">
                      Reviewed by {p.reviewedBy} on {dateFmt.format(p.reviewedAt)}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-4 border-t border-border pt-4 md:flex-row md:items-end md:justify-between">
                {p.status === 'submitted' || p.status === 'approved' || p.status === 'needs_changes' ? (
                  <ReviewForm userId={userId} note={p.reviewNote} />
                ) : (
                  <p className="text-sm text-muted-foreground">Not submitted yet.</p>
                )}
                <Button asChild variant="outline" className="h-11 shrink-0">
                  <a href={`/api/onboarding/export/${encodeURIComponent(userId)}`}>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download packet (ZIP)
                  </a>
                </Button>
              </div>
            </li>
          )
        })}
      </ul>

      {isAdmin && (
        <section className="flex flex-col gap-4 border border-border bg-card p-5" aria-labelledby="hr-heading">
          <div className="flex flex-col gap-1">
            <h2 id="hr-heading" className="font-serif text-xl font-bold text-foreground">HR access</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              HR employees can review and download onboarding packets. They cannot see exam results or manage other accounts.
            </p>
          </div>
          <HrAccessForm />
        </section>
      )}
    </div>
  )
}
