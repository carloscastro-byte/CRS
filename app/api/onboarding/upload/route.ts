import { clientIp, fail, getHireAccess, sameOrigin } from '@/lib/onboarding/access'
import { AUTHORIZATION_KEY, getItem } from '@/lib/onboarding/catalog'
import { MAX_UPLOAD, slug, sniff } from '@/lib/onboarding/files'
import { audit, hireFiles, listItems, q, saveFile } from '@/lib/onboarding/store'

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('Request blocked.', 403)
  const access = await getHireAccess()
  if (access.status !== 'ok') return fail('Sign in to upload.', 401)
  if (!access.hire.consent_at) return fail('Accept electronic records first.')
  const item = getItem(new URL(req.url).searchParams.get('key') ?? '')
  if (item?.type !== 'upload') return fail('Unknown item.')
  if (Number(req.headers.get('content-length') ?? 0) > MAX_UPLOAD) return fail('That file is over 4 MB. Try a photo or a smaller PDF.', 413)

  const data = new Uint8Array(await req.arrayBuffer())
  if (data.length > MAX_UPLOAD) return fail('That file is over 4 MB. Try a photo or a smaller PDF.', 413)
  const kind = sniff(data)
  if (!kind) return fail('Upload a PDF, JPG, or PNG file.')

  const rows = await listItems(access.userId)
  if (!rows.some((r) => r.item_key === AUTHORIZATION_KEY && ['submitted', 'approved'].includes(r.status)))
    return fail('Sign the document authorization before you upload anything.', 403)
  const row = rows.find((r) => r.item_key === item.key)
  if (row?.status === 'approved') return fail('CRS has already approved this item.')
  const existing = (await hireFiles(access.userId)).filter((f) => f.item_key === item.key)
  if (existing.length >= item.maxFiles) return fail(`You can upload up to ${item.maxFiles} files here. Remove one first.`)

  const filename = `${slug(access.hire.name)}_${slug(item.title)}_${Date.now().toString(36)}.${kind.ext}`
  await saveFile({ scope: 'hire', userId: access.userId, itemKey: item.key, filename, mime: kind.mime, data, by: access.userId })
  await q(
    `INSERT INTO onboarding_items (user_id, item_key, status) VALUES ($1,$2,'started')
     ON CONFLICT (user_id, item_key) DO UPDATE SET status = 'started', completed_at = NULL`,
    [access.userId, item.key],
  )
  await audit(access.email, 'file.upload', access.userId, filename, clientIp(req.headers))
  return Response.json({ ok: true })
}
