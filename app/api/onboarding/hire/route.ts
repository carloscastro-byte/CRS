import { z } from 'zod'
import { getSession } from '@/lib/auth'
import { clientIp, fail, getHireAccess, sameOrigin } from '@/lib/onboarding/access'
import { AUTHORIZATION_KEY, getItem, type SignItem, type TextItem } from '@/lib/onboarding/catalog'
import { encryptionReady, sha256 } from '@/lib/onboarding/crypto'
import { slug } from '@/lib/onboarding/files'
import { notifyIfComplete } from '@/lib/onboarding/notify'
import { formFields, signPdf, signText, textHash, validate } from '@/lib/onboarding/pdf'
import { audit, currentDoc, hireFiles, listItems, q, readFile, saveFile, type Hire } from '@/lib/onboarding/store'

export const maxDuration = 60

// About 300 KB of base64: far more than a signature needs.
const drawn = z
  .string()
  .max(300_000)
  .regex(/^data:image\/png;base64,[A-Za-z0-9+/=]+$/)
  .nullable()
const png = (d: string | null) => (d ? new Uint8Array(Buffer.from(d.slice(d.indexOf(',') + 1), 'base64')) : null)

const schema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('accept'), token: z.string().min(20).max(100) }),
  z.object({ action: z.literal('consent') }),
  z.object({ action: z.literal('progress'), fileId: z.string().uuid(), key: z.string().max(60), pages: z.array(z.number().int().min(1).max(2000)).max(2000) }),
  z.object({
    action: z.literal('sign'),
    key: z.string().max(60),
    docId: z.string().uuid(),
    signature: z.string().trim().max(120),
    drawn,
    agree: z.literal(true),
    values: z.record(z.string().max(80), z.union([z.string().max(300), z.boolean()])),
  }),
  z.object({
    action: z.literal('signText'),
    key: z.string().max(60),
    hash: z.string().length(64),
    signature: z.string().trim().max(120),
    drawn,
    agree: z.literal(true),
    answers: z.array(z.number().int().min(-1).max(9)).max(30),
  }),
  z.object({ action: z.literal('finish'), key: z.string().max(60) }),
  z.object({ action: z.literal('remove'), fileId: z.string().uuid() }),
])

const norm = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase()

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('Request blocked.', 403)
  if (!encryptionReady()) return fail('The portal is not set up yet.', 503)
  const parsed = schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return fail('Some information is missing. Check the form and try again.')
  const body = parsed.data
  const ip = clientIp(req.headers)

  if (body.action === 'accept') return accept(body.token, ip)

  const access = await getHireAccess()
  if (access.status !== 'ok') return fail('Sign in again to continue.', 401)
  const { userId, email, hire } = access

  if (body.action === 'consent') {
    await q('UPDATE onboarding_hires SET consent_at = COALESCE(consent_at, now()) WHERE user_id = $1', [userId])
    await audit(email, 'esign.consent', userId, null, ip)
    return Response.json({ ok: true })
  }
  if (!hire.consent_at) return fail('Accept electronic records first.')

  if (body.action === 'progress') {
    const item = getItem(body.key)
    if (item?.type !== 'sign') return fail('Unknown item.')
    const files = await docsFor(item, userId)
    const file = [files.doc, files.deck].find((f) => f?.id === body.fileId)
    if (!file) return fail('This document was updated. Reload the page.', 409)
    const pages = body.pages.filter((p) => p <= (file.pages ?? 0))
    // Merge inside the statement so two saves in flight cannot lose pages.
    await q(
      `INSERT INTO onboarding_items (user_id, item_key, status, viewed) VALUES ($1,$2,'started', jsonb_build_object($3::text, $4::jsonb))
       ON CONFLICT (user_id, item_key) DO UPDATE SET viewed = jsonb_set(onboarding_items.viewed, ARRAY[$3::text],
         (SELECT COALESCE(jsonb_agg(DISTINCT v), '[]'::jsonb) FROM jsonb_array_elements(COALESCE(onboarding_items.viewed->$3::text, '[]'::jsonb) || $4::jsonb) v))`,
      [userId, item.key, file.id, JSON.stringify(pages)],
    )
    return Response.json({ ok: true })
  }
  if (body.action === 'sign') return sign(body, { userId, email, hire }, ip, req.headers.get('user-agent')?.slice(0, 300) ?? null)

  if (body.action === 'signText') return signTextItem(body, { userId, email, hire }, ip, req.headers.get('user-agent')?.slice(0, 300) ?? null)

  if (body.action === 'finish') {
    const item = getItem(body.key)
    if (item?.type !== 'upload') return fail('Unknown item.')
    if (!(await hireFiles(userId)).some((f) => f.item_key === item.key)) return fail('Upload at least one file first.')
    await q(
      `UPDATE onboarding_items SET status = 'submitted', completed_at = now(), note = NULL WHERE user_id = $1 AND item_key = $2 AND status <> 'approved'`,
      [userId, item.key],
    )
    await audit(email, 'item.submit', userId, item.title, ip)
    await notifyIfComplete(userId)
    return Response.json({ ok: true })
  }

  // remove
  const file = (await hireFiles(userId)).find((f) => f.id === body.fileId)
  const item = file && getItem(file.item_key)
  if (!file || item?.type !== 'upload') return fail('File not found.', 404)
  const row = (await listItems(userId)).find((r) => r.item_key === item.key)
  if (row?.status === 'approved') return fail('CRS has already approved this item.')
  await q('DELETE FROM onboarding_files WHERE id = $1 AND user_id = $2', [file.id, userId])
  await q(`UPDATE onboarding_items SET status = 'started', completed_at = NULL WHERE user_id = $1 AND item_key = $2`, [userId, item.key])
  await audit(email, 'file.remove', userId, file.filename, ip)
  return Response.json({ ok: true })
}

