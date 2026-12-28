import { eq } from 'drizzle-orm'
import { strToU8, zipSync, type Zippable } from 'fflate'
import { type NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { user } from '@/lib/db/schema'
import { getStaffAccess } from '@/lib/onboarding/access'
import { signableFor, slotFor, STATUS_LABEL } from '@/lib/onboarding-v1/config'
import { readStoredFile } from '@/lib/onboarding-v1/crypto'
import { audit } from '@/lib/onboarding/store'
import { loadOnboarding } from '@/lib/onboarding-v1/data'

export const maxDuration = 60

const escapeHtml = (v: string) =>
  v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c)

const fileSafe = (v: string) => v.replace(/[^a-zA-Z0-9._ -]/g, '_').replace(/\s+/g, '_').slice(0, 80) || 'file'

function put(tree: Zippable, path: string, data: Uint8Array) {
  const parts = path.split('/')
  let node = tree
  for (const dir of parts.slice(0, -1)) {
    node[dir] ??= {}
    node = node[dir] as Zippable
  }
  let name = parts.at(-1) as string
  for (let n = 2; name in node; n++) name = parts.at(-1)!.replace(/(\.[^.]+)?$/, `-${n}$1`)
  node[name] = data
}

type Signature = Awaited<ReturnType<typeof loadOnboarding>>['signatures'][number]

function signatureRecord(sig: Signature) {
  const doc = signableFor(sig.docKey)
  const body = doc && doc.version === sig.docVersion ? doc.body : null
  const rows: [string, string][] = [
    ['Signed by (typed name)', sig.typedName],
    ['Signed at (UTC)', sig.signedAt.toISOString()],
    ['Document version', sig.docVersion],
    ['Content SHA-256', sig.contentHash],
    ['IP address', sig.ipAddress ?? 'Not recorded'],
    ['Browser', sig.userAgent ?? 'Not recorded'],
  ]
  if (sig.quizTotal) rows.push(['Knowledge check', `${sig.quizCorrect} of ${sig.quizTotal} correct`])
  const image = /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(sig.signatureImage) ? sig.signatureImage : ''
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(sig.docTitle)}</title>
<style>body{font-family:Arial,sans-serif;max-width:760px;margin:40px auto;color:#111;line-height:1.5}h1{font-size:22px}td{padding:4px 12px 4px 0;vertical-align:top}img{background:#0a1628;border:1px solid #ccc;max-width:360px}</style></head>
<body><p>Controlled Risk Services - Electronic Signature Record</p><h1>${escapeHtml(sig.docTitle)}</h1>
${body ? body.map((p) => `<p>${escapeHtml(p)}</p>`).join('') : '<p><em>Document text for this version is on file at CRS.</em></p>'}
<h2>Signature</h2>${image ? `<img src="${image}" alt="Signature of ${escapeHtml(sig.typedName)}">` : ''}
<table>${rows.map(([k, v]) => `<tr><td><strong>${escapeHtml(k)}</strong></td><td>${escapeHtml(v)}</td></tr>`).join('')}</table>
</body></html>`
}

export async function GET(_request: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  const access = await getStaffAccess()
  if (access.status !== 'ok') return new NextResponse('Not found', { status: 404 })

  try {
    const { userId } = await params
    if (!userId || userId.length > 100) return new NextResponse('Not found', { status: 404 })
    const data = await loadOnboarding(userId)
    if (!data.profile) return new NextResponse('Not found', { status: 404 })
    const [account] = await db.select({ email: user.email }).from(user).where(eq(user.id, userId)).limit(1)

    const p = data.profile
    const root = `CRS-Onboarding_${fileSafe(p.legalName)}`
    const tree: Zippable = {}

    const summary = [
      'Controlled Risk Services - New Hire Onboarding Packet',
      '',
      `Legal name: ${p.legalName}`,
      `Email: ${account?.email ?? ''}`,
      `Phone: ${p.phone ?? ''}`,
      `Position: ${p.position ?? ''}`,
      `Start date: ${p.startDate ?? ''}`,
      `Per diem: ${p.perDiem ? 'Yes' : 'No'}`,
      `Status: ${STATUS_LABEL[p.status] ?? p.status}`,
      `Submitted: ${p.submittedAt?.toISOString() ?? 'Not submitted'}`,
      `Reviewed by: ${p.reviewedBy ?? ''} ${p.reviewedAt?.toISOString() ?? ''}`.trim(),
      `Review note: ${p.reviewNote ?? ''}`,
      '',
      'Signed documents:',
      ...data.signatures.map((s) => `- ${s.docTitle} (signed ${s.signedAt.toISOString()})`),
      '',
      'Uploaded files:',
      ...data.documents.map((d) => `- ${slotFor(d.kind)?.folder ?? d.kind}/${d.filename}`),
      '',
      `Exported ${new Date().toISOString()} by ${access.email}`,
    ].join('\n')
    put(tree, `${root}/00-summary.txt`, strToU8(summary))

    for (const sig of data.signatures) {
      const folder = signableFor(sig.docKey)?.group === 'training' ? 'training-records' : 'signed-documents'
      put(tree, `${root}/${folder}/${fileSafe(sig.docTitle)}.html`, strToU8(signatureRecord(sig)))
    }

    for (const doc of data.documents) {
      const file = await readStoredFile(doc)
      if (!file) continue
      const folder = slotFor(doc.kind)?.folder ?? 'other'
      put(tree, `${root}/${folder}/${fileSafe(doc.filename)}`, new Uint8Array(file))
    }

    await audit(access.email, 'archive.export', userId, null)
    const zip = zipSync(tree, { level: 6 })
    return new NextResponse(zip, {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Length': String(zip.length),
        'Content-Disposition': `attachment; filename="${root}.zip"`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (error) {
    console.error('Onboarding export error:', error)
    return new NextResponse('Export failed', { status: 500 })
  }
}
