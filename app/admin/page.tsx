import Link from 'next/link'
import { desc } from 'drizzle-orm'
import { ShieldAlert } from 'lucide-react'
import { db } from '@/lib/db'
import { examAttempts, user } from '@/lib/db/schema'
import { getAdminAccess } from '@/lib/admin'
import { EXAMS } from '@/lib/exams'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export const metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
}

const pct = (c: number, t: number) => (t ? Math.round((c / t) * 100) : 0)
const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export default async function AdminPage() {
  const access = await getAdminAccess()

  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 pb-16 pt-28 lg:pt-32">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-xs tracking-[0.3em] text-gold">ADMIN</span>
          <h1 className="font-serif text-3xl font-bold text-foreground text-balance md:text-4xl">
            Accounts and exam results
          </h1>
          <Link href="/admin/onboarding" className="text-sm text-foreground underline underline-offset-4">
            Review new hire onboarding packets
          </Link>
        </div>
        {access.status === 'ok' ? <AdminOverview /> : <AdminGate signedIn={access.status === 'denied'} />}
      </main>
      <Footer />
    </>
  )
}

function AdminGate({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="flex flex-col gap-4 border border-border bg-card p-6" aria-labelledby="admin-gate-heading">
      <div className="flex items-start gap-3">
        <ShieldAlert className="mt-1 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <h2 id="admin-gate-heading" className="font-serif text-2xl font-bold text-foreground">
            {signedIn ? 'Admins only' : 'Sign in required'}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {signedIn
              ? 'Your account does not have the admin role.'
              : 'Sign in with an admin account to view this page.'}
          </p>
        </div>
      </div>
      {!signedIn && (
        <div>
          <Button asChild className="h-12">
            <Link href="/sign-in?next=%2Fadmin">Sign in</Link>
          </Button>
        </div>
      )}
    </section>
  )
}

async function AdminOverview() {
  const [users, attempts] = await Promise.all([
    db
      .select({ id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt })
      .from(user)
      .orderBy(desc(user.createdAt))
      .limit(500),
    db
      .select({
        userId: examAttempts.userId,
        exam: examAttempts.exam,
        correct: examAttempts.correct,
        total: examAttempts.total,
        fullExam: examAttempts.fullExam,
        createdAt: examAttempts.createdAt,
      })
      .from(examAttempts)
      .orderBy(desc(examAttempts.createdAt))
      .limit(5000),
  ])

  const examCode = new Map(EXAMS.map((e) => [e.slug, e.code]))

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="accounts-heading" className="flex flex-col gap-4">
        <h2 id="accounts-heading" className="font-serif text-2xl font-bold text-foreground">
          Accounts <span className="text-muted-foreground">({users.length})</span>
        </h2>
        <div className="border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">Full exams</TableHead>
                <TableHead className="text-right">Best score</TableHead>
                <TableHead className="text-right">Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => {
                const full = attempts.filter((a) => a.userId === u.id && a.fullExam)
                const best = full.reduce((m, a) => Math.max(m, pct(a.correct, a.total)), 0)
                return (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium text-foreground">{u.name}</TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell>
                      <span className={u.role === 'admin' ? 'font-mono text-xs text-gold' : 'font-mono text-xs text-muted-foreground'}>
                        {u.role.toUpperCase()}
                      </span>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{full.length}</TableCell>
                    <TableCell className="text-right tabular-nums">{full.length ? `${best}%` : '—'}</TableCell>
                    <TableCell className="text-right text-muted-foreground">{dateFmt.format(u.createdAt)}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </section>

      <section aria-labelledby="attempts-heading" className="flex flex-col gap-4">
        <h2 id="attempts-heading" className="font-serif text-2xl font-bold text-foreground">
          Recent exam attempts
        </h2>
        {attempts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No exam attempts yet.</p>
        ) : (
          <div className="border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account</TableHead>
                  <TableHead>Exam</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Score</TableHead>
                  <TableHead className="text-right">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attempts.slice(0, 50).map((a, i) => {
                  const owner = users.find((u) => u.id === a.userId)
                  return (
                    <TableRow key={`${a.userId}-${i}`}>
                      <TableCell className="text-foreground">{owner?.email ?? 'Deleted account'}</TableCell>
                      <TableCell className="font-mono text-xs">{examCode.get(a.exam) ?? a.exam}</TableCell>
                      <TableCell className="text-muted-foreground">{a.fullExam ? 'Full' : 'Partial'}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {a.correct}/{a.total} ({pct(a.correct, a.total)}%)
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">{dateFmt.format(a.createdAt)}</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </div>
  )
}
