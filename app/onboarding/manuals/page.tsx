import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import { Notice, Shell } from '@/components/onboarding/shell'
import { canViewManuals } from '@/lib/onboarding/manual-access'
import { listManuals } from '@/lib/onboarding/manuals'

export const metadata = { title: 'Training manuals', robots: { index: false, follow: false } }

export default async function ManualsPage() {
  const viewer = await canViewManuals()
  if (!viewer) redirect('/onboarding')
  const manuals = (await listManuals()).filter((m) => m.id)

  return (
    <Shell eyebrow="EMPLOYEE PORTAL" title="Training manuals">
      <Link href={viewer === 'staff' ? '/onboarding/admin' : '/onboarding'} className="inline-flex items-center gap-2 self-start text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
      </Link>
      <p className="max-w-prose leading-relaxed text-foreground">
        Review the full CRS manual before a job that calls for it. Manuals open here for viewing only.
      </p>
      {manuals.length === 0 ? (
        <Notice title="No manuals yet">CRS has not added any full manuals. Check back later.</Notice>
      ) : (
        <ul className="flex flex-col divide-y divide-border border border-border bg-card">
          {manuals.map((m) => (
            <li key={m.key}>
              <Link href={`/onboarding/manuals/${m.key}`} className="flex min-h-16 items-center gap-4 p-4 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-gold">
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="font-medium text-foreground">{m.title}</span>
                  <span className="text-sm text-muted-foreground">{m.summary}</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Shell>
  )
}
