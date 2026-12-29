import { clientIp, fail, getStaffAccess, sameOrigin } from '@/lib/onboarding/access'
import { LIBRARY, PERSONAL_KEYS } from '@/lib/onboarding/catalog'
import { MAX_UPLOAD, slug, sniff } from '@/lib/onboarding/files'
import { pdfInfo } from '@/lib/onboarding/pdf'
import { audit, getHire, saveFile } from '@/lib/onboarding/store'

/** Adds or replaces a document. Earlier versions are kept, so past signatures stay traceable. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('Request blocked.', 403)
  const staff = await getStaffAccess()
  if (staff.status !== 'ok') return fail('Sign in with an HR or admin account.', 401)
  const url = new URL(req.url)
  const key = url.searchParams.get('key') ?? ''
  const userId = url.searchParams.get('userId')
  if (userId) {
    if (!PERSONAL_KEYS.includes(key) || !(await getHire(userId))) return fail('Unknown document.')
  } else {
    if (staff.role !== 'admin') return fail('Only an admin can change the document library.', 403)
    if (!LIBRARY.some((d) => d.key === key)) return fail('Unknown document.')
  }
  const source = !userId && url.searchParams.has('official') ? LIBRARY.find((d) => d.key === key)?.source : undefined
  if (!userId && url.searchParams.has('official') && !source) return fail('This document has no official source.')
  let data: Uint8Array
  if (source) {
    const res = await fetch(source, { cache: 'no-store', redirect: 'follow', signal: AbortSignal.timeout(20_000) }).catch(() => null)
    if (!res?.ok) return fail('The official form could not be downloaded right now. Try again in a minute.', 502)
    data = new Uint8Array(await res.arrayBuffer())
    url.searchParams.set('name', `${key}-${new Date().toISOString().slice(0, 10)}`)
  } else data = new Uint8Array(await req.arrayBuffer())
  if (data.length > MAX_UPLOAD) return fail('That PDF is over 4 MB.', 413)
  if (sniff(data)?.mime !== 'application/pdf') return fail('Upload a PDF.')
  let pages: number
  try {
    pages = (await pdfInfo(data)).pages
  } catch {
    return fail('That PDF could not be read.')
  }
  const name = slug((url.searchParams.get('name') ?? key).replace(/\.pdf$/i, '')) || key
  await saveFile({ scope: userId ? 'personal' : 'library', userId, itemKey: key, filename: `${name}.pdf`, mime: 'application/pdf', data, pages, by: staff.userId })
  await audit(staff.email, userId ? 'document.assign' : 'library.update', userId, name, clientIp(req.headers))
  return Response.json({ ok: true })
}