async function docsFor(item: SignItem, userId: string) {
  const [doc, deck] = await Promise.all([
    currentDoc(item.doc, item.personal ? userId : undefined),
    item.deck ? currentDoc(item.deck) : undefined,
  ])
  return { doc, deck }
}

async function accept(token: string, ip: string | null) {
  const s = await getSession()
  if (!s?.user) return fail('Sign in first.', 401)
  const [inv] = await q<{ id: string; kind: string; email: string; name: string; position: string | null; project: string | null; per_diem: boolean; start_date: string | null }>(
    'SELECT *, start_date::text AS start_date FROM onboarding_invites WHERE token_hash = $1 AND accepted_at IS NULL AND expires_at > now()',
    [sha256(token)],
  )
  if (!inv) return fail('This invitation has expired or was already used. Ask CRS for a new one.', 410)
  if (norm(inv.email) !== norm(s.user.email)) return fail('This invitation was sent to a different email address.', 403)
  const claimed = await q(
    'UPDATE onboarding_invites SET accepted_at = now(), accepted_by = $2 WHERE id = $1 AND accepted_at IS NULL RETURNING id',
    [inv.id, s.user.id],
  )
  if (!claimed.length) return fail('This invitation was already used.', 410)
  if (inv.kind === 'hr') await q(`UPDATE "user" SET role = 'hr' WHERE id = $1 AND role <> 'admin'`, [s.user.id])
  else
    await q(
      `INSERT INTO onboarding_hires (user_id, name, email, position, project, per_diem, start_date) VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (user_id) DO UPDATE SET name = $2, position = $4, project = $5, per_diem = $6, start_date = $7`,
      [s.user.id, inv.name, s.user.email, inv.position, inv.project, inv.per_diem, inv.start_date],
    )
  await audit(s.user.email, `invite.accept.${inv.kind}`, s.user.id, null, ip)
  return Response.json({ ok: true, next: inv.kind === 'hr' ? '/onboarding/admin' : '/onboarding' })
}

type Who = { userId: string; email: string; hire: Hire }

