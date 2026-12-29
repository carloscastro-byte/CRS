import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ArrowLeft, ExternalLink } from 'lucide-react'
import { SignStep, TextStep, UploadStep } from '@/components/onboarding/hire-forms'
import { ManualViewer } from '@/components/onboarding/manual-viewer'
import { Notice, Shell } from '@/components/onboarding/shell'
import { getManual } from '@/lib/onboarding/manuals'
import { getHireAccess } from '@/lib/onboarding/access'
import { AUTHORIZATION_KEY, getItem, SECTIONS } from '@/lib/onboarding/catalog'
import { formFields, textHash } from '@/lib/onboarding/pdf'
import { currentDoc, hireFiles, listItems, readFile, type FileMeta } from '@/lib/onboarding/store'

export const metadata = { title: 'Onboarding step', robots: { index: false, follow: false } }

export default async function StepPage({ params }: { params: Promise<{ key: string }> }) {
  const item = getItem((await params).key)
  if (!item) notFound()
  const access = await getHireAccess()
  if (access.status !== 'ok' || !access.hire.consent_at) redirect('/onboarding')

  const [rows, files, manual] = await Promise.all([
    listItems(access.userId),
    hireFiles(access.userId),
    item.section === 'training' ? getManual(item.key) : null,
  ])
  const row = rows.find((r) => r.item_key === item.key)
  const mine = files.filter((f) => f.item_key === item.key)
  if (item.perDiemOnly && !access.hire.per_diem) notFound()
  const authorized = rows.some((r) => r.item_key === AUTHORIZATION_KEY && ['submitted', 'approved'].includes(r.status))
  const closed = row?.status === 'approved' || (item.type !== 'upload' && row?.status === 'submitted')

  let content
  if (closed) {
    content = (
      <Notice title={row?.status === 'approved' ? 'Approved by CRS' : 'Signed'}>
        <p>{row?.completed_at ? `Completed ${row.completed_at.toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'America/Chicago' })}.` : ''}</p>
        <ul className="mt-3 flex flex-col gap-2">
          {mine.map((f) => (
            <li key={f.id}>
              <a href={`/api/onboarding/file/${f.id}?download`} className="text-foreground underline underline-offset-4">
                Download {f.filename}
              </a>
            </li>
          ))}
        </ul>
      </Notice>
    )
  } else if (item.type === 'text') {
    const { key, title, body, modules, statement, quiz, passMin } = item
    content = (
      <TextStep
        name={access.hire.name}
        item={{ key, title, body, modules, statement, passMin: passMin ?? quiz?.length ?? 0, hash: textHash(item), quiz: (quiz ?? []).map(({ q, options }) => ({ q, options })) }}
      />
    )
  } else if (item.section === 'uploads' && !authorized) {
    content = (
      <Notice title="Sign the authorization first">
        CRS needs your permission before it can receive your documents.{' '}
        <Link href={`/onboarding/step/${AUTHORIZATION_KEY}`} className="text-foreground underline underline-offset-4">
          Open the document authorization
        </Link>
      </Notice>
    )
  } else if (item.type === 'upload') {
    content = (
      <>
        <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm leading-relaxed text-foreground marker:text-gold">
          {item.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <UploadStep item={item} files={mine.map(({ id, filename, mime }) => ({ id, filename, mime }))} submitted={row?.status === 'submitted'} />
      </>
    )
  } else {
    const [doc, deck] = await Promise.all([
      currentDoc(item.doc, item.personal ? access.userId : undefined),
      item.deck ? currentDoc(item.deck) : undefined,
    ])
    const data = doc && (await readFile(doc.id))
    const view = (f: FileMeta) => ({ id: f.id, pages: f.pages ?? 1, viewed: row?.viewed?.[f.id] ?? [] })
    content =
      doc && data && (!item.deck || deck) ? (
        <SignStep item={item} name={access.hire.name} fields={await formFields(data, item)} doc={view(doc)} deck={deck ? view(deck) : null} />
      ) : (
        <Notice title="Not available yet">CRS has not added this document yet. Work on another step and check back.</Notice>
      )
  }

  return (
    <Shell eyebrow={SECTIONS[item.section].toUpperCase()} title={item.title}>
      <Link href="/onboarding" className="inline-flex items-center gap-2 self-start text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All steps
      </Link>
      {row?.status === 'returned' && row.note && (
        <p role="status" className="border-l-2 border-accent bg-card p-4 text-sm text-foreground">
          CRS sent this back: {row.note}
        </p>
      )}
      {!closed && item.type !== 'text' && item.links && (
        <ul className="flex flex-col gap-2 text-sm">
          {item.links.map((l) => (
            <li key={l.href}>
              <a href={l.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-foreground underline underline-offset-4">
                {l.label} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      )}
      {content}
      {manual && <ManualViewer id={manual} title={item.title} />}
    </Shell>
  )
}
