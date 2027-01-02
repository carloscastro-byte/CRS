import Link from 'next/link'
import { ActionButton, DocOfficial, DocUpload, InviteForm, ManualForm, PackUpload } from '@/components/onboarding/staff-forms'
import { listManuals } from '@/lib/onboarding/manuals'
import { StaffGate } from '@/components/onboarding/staff-gate'
import { TrainingTracker } from '@/components/onboarding/training-tracker'
import { Shell } from '@/components/onboarding/shell'
import { Button } from '@/components/ui/button'
import { SignOutButton } from '@/components/training/sign-out-button'
import { getStaffAccess } from '@/lib/onboarding/access'
import { LIBRARY } from '@/lib/onboarding/catalog'
import { driveConfigured } from '@/lib/onboarding/drive'
import { getSetting, itemsFor, libraryFiles, listHires, listItems, progress, q } from '@/lib/onboarding/store'

export const metadata = { title: 'Onboarding admin', robots: { index: false, follow: false } }

const day = (d: Date) => d.toLocaleDateString('en-US', { timeZone: 'America/Chicago', month: 'short', day: 'numeric', year: 'numeric' })

export default async function OnboardingAdmin({ searchParams }: { searchParams: Promise<{ drive?: string }> }) {
  const access = await getStaffAccess()
  if (access.status !== 'ok') return <StaffGate access={access} />
  const admin = access.role === 'admin'
  const [hires, rows, personal, library, invites, hr, log, drive, { drive: driveResult }, [{ n: earlier }]] = await Promise.all([
    listHires(),
    listItems(),
    q<{ user_id: string; item_key: string }>(`SELECT DISTINCT user_id, item_key FROM onboarding_files WHERE scope = 'personal'`),
    libraryFiles(),
    q<{ id: string; kind: string; name: string; email: string; expires_at: Date }>(
      'SELECT id, kind, name, email, expires_at FROM onboarding_invites WHERE accepted_at IS NULL AND expires_at > now() ORDER BY created_at DESC',
    ),
    q<{ id: string; name: string; email: string }>(`SELECT id, name, email FROM "user" WHERE role = 'hr' ORDER BY name`),
    admin ? q<{ id: string; actor: string; action: string; detail: string | null; created_at: Date }>('SELECT * FROM onboarding_audit ORDER BY id DESC LIMIT 40') : [],
    getSetting('google_refresh_token').catch(() => null),
    searchParams,
    q<{ n: number }>('SELECT count(*)::int AS n FROM onboarding_profiles').catch(() => [{ n: 0 }]),
  ])
  const manuals = admin ? await listManuals() : []
  const loaded = new Map(library.map((f) => [f.item_key, f]))
  const missing = LIBRARY.filter((d) => !loaded.has(d.key)).length

  return (
    <Shell eyebrow="HR AND ADMIN" title="New hire files" wide>
      {missing > 0 && (
        <p role="status" className="border-l-2 border-accent bg-card p-4 text-sm text-foreground">
          {missing} of {LIBRARY.length} documents still need to be loaded before new hires can finish. {admin ? 'See Document library below.' : 'Ask an admin to load them.'}
        </p>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-2xl font-bold">Employees</h2>
        {hires.length === 0 ? (
          <p className="text-sm text-muted-foreground">No one has started yet. Create an invitation link below.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border border border-border bg-card">
            {hires.map((h) => {
              const mine = rows.filter((r) => r.user_id === h.user_id)
              const { done, total } = progress(itemsFor(new Set(personal.filter((p) => p.user_id === h.user_id).map((p) => p.item_key)), h.per_diem), mine)
              const waiting = mine.filter((r) => r.status === 'submitted').length
              return (
                <li key={h.user_id}>
                  <Link href={`/onboarding/admin/${h.user_id}`} className="grid gap-x-6 gap-y-1 p-4 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-gold sm:grid-cols-[1fr_auto_9rem] sm:items-center">
                    <span className="flex min-w-0 flex-col">
                      <span className="font-medium text-foreground">{h.name}</span>
                      <span className="break-all text-sm text-muted-foreground">{[h.email, h.position].filter(Boolean).join(', ')}</span>
                    </span>
                    <span className="text-sm text-foreground">{h.purged_at ? 'Files removed' : waiting ? `${waiting} to review` : ''}</span>
                    <span className="text-sm tabular-nums text-muted-foreground sm:text-right">
                      {done} of {total} done
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {hires.length > 0 && <TrainingTracker hires={hires} rows={rows} />}

      {earlier > 0 && (
        <Link href="/admin/onboarding" className="self-start text-sm text-foreground underline underline-offset-4">
          Earlier packets from the first version ({earlier})
        </Link>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="font-serif text-2xl font-bold">Invite someone</h2>
        <InviteForm canAddHr={admin} />
        {invites.length > 0 && (
          <ul className="flex flex-col divide-y divide-border border border-border">
            {invites.map((i) => (
              <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <span className="text-foreground">
                  {i.name}, <span className="break-all text-muted-foreground">{i.email}</span>
                  {i.kind === 'hr' && ' (HR)'}
                  <span className="block text-muted-foreground">Waiting. Link expires {day(i.expires_at)}.</span>
                </span>
                {(admin || i.kind === 'hire') && <ActionButton body={{ action: 'cancelInvite', id: i.id }}>Cancel</ActionButton>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col items-start gap-4">
        <h2 className="font-serif text-2xl font-bold">Google Drive</h2>
        {driveResult === 'failed' && <p role="alert" className="text-sm">Google Drive did not connect. Please try again.</p>}
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          {drive
            ? 'Connected. Open an employee to send their files. They go to the folder "CRS Onboarding Portal - Employee Files".'
            : driveConfigured()
              ? 'Connect once with the CRS Google account. The portal can only see files it creates, not the rest of your Drive.'
              : 'Not set up yet. Until then, open an employee and use Download all, then add the ZIP to Drive.'}
        </p>
        {admin && drive && <ActionButton body={{ action: 'disconnectDrive' }}>Disconnect</ActionButton>}
        {admin && !drive && driveConfigured() && (
          <Button asChild className="h-11">
            <a href="/api/onboarding/drive/connect">Connect Google Drive</a>
          </Button>
        )}
      </section>

      {admin && (
        <>
          <section className="flex flex-col gap-4">
            <h2 className="font-serif text-2xl font-bold">Document library</h2>
            <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
              Load everything at once with the library pack, or replace one PDF at a time. Older versions are kept so past signatures can be traced.
            </p>
            <PackUpload />
            <ul className="flex flex-col divide-y divide-border border border-border bg-card">
              {LIBRARY.map((d) => {
                const f = loaded.get(d.key)
                return (
                  <li key={d.key} className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <span className="flex min-w-0 flex-1 basis-60 flex-col text-sm">
                      <span className="font-medium text-foreground">{d.title}</span>
                      {f ? (
                        <a href={`/api/onboarding/file/${f.id}`} target="_blank" rel="noreferrer" className="text-muted-foreground underline underline-offset-4">
                          {f.pages} {f.pages === 1 ? 'page' : 'pages'}, updated {day(f.created_at)}
                        </a>
                      ) : (
                        <span className="text-foreground">Not loaded</span>
                      )}
                    </span>
                    <span className="flex flex-wrap items-start gap-2">
                      {d.source && <DocOfficial docKey={d.key} label={f ? 'Get latest from IRS' : 'Load from IRS'} />}
                      <DocUpload docKey={d.key} label={f ? 'Replace' : 'Upload PDF'} />
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="font-serif text-2xl font-bold">Training manuals</h2>
            <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
              Paste the Google Drive link for each full manual. Employees view it inside the portal on the training step and in{' '}
              <Link href="/onboarding/manuals" className="text-foreground underline underline-offset-4">
                Training manuals
              </Link>
              . In Drive, set each file to &quot;Anyone with the link can view&quot; and turn off download, print, and copy for viewers.
            </p>
            <ul className="flex flex-col divide-y divide-border border border-border bg-card">
              {manuals.map((m) => (
                <li key={m.key} className="flex flex-col gap-3 p-4">
                  <span className="flex flex-col text-sm">
                    <span className="font-medium text-foreground">{m.title}</span>
                    {m.id ? (
                      <a href={`https://drive.google.com/file/d/${m.id}/view`} target="_blank" rel="noreferrer" className="text-muted-foreground underline underline-offset-4">
                        Linked to Google Drive
                      </a>
                    ) : (
                      <span className="text-foreground">No manual linked</span>
                    )}
                  </span>
                  <ManualForm itemKey={m.key} title={m.title} hasManual={!!m.id} />
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="font-serif text-2xl font-bold">HR staff</h2>
            {hr.length === 0 ? (
              <p className="text-sm text-muted-foreground">Only admins have access. Invite HR staff above.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-border border border-border">
                {hr.map((u) => (
                  <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                    <span>
                      {u.name}, <span className="break-all text-muted-foreground">{u.email}</span>
                    </span>
                    <ActionButton body={{ action: 'removeHr', userId: u.id }}>Remove access</ActionButton>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="font-serif text-2xl font-bold">Activity log</h2>
            <ul className="flex max-h-96 flex-col divide-y divide-border overflow-y-auto border border-border text-sm">
              {log.map((l) => (
                <li key={l.id} className="flex flex-col gap-0.5 p-3 sm:flex-row sm:gap-4">
                  <span className="shrink-0 tabular-nums text-muted-foreground sm:w-44">
                    {l.created_at.toLocaleString('en-US', { timeZone: 'America/Chicago', dateStyle: 'medium', timeStyle: 'short' })}
                  </span>
                  <span className="min-w-0 break-words">
                    {l.actor}: {l.action.replace(/[._]/g, ' ')} {l.detail && <span className="text-muted-foreground">{l.detail}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
      <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
        <span className="break-all">Signed in as {access.email}</span>
        <SignOutButton />
      </div>
    </Shell>
  )
}