async function sign(
  body: Extract<z.infer<typeof schema>, { action: 'sign' }>,
  who: Who,
  ip: string | null,
  userAgent: string | null,
) {
  const item = getItem(body.key)
  if (item?.type !== 'sign') return fail('Unknown item.')
  const { doc, deck } = await docsFor(item, who.userId)
  if (!doc || (item.deck && !deck)) return fail('CRS has not added this document yet.', 409)
  if (doc.id !== body.docId) return fail('This document was updated. Reload the page and read the new version.', 409)
  if (norm(body.signature) !== norm(who.hire.name)) return fail(`Type your name exactly as shown: ${who.hire.name}`)

  const rows = await listItems(who.userId)
  const row = rows.find((r) => r.item_key === item.key)
  if (row && ['submitted', 'approved'].includes(row.status)) return fail('You have already signed this.')
  if (item.section === 'uploads' && !rows.some((r) => r.item_key === AUTHORIZATION_KEY && ['submitted', 'approved'].includes(r.status)))
    return fail('Sign the document authorization first.', 403)
  for (const f of [deck, doc]) if (f && (row?.viewed?.[f.id]?.length ?? 0) < (f.pages ?? 1)) return fail('Scroll through every page before you sign.')

  const data = await readFile(doc.id)
  if (!data) return fail('Document not found.', 404)
  const fields = await formFields(data, item)
  const problem = validate(fields, item, body.values)
  if (problem) return fail(problem)

  const signedAt = new Date()
  const pdf = await signPdf(data, item, fields, body.values, {
    name: who.hire.name,
    email: who.email,
    position: who.hire.position,
    project: who.hire.project,
    signedAt,
    ip,
    userAgent,
    title: item.title,
    statement: item.statement,
    docSha256: doc.sha256,
    docVersion: `${doc.filename}, added ${doc.created_at.toISOString().slice(0, 10)}`,
    drawn: png(body.drawn),
    deck: deck ? { title: item.title, pages: deck.pages ?? 0, sha256: deck.sha256 } : null,
  })

  return file(item, who, pdf, signedAt, doc.sha256, ip)
}

async function signTextItem(body: Extract<z.infer<typeof schema>, { action: 'signText' }>, who: Who, ip: string | null, userAgent: string | null) {
  const item = getItem(body.key)
  if (item?.type !== 'text') return fail('Unknown item.')
  const hash = textHash(item)
  if (hash !== body.hash) return fail('This page was updated. Reload it and read the new version.', 409)
  if (norm(body.signature) !== norm(who.hire.name)) return fail(`Type your name exactly as shown: ${who.hire.name}`)
  let quiz = null
  if (item.quiz) {
    const correct = item.quiz.filter((x, i) => body.answers[i] === x.answer).length
    const need = item.passMin ?? item.quiz.length
    if (correct < need) return fail(`You got ${correct} of ${item.quiz.length} right, and you need ${need}. Review the lessons and try again.`)
    quiz = { correct, total: item.quiz.length }
  }
  const signedAt = new Date()
  const pdf = await signText(item, {
    name: who.hire.name,
    email: who.email,
    position: who.hire.position,
    project: who.hire.project,
    signedAt,
    ip,
    userAgent,
    title: item.title,
    statement: item.statement,
    docSha256: hash,
    docVersion: item.version,
    quiz,
    drawn: png(body.drawn),
  })
  return file(item, who, pdf, signedAt, hash, ip, quiz)
}

/** Files one signed copy and marks the item submitted. */
async function file(
  item: SignItem | TextItem,
  who: Who,
  pdf: Uint8Array,
  signedAt: Date,
  hash: string,
  ip: string | null,
  quiz: { correct: number; total: number } | null = null,
) {
  // Take the item before saving, so a double tap cannot file two signed copies.
  const taken = await q(
    `INSERT INTO onboarding_items (user_id, item_key, status, completed_at, quiz_correct, quiz_total) VALUES ($1,$2,'submitted',$3,$4,$5)
     ON CONFLICT (user_id, item_key) DO UPDATE SET status = 'submitted', completed_at = $3, note = NULL, quiz_correct = $4, quiz_total = $5
     WHERE onboarding_items.status NOT IN ('submitted','approved') RETURNING item_key`,
    [who.userId, item.key, signedAt, quiz?.correct ?? null, quiz?.total ?? null],
  )
  if (!taken.length) return fail('You have already signed this.')
  try {
    const old = (await hireFiles(who.userId)).filter((f) => f.item_key === item.key)
    await saveFile({
      scope: 'hire',
      userId: who.userId,
      itemKey: item.key,
      filename: `${slug(who.hire.name)}_${slug(item.title)}_signed.pdf`,
      mime: 'application/pdf',
      data: pdf,
      by: who.userId,
    })
    for (const f of old) await q('DELETE FROM onboarding_files WHERE id = $1', [f.id])
  } catch (e) {
    await q(`UPDATE onboarding_items SET status = 'started', completed_at = NULL WHERE user_id = $1 AND item_key = $2`, [who.userId, item.key])
    throw e
  }
  await audit(who.email, 'item.sign', who.userId, `${item.title} (${hash.slice(0, 12)})`, ip)
  await notifyIfComplete(who.userId)
  return Response.json({ ok: true })
}
