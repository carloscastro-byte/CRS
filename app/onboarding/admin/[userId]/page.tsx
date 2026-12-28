import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { ActionButton, DocUpload, PurgeForm, ReviewForm } from '@/components/onboarding/staff-forms'
import { StaffGate } from '@/components/onboarding/staff-gate'
import { Shell, Status } from '@/components/onboarding/shell'
import { Button } from '@/components/ui/button'
import { getStaffAccess } from '@/lib/onboarding/access'
import { ITEMS, SECTIONS, type SectionKey } from '@/lib/onboarding/catalog'
import { getHire, getSetting, hireFiles, listItems, personalFiles } from '@/lib/onboarding/store'

export const metadata = { title: 'Employee file', robots: { index: false, follow: false } }

export default async function EmployeeFile({ params }: { params: Promise<{ userId: string }> }) {
  const access = await getStaffAccess()
  if (access.status !== 'ok') return <StaffGate access={access} />
  const hire = await getHire((await params).userId)
  if (!hire) notFound()
  const [rows, files, personal, drive] = await Promise.all([
    listItems(hire.user_id),
    hireFiles(hire.user_id),
    personalFiles(hire.user_id),
    getSetting('google_refresh_token').catch(() => null),
  ])
  const by = new Map(rows.map((r) => [r.item_key, r]))
  const date = (d: Date) => d.toLocaleDateString('en-US', { timeZone: 'America/Chicago', dateStyle: 'medium' })

  return (
    <Shell eyebrow="EMPLOYEE FILE" title={hire.name} wide>
      <Link href="/onboarding/admin" className="inline-flex items-center gap-2 self-start text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All employees
      </Link>
      <p className="break-words text-sm text-muted-foreground">{[hire.email, hire.position, hire.project, hire.start_date && `starts ${hire.start_date}`, hire.per_diem && 'per diem'].filter(Boolean).join(', ')}</p>

      {files.length > 0 && (
        <div className="flex flex-wrap items-start gap-3">
          <Button asChild className="h-11">
            <a href={`/api/onboarding/export/${hire.user_id}`}>Download all (ZIP)</a>
          </Button>
          {drive && <ActionButton body={{ action: 'transfer', userId: hire.user_id }}>Send to Google Drive</ActionButton>}
          {hire.drive_folder && (
            <Button asChild variant="outline" className="h-11">
              <a href={`https://drive.google.com/drive/folders/${hire.drive_folder}`} target="_blank" rel="noreferrer">
                Open Drive folder
              </a>
            </Button>
          )}
        </div>
      )}
      {hire.transferred_at && <p className="text-sm text-muted-foreground">Last sent to Google Drive {date(hire.transferred_at)}.</p>}
      {hire.purged_at && <p className="text-sm text-foreground">Files were deleted from the website {date(hire.purged_at)}.</p>}

      {(Object.keys(SECTIONS) as SectionKey[]).map((s) => (
        <section key={s} className="flex flex-col gap-3">
          <h2 className="font-serif text-xl font-bold">{SECTIONS[s]}</h2>
          <ul className="flex flex-col divide-y divide-border border border-border bg-card">
            {ITEMS.filter((i) => i.section === s && (hire.per_diem || !i.perDiemOnly)).map((i) => {
              const row = by.get(i.key)
              const own = i.type === 'sign' && i.personal
              const doc = personal.find((p) => p.item_key === i.key)
              const signed = row?.status === 'submitted' || row?.status === 'approved'
              return (
                <li key={i.key} className="flex flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <span className="font-medium text-foreground">
                      {i.title}
                      {i.optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
                    </span>
                    {own && !doc ? <span className="text-xs text-muted-foreground">Not added</span> : <Status value={row?.status} />}
                  </div>
                  {files
                    .filter((f) => f.item_key === i.key)
                    .map((f) => (
                      <div key={f.id} className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                        <a href={`/api/onboarding/file/${f.id}`} target="_blank" rel="noreferrer" className="break-all text-foreground underline underline-offset-4">
                          {f.filename}
                        </a>
                        <a href={`/api/onboarding/file/${f.id}?download`} className="text-muted-foreground underline underline-offset-4">
                          Download
                        </a>
                      </div>
                    ))}
                  {i.key === 'identity-documents' && signed && (
                    <p className="max-w-prose text-sm text-muted-foreground">
                      Form I-9 also requires CRS to examine the original documents within 3 business days of the first day of work.
                    </p>
                  )}
                  {row?.status === 'returned' && <p className="text-sm text-muted-foreground">Sent back: {row.note}</p>}
                  {own && !signed && (
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                      {doc && (
                        <a href={`/api/onboarding/file/${doc.id}`} target="_blank" rel="noreferrer" className="text-muted-foreground underline underline-offset-4">
                          {doc.filename}
                        </a>
                      )}
                      <DocUpload docKey={i.key} userId={hire.user_id} label={doc ? 'Replace PDF' : 'Add PDF for signature'} />
                    </div>
                  )}
                  {signed && <ReviewForm userId={hire.user_id} itemKey={i.key} status={row!.status} />}
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      {access.role === 'admin' && files.length > 0 && <PurgeForm userId={hire.user_id} name={hire.name} transferred={!!hire.transferred_at} />}
    </Shell>
  )
}
