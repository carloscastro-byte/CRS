import Link from 'next/link'
import { Lock, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SignOutButton } from '@/components/training/sign-out-button'
import { EMPLOYEE_DOMAIN, type ExamAccess } from '@/lib/exam-access'

export function ExamGate({ access, next }: { access: Exclude<ExamAccess, { status: 'ok' }>; next: string }) {
  const query = `?next=${encodeURIComponent(next)}`

  if (access.status === 'denied') {
    return (
      <section className="flex flex-col gap-4 border border-border bg-card p-6" aria-labelledby="gate-heading">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-1 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
          <div className="flex flex-col gap-1">
            <h2 id="gate-heading" className="font-serif text-2xl font-bold text-foreground text-balance">
              Employees only
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              You&apos;re signed in as <span className="text-foreground">{access.email}</span>. Credential practice exams
              are only open to accounts using an @{EMPLOYEE_DOMAIN} email address.
            </p>
          </div>
        </div>
        <div>
          <SignOutButton />
        </div>
      </section>
    )
  }

  return (
    <section className="flex flex-col gap-4 border border-border bg-card p-6" aria-labelledby="gate-heading">
      <div className="flex items-start gap-3">
        <Lock className="mt-1 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <h2 id="gate-heading" className="font-serif text-2xl font-bold text-foreground text-balance">
            Sign in with your CRS email
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Practice exams are for Controlled Risk Services employees. Use your @{EMPLOYEE_DOMAIN} address to sign in
            or create an account.
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button asChild className="h-12">
          <Link href={`/sign-in${query}`}>Sign in</Link>
        </Button>
        <Button asChild variant="outline" className="h-12 bg-transparent">
          <Link href={`/sign-up${query}`}>Create an account</Link>
        </Button>
      </div>
    </section>
  )
}
