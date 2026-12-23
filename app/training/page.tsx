import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ScanLine } from 'lucide-react'
import { getSession } from '@/lib/auth'
import { getTrainingData } from '@/app/actions/training'
import { getCertStatus } from '@/lib/cert-status'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ExpirationAlerts } from '@/components/training/expiration-alerts'
import { CertificationList } from '@/components/training/certification-list'
import { AddCertificationForm, AddTraineeForm } from '@/components/training/record-forms'
import { RecentCheckIns } from '@/components/training/recent-check-ins'
import { SignOutButton } from '@/components/training/sign-out-button'

export const metadata = {
  title: 'Training Records',
  description: 'Manage worker training records, certificate expirations, and QR field verification.',
}

export default async function TrainingPage() {
  const session = await getSession()
  if (!session?.user) redirect('/sign-in')

  const { roster, certs, recent } = await getTrainingData()
  const withStatus = certs.map((c) => ({ ...c, ...getCertStatus(c.expiresOn) }))
  const current = withStatus.filter((c) => c.status !== 'expired').length

  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pb-16 pt-28 lg:pt-32">
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-xs tracking-[0.3em] text-gold">FIELD TRAINING RECORDS</span>
              <h1 className="font-serif text-3xl font-bold text-foreground text-balance">Crew certifications</h1>
              <p className="text-sm text-muted-foreground">
                {roster.length} worker{roster.length === 1 ? '' : 's'} · {current} of {withStatus.length} records
                current
              </p>
            </div>
            <SignOutButton />
          </div>
          <Button asChild className="h-12 gap-2 sm:w-fit">
            <Link href="/verify">
              <ScanLine className="h-5 w-5" aria-hidden="true" />
              Scan a QR code in the field
            </Link>
          </Button>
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
          <h2 id="checkins-heading" className="text-sm font-semibold tracking-widest text-muted-foreground">
            RECENT FIELD CHECK-INS
          </h2>
          <RecentCheckIns items={recent} />
        </section>
      </main>
      <Footer />
    </>
  )
}
