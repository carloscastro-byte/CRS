import Link from 'next/link'
import { Lock } from 'lucide-react'
import { getSession } from '@/lib/auth'
import { getUserRole } from '@/lib/admin'
import { getTrainingData } from '@/app/actions/training'
import { getCertStatus } from '@/lib/cert-status'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { QrScanner } from '@/components/verify/qr-scanner'
import { ExpirationAlerts } from '@/components/training/expiration-alerts'
import { CertificationList } from '@/components/training/certification-list'
import { AddCertificationForm, AddTraineeForm } from '@/components/training/record-forms'
import { RecentCheckIns } from '@/components/training/recent-check-ins'
import { SignOutButton } from '@/components/training/sign-out-button'

export const metadata = {
  title: 'Training & Verification',
  description:
    'Verify a worker’s training in the field by QR code, and manage crew training records and certificate expirations.',
}

export default async function TrainingPage() {
  const session = await getSession()
  const isAdmin = session?.user ? (await getUserRole(session.user.id)) === 'admin' : false

  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-4 pb-16 pt-28 lg:pt-32">
        <section id="verify" aria-labelledby="verify-heading" className="flex scroll-mt-28 flex-col gap-6">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-xs tracking-[0.3em] text-gold">FIELD VERIFICATION</span>
            <h1 id="verify-heading" className="font-serif text-3xl font-bold text-foreground text-balance">
              Check a training QR code
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Confirm a worker&apos;s certification is current before they start work. No account needed to verify.
            </p>
          </div>
          <div className="w-full max-w-md">
            <QrScanner />
          </div>
        </section>

        <div className="h-px w-full bg-border" aria-hidden="true" />

        <section aria-labelledby="credentials-heading" className="flex flex-col gap-4 border border-gold/60 bg-card p-6">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs tracking-[0.3em] text-gold">EMPLOYEES</span>
            <h2 id="credentials-heading" className="font-serif text-2xl font-bold text-foreground text-balance">
              Training / Credential Certification
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Practice exams for CHST, CSP, ASP, STSC, SMS, and SMP. Requires a @controlledriskservices.com sign-in.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild className="h-12">
              <Link href="/training/credentials">Open practice exams</Link>
            </Button>
            {isAdmin && (
              <Button asChild variant="outline" className="h-12 bg-transparent">
  <Link href="/admin">Admin</Link>
  </Button>
  )}
  <Button asChild variant="outline" className="h-12 bg-transparent">
  <Link href="/account">Change password</Link>
  </Button>
          </div>
        </section>

        <section aria-labelledby="consultant-course-heading" className="flex flex-col gap-4 border border-border bg-card p-6">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs tracking-[0.3em] text-gold">CONSULTANT TRAINING · EXPERT</span>
            <h2 id="consultant-course-heading" className="font-serif text-2xl font-bold text-foreground text-balance">
              Lift Station Construction and Supervision
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              12 modules covering how lift stations work and every phase of the build: deep excavation and shoring, caisson and open-cut wet wells,
              bypass pumping, confined space, force mains, electrical, critical lifts, startup, and closeout. New hires complete it in onboarding with a
              25-question quiz (84% to pass) and a signed record.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild className="h-12">
              <Link href="/onboarding">Take the course in onboarding</Link>
            </Button>
            {session?.user ? (
              <Button asChild variant="outline" className="h-12 bg-transparent">
                <a href="/api/training/lift-station-deck">Download PowerPoint</a>
              </Button>
            ) : (
              <Button asChild variant="outline" className="h-12 bg-transparent">
                <Link href="/sign-in">Sign in to download slides</Link>
              </Button>
            )}
          </div>
        </section>

        <div className="h-px w-full bg-border" aria-hidden="true" />

        {session?.user ? <TrainingRecords /> : <SignInPrompt />}
      </main>
      <Footer />
    </>
  )
}

function SignInPrompt() {
  return (
    <section aria-labelledby="records-heading" className="flex flex-col gap-4 border border-border bg-card p-6">
      <div className="flex items-start gap-3">
        <Lock className="mt-1 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs tracking-[0.3em] text-gold">FIELD TRAINING RECORDS</span>
          <h2 id="records-heading" className="font-serif text-2xl font-bold text-foreground text-balance">
            Manage crew certifications
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Sign in to add workers, record training, track expirations, and print QR codes for the field.
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button asChild className="h-12">
          <Link href="/sign-in">Sign in</Link>
        </Button>
        <Button asChild variant="outline" className="h-12 bg-transparent">
          <Link href="/sign-up">Create an account</Link>
        </Button>
      </div>
    </section>
  )
}

async function TrainingRecords() {
  const { roster, certs, recent } = await getTrainingData()
  const withStatus = certs.map((c) => ({ ...c, ...getCertStatus(c.expiresOn) }))
  const current = withStatus.filter((c) => c.status !== 'expired').length

  return (
    <section aria-labelledby="records-heading" className="flex flex-col gap-8">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs tracking-[0.3em] text-gold">FIELD TRAINING RECORDS</span>
          <h2 id="records-heading" className="font-serif text-3xl font-bold text-foreground text-balance">
            Crew certifications
          </h2>
          <p className="text-sm text-muted-foreground">
            {roster.length} worker{roster.length === 1 ? '' : 's'} · {current} of {withStatus.length} records current
          </p>
        </div>
        <SignOutButton />
      </div>

      <ExpirationAlerts items={withStatus} />

      <Tabs defaultValue="records" className="flex flex-col gap-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="records">Records</TabsTrigger>
          <TabsTrigger value="add">Add training</TabsTrigger>
          <TabsTrigger value="workers">Workers</TabsTrigger>
        </TabsList>
        <TabsContent value="records">
          <CertificationList certs={withStatus} />
        </TabsContent>
        <TabsContent value="add" className="border border-border bg-card p-4">
          <AddCertificationForm roster={roster.map((t) => ({ id: t.id, name: t.name }))} />
        </TabsContent>
        <TabsContent value="workers" className="flex flex-col gap-6">
          <div className="border border-border bg-card p-4">
            <AddTraineeForm />
          </div>
          {roster.length > 0 && (
            <ul className="flex flex-col divide-y divide-border border border-border">
              {roster.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                  <span className="text-foreground">{t.name}</span>
                  <span className="text-muted-foreground">{t.company ?? t.employeeId ?? ''}</span>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>

      <section aria-labelledby="checkins-heading" className="flex flex-col gap-3">
        <h3 id="checkins-heading" className="text-sm font-semibold tracking-widest text-muted-foreground">
          RECENT FIELD CHECK-INS
        </h3>
        <RecentCheckIns items={recent} />
      </section>
    </section>
  )
}
