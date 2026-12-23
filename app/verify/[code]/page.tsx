import Link from 'next/link'
import { eq } from 'drizzle-orm'
import { CheckCircle2, ScanLine, XCircle, AlertTriangle } from 'lucide-react'
import { db } from '@/lib/db'
import { certifications, trainees } from '@/lib/db/schema'
import { getSession } from '@/lib/auth'
import { formatDate, getCertStatus } from '@/lib/cert-status'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { CheckInForm } from '@/components/verify/check-in-form'
import { cn } from '@/lib/utils'

export const metadata = { title: 'Training Verification', robots: { index: false } }

export default async function VerifyResultPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  const valid = /^[A-Za-z0-9_-]{4,64}$/.test(code)

  const [record] = valid
    ? await db
        .select({
          userId: certifications.userId,
          title: certifications.title,
          provider: certifications.provider,
          issuedOn: certifications.issuedOn,
          expiresOn: certifications.expiresOn,
          traineeName: trainees.name,
          company: trainees.company,
        })
        .from(certifications)
        .innerJoin(trainees, eq(trainees.id, certifications.traineeId))
        .where(eq(certifications.verifyCode, code))
        .limit(1)
    : []

  const session = record ? await getSession() : null
  const isOwner = !!session?.user && session.user.id === record?.userId

  const { status, daysLeft } = getCertStatus(record?.expiresOn ?? null)
  const expired = status === 'expired'

  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 pb-16 pt-28 lg:pt-32">
        {!record ? (
          <div className="flex flex-col items-center gap-4 border border-accent bg-card p-8 text-center">
            <XCircle className="h-12 w-12 text-accent" aria-hidden="true" />
            <h1 className="text-xl font-semibold text-foreground">Record not found</h1>
            <p className="text-sm text-muted-foreground">
              This code doesn&apos;t match any CRS training record. Do not accept this credential.
            </p>
          </div>
        ) : (
          <article className="flex flex-col border border-border bg-card">
            <div
              className={cn(
                'flex items-center gap-3 px-5 py-4',
                expired ? 'bg-accent text-accent-foreground' : status === 'expiring' ? 'bg-gold text-gold-foreground' : 'bg-primary text-primary-foreground',
              )}
            >
              {expired ? (
                <XCircle className="h-8 w-8 shrink-0" aria-hidden="true" />
              ) : status === 'expiring' ? (
                <AlertTriangle className="h-8 w-8 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-8 w-8 shrink-0" aria-hidden="true" />
              )}
              <div className="flex flex-col">
                <span className="text-lg font-bold tracking-wide">{expired ? 'NOT CLEARED' : 'VERIFIED'}</span>
                <span className="text-xs">
                  {expired
                    ? `Expired ${Math.abs(daysLeft ?? 0)} days ago`
                    : status === 'expiring'
                      ? `Current · expires in ${daysLeft} days`
                      : 'Certification is current'}
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-4 p-5">
              <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-semibold text-foreground text-balance">{record.traineeName}</h1>
                {record.company && <p className="text-sm text-muted-foreground">{record.company}</p>}
              </div>
              <dl className="flex flex-col gap-3 text-sm">
                <div className="flex justify-between gap-4 border-t border-border pt-3">
                  <dt className="text-muted-foreground">Training</dt>
                  <dd className="text-right font-medium text-foreground">{record.title}</dd>
                </div>
                {record.provider && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Provider</dt>
                    <dd className="text-right text-foreground">{record.provider}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Issued</dt>
                  <dd className="font-mono text-foreground">{formatDate(record.issuedOn)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Expires</dt>
                  <dd className="font-mono text-foreground">{formatDate(record.expiresOn)}</dd>
                </div>
              </dl>
              <p className="font-mono text-[11px] text-muted-foreground">
                Checked {new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
              </p>
            </div>
          </article>
        )}

        {record && isOwner && <CheckInForm code={code} />}

        <Button asChild variant="outline" className="h-12 gap-2 bg-transparent">
          <Link href="/training#verify">
            <ScanLine className="h-5 w-5" aria-hidden="true" />
            Scan another
          </Link>
        </Button>
      </main>
      <Footer />
    </>
  )
}
