import Link from 'next/link'
import { redirect } from 'next/navigation'
import { BookOpen, ChevronRight } from 'lucide-react'
import { Bar } from '@/components/onboarding/bar'
import { ConsentForm } from '@/components/onboarding/hire-forms'
import { Notice, Shell, Status } from '@/components/onboarding/shell'
import { SignOutButton } from '@/components/training/sign-out-button'
import { getHireAccess, getStaffAccess } from '@/lib/onboarding/access'
import { SECTIONS, type SectionKey } from '@/lib/onboarding/catalog'
import { itemsFor, listItems, personalFiles, progress } from '@/lib/onboarding/store'

export const metadata = { title: 'Employee onboarding', robots: { index: false, follow: false } }

export default async function OnboardingPage() {
  const access = await getHireAccess()
  if (access.status === 'not-invited' && (await getStaffAccess()).status === 'ok') redirect('/onboarding/admin')

  if (access.status !== 'ok')
    return (
      <Shell eyebrow="EMPLOYEE PORTAL" title="CRS onboarding">
        {access.status === 'not-configured' && <Notice title="Opening soon">The onboarding portal is not turned on yet.</Notice>}
        {access.status === 'signed-out' && (
          <Notice title="Sign in" signIn="/onboarding">
            New hires: open the invitation link CRS sent you to create your account. If you already started, sign in to pick up where you left off.
          </Notice>
        )}
        {access.status === 'not-invited' && (
          <Notice title="Invitation needed" signOut>
            You are signed in as {access.email}, which has no onboarding file. Open the invitation link CRS sent you, or ask CRS for a new one.
          </Notice>
        )}
      </Shell>
    )

  const { hire, userId } = access
  if (!hire.consent_at)
    return (
      <Shell eyebrow="EMPLOYEE PORTAL" title={`Welcome to CRS, ${hire.name.split(' ')[0]}`}>
        <ConsentForm />
      </Shell>
    )

  const [rows, personal] = await Promise.all([listItems(userId), personalFiles(userId)])
  const items = itemsFor(new Set(personal.map((p) => p.item_key)), hire.per_diem)
  const by = new Map(rows.map((r) => [r.item_key, r]))
  const { done, total } = progress(items, rows)

  return (
    <Shell eyebrow="EMPLOYEE PORTAL" title={done === total ? 'Your onboarding is complete' : `Welcome to CRS, ${hire.name.split(' ')[0]}`}>
      <div className="flex flex-col gap-3">
        <p className="text-foreground">
          {done === total
            ? 'Everything required is in. CRS will review it and contact you if anything needs a fix.'
            : `${done} of ${total} required items done. Your progress is saved, so you can stop and come back.`}
        </p>
        <Bar value={done} max={total} label="Onboarding progress" />
      </div>
      {(Object.keys(SECTIONS) as SectionKey[]).map((s) => (
        <section key={s} className="flex flex-col gap-3">
          <h2 className="font-serif text-xl font-bold text-foreground">{SECTIONS[s]}</h2>
          <ul className="flex flex-col divide-y divide-border border border-border bg-card">
            {items
              .filter((i) => i.section === s)
              .map((i) => {
                const row = by.get(i.key)
                return (
                  <li key={i.key}>
                    <Link href={`/onboarding/step/${i.key}`} className="flex min-h-16 items-center gap-4 p-4 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-gold">
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="font-medium text-foreground">
                          {i.title}
                          {i.optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
                        </span>
                        <span className="text-sm text-muted-foreground">{row?.status === 'returned' && row.note ? `CRS: ${row.note}` : i.summary}</span>
                      </span>
                      <Status value={row?.status} />
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </Link>
                  </li>
                )
              })}
          </ul>
        </section>
      ))}
      <Link
        href="/onboarding/manuals"
        className="flex min-h-16 items-center gap-4 border border-gold bg-card p-4 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-gold"
      >
        <BookOpen className="h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-medium text-foreground">Training manuals</span>
          <span className="text-sm text-muted-foreground">View the full CRS manuals any time you need them for a job.</span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
        <span>Signed in as {access.email}</span>
        <SignOutButton />
      </div>
    </Shell>
  )
}
