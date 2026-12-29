import { desc, eq } from 'drizzle-orm'
import { Shell } from '@/components/onboarding/shell'
import { StaffGate } from '@/components/onboarding/staff-gate'
import { Button } from '@/components/ui/button'
import { db } from '@/lib/db'
import { onboardingProfiles, user } from '@/lib/db/schema'
import { getStaffAccess } from '@/lib/onboarding/access'
import { slotFor, STATUS_LABEL } from '@/lib/onboarding-v1/config'
import { loadOnboarding } from '@/lib/onboarding-v1/data'

export const metadata = { title: 'Earlier onboarding packets', robots: { index: false, follow: false } }

/** Read-only view of packets started before the portal moved to /onboarding/admin. */
export default async function EarlierPackets() {
  const access = await getStaffAccess()
  if (access.status !== 'ok') return <StaffGate access={access} />
  const rows = await db
    .select({ userId: onboardingProfiles.userId, email: user.email })
    .from(onboardingProfiles)
    .innerJoin(user, eq(user.id, onboardingProfiles.userId))
    .orderBy(desc(onboardingProfiles.updatedAt))
    .limit(200)
  const packets = await Promise.all(rows.map(async (r) => ({ ...r, data: await loadOnboarding(r.userId) })))
  return (
    <Shell eyebrow="HR AND ADMIN" title="Earlier onboarding packets" wide>
      <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
        Started in the first version of the portal. You can view and download them here. To finish onboarding, invite the person from the new admin page.
      </p>
      {packets.length === 0 && <p className="text-sm text-muted-foreground">There are none.</p>}
      <ul className="flex flex-col divide-y divide-border border border-border bg-card">
        {packets.map(({ userId, email, data }) => (
          <li key={userId} className="flex flex-col gap-3 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <span className="flex min-w-0 flex-col">
                <span className="font-medium text-foreground">{data.profile?.legalName}</span>
                <span className="break-all text-sm text-muted-foreground">{email}</span>
              </span>
              <span className="text-sm text-muted-foreground">
                {STATUS_LABEL[data.profile?.status ?? ''] ?? data.profile?.status}, {data.signatures.length} signed
              </span>
            </div>
            {data.documents.map((d) => (
              <a key={d.id} href={`/api/onboarding-v1/file/${d.id}`} target="_blank" rel="noreferrer" className="break-all text-sm text-foreground underline underline-offset-4">
                {slotFor(d.kind)?.title ?? d.kind}: {d.filename}
              </a>
            ))}
            <Button asChild variant="outline" className="h-11 self-start">
              <a href={`/api/onboarding-v1/export/${encodeURIComponent(userId)}`}>Download packet (ZIP)</a>
            </Button>
          </li>
        ))}
      </ul>
    </Shell>
  )
}
