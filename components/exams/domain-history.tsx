import { and, desc, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { examAttempts } from '@/lib/db/schema'

type Props = {
  userId: string
  slug: string
  domains: Record<number, string>
  practiceGoal: number
}

const pct = (c: number, t: number) => (t ? Math.round((c / t) * 100) : null)

export async function DomainHistory({ userId, slug, domains, practiceGoal }: Props) {
  const attempts = await db
    .select({
      domainScores: examAttempts.domainScores,
      fullExam: examAttempts.fullExam,
      createdAt: examAttempts.createdAt,
    })
    .from(examAttempts)
    .where(and(eq(examAttempts.userId, userId), eq(examAttempts.exam, slug)))
    .orderBy(desc(examAttempts.createdAt))
    .limit(200)

  const full = attempts.filter((a) => a.fullExam)
  if (full.length === 0) return null

  const latest = full[0]
  const rows = Object.entries(domains).map(([key, name]) => {
    const d = Number(key)
    const scoreIn = (a: (typeof full)[number]) => a.domainScores.find((s) => s.d === d)
    const last = scoreIn(latest)
    const perAttempt = full.map(scoreIn).filter((s) => s && s.total > 0).map((s) => pct(s!.correct, s!.total)!)
    const totals = full.reduce(
      (acc, a) => {
        const s = scoreIn(a)
        return s ? { c: acc.c + s.correct, t: acc.t + s.total } : acc
      },
      { c: 0, t: 0 },
    )
    return {
      d,
      name,
      latest: last ? pct(last.correct, last.total) : null,
      latestRaw: last,
      best: perAttempt.length ? Math.max(...perAttempt) : null,
      average: pct(totals.c, totals.t),
    }
  })

  const weakest = rows
    .filter((r) => r.latest !== null && r.latest < practiceGoal)
    .sort((a, b) => (a.latest ?? 0) - (b.latest ?? 0))[0]

  return (
    <section aria-labelledby="domain-history-heading" className="flex flex-col gap-4 border border-border bg-card p-6">
      <div className="flex flex-col gap-1">
        <h2 id="domain-history-heading" className="font-serif text-xl font-bold text-foreground">
          Your score by domain
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          From {full.length} full attempt{full.length === 1 ? '' : 's'}. Latest on{' '}
          {latest.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}.
          {weakest ? ` Focus next on Domain ${weakest.d}.` : ' Every domain met the goal last time.'}
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] text-sm">
          <caption className="sr-only">Per-domain scores across your saved full attempts</caption>
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th scope="col" className="py-2 pr-4 font-medium">Domain</th>
              <th scope="col" className="w-2/5 py-2 pr-4 font-medium">Latest</th>
              <th scope="col" className="py-2 pr-4 text-right font-medium">Best</th>
              <th scope="col" className="py-2 text-right font-medium">All attempts</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const weak = r.latest !== null && r.latest < practiceGoal
              return (
                <tr key={r.d} className="border-b border-border last:border-b-0">
                  <th scope="row" className="py-3 pr-4 text-left font-normal text-foreground">
                    <span className="font-mono text-gold">{r.d}.</span> {r.name}
                  </th>
                  <td className="py-3 pr-4">
                    {r.latest === null ? (
                      <span className="text-muted-foreground">—</span>
                    ) : (
                      <div className="flex items-center gap-3">
                        <div
                          className="relative h-2 flex-1 bg-muted"
                          role="img"
                          aria-label={`${r.latest}% latest, goal ${practiceGoal}%`}
                        >
                          <div className={`h-full ${weak ? 'bg-accent' : 'bg-success'}`} style={{ width: `${r.latest}%` }} />
                          <div
                            aria-hidden="true"
                            className="absolute -top-1 h-4 w-px bg-foreground"
                            style={{ left: `${practiceGoal}%` }}
                          />
                        </div>
                        <span className={`w-20 shrink-0 text-right font-mono text-xs ${weak ? 'text-accent' : 'text-success'}`}>
                          {r.latest}%{' '}
                          <span className="text-muted-foreground">
                            ({r.latestRaw!.correct}/{r.latestRaw!.total})
                          </span>
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono text-foreground">{r.best === null ? '—' : `${r.best}%`}</td>
                  <td className="py-3 text-right font-mono text-muted-foreground">
                    {r.average === null ? '—' : `${r.average}%`}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">
        The vertical mark on each bar is the {practiceGoal}% practice goal. Missed-question retakes are not included.
      </p>
    </section>
  )
}
