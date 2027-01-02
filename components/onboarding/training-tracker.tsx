import Link from 'next/link'
import { ITEMS } from '@/lib/onboarding/catalog'
import type { Hire, ItemRow } from '@/lib/onboarding/store'

const COURSES = ITEMS.filter((i) => (i.section === 'training' || i.section === 'courses') && !i.optional)

const shortDate = (d: Date) => d.toLocaleDateString('en-US', { timeZone: 'America/Chicago', month: 'short', day: 'numeric' })

function Cell({ row }: { row?: ItemRow }) {
  if (row?.status === 'approved' || row?.status === 'submitted') {
    const score = row.quiz_total ? `${Math.round(((row.quiz_correct ?? 0) / row.quiz_total) * 100)}%` : null
    return (
      <span className="flex flex-col items-center gap-0.5">
        <span className="font-medium text-foreground">{row.status === 'approved' ? 'Approved' : 'Passed'}</span>
        <span className="text-xs tabular-nums text-muted-foreground">
          {[score, row.completed_at && shortDate(row.completed_at)].filter(Boolean).join(' · ')}
        </span>
      </span>
    )
  }
  if (row?.status === 'returned') return <span className="text-foreground">Redo</span>
  if (row?.status === 'started') return <span className="text-muted-foreground">Started</span>
  return <span className="text-muted-foreground">Not started</span>
}

export function TrainingTracker({ hires, rows }: { hires: Hire[]; rows: ItemRow[] }) {
  const by = new Map(rows.map((r) => [`${r.user_id}:${r.item_key}`, r]))
  const finished = hires.filter((h) =>
    COURSES.every((c) => ['submitted', 'approved'].includes(by.get(`${h.user_id}:${c.key}`)?.status ?? '')),
  ).length

  return (
    <section className="flex flex-col gap-4" aria-labelledby="training-tracker">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 id="training-tracker" className="font-serif text-2xl font-bold">
          Training completion
        </h2>
        <p className="text-sm tabular-nums text-muted-foreground">
          {finished} of {hires.length} employees finished all required training
        </p>
      </div>
      <div className="overflow-x-auto border border-border bg-card">
        <table className="w-full min-w-max text-sm">
          <caption className="sr-only">Required training and course status for each employee, with quiz score and completion date</caption>
          <thead>
            <tr className="border-b border-border text-left">
              <th scope="col" className="sticky left-0 bg-card p-3 font-medium">
                Employee
              </th>
              <th scope="col" className="p-3 text-center font-medium">
                Done
              </th>
              {COURSES.map((c) => (
                <th key={c.key} scope="col" className="max-w-40 p-3 text-center align-bottom text-xs font-medium leading-snug">
                  {c.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {hires.map((h) => {
              const done = COURSES.filter((c) => ['submitted', 'approved'].includes(by.get(`${h.user_id}:${c.key}`)?.status ?? '')).length
              return (
                <tr key={h.user_id}>
                  <th scope="row" className="sticky left-0 bg-card p-3 text-left font-normal">
                    <Link href={`/onboarding/admin/${h.user_id}`} className="font-medium text-foreground underline-offset-4 hover:underline">
                      {h.name}
                    </Link>
                  </th>
                  <td className="p-3 text-center tabular-nums">
                    {done}/{COURSES.length}
                  </td>
                  {COURSES.map((c) => (
                    <td key={c.key} className="p-3 text-center">
                      <Cell row={by.get(`${h.user_id}:${c.key}`)} />
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
