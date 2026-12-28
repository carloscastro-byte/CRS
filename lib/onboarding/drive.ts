import { getItem, SECTIONS } from './catalog'
import { getSetting, hireFiles, q, readFile, type Hire } from './store'

// drive.file only lets the portal touch files and folders it created itself.
export const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file'
const ROOT_NAME = 'CRS Onboarding Portal - Employee Files'

export const driveConfigured = () => !!process.env.GOOGLE_CLIENT_ID && !!process.env.GOOGLE_CLIENT_SECRET

export async function googleToken(params: Record<string, string>) {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({ client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!, ...params }),
  })
  if (!res.ok) throw new Error(`Google sign-in failed (${res.status})`)
  return (await res.json()) as { access_token: string; refresh_token?: string }
}

async function api<T>(token: string, url: string, init: RequestInit = {}) {
  const res = await fetch(url, { ...init, headers: { ...init.headers, Authorization: `Bearer ${token}` } })
  if (!res.ok) throw new Error(`Google Drive refused the request (${res.status})`)
  return (await res.json()) as T
}

async function folder(token: string, name: string, parent?: string) {
  const esc = name.replace(/\\/g, '\\\\').replace(/'/g, "\\'")
  const query = `name = '${esc}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false${parent ? ` and '${parent}' in parents` : ''}`
  const found = await api<{ files: { id: string }[] }>(token, `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id)`)
  if (found.files[0]) return found.files[0].id
  const made = await api<{ id: string }>(token, 'https://www.googleapis.com/drive/v3/files?fields=id', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, mimeType: 'application/vnd.google-apps.folder', ...(parent ? { parents: [parent] } : {}) }),
  })
  return made.id
}

export async function transferHire(hire: Hire) {
  const refresh = await getSetting('google_refresh_token')
  if (!refresh) throw new Error('Connect Google Drive first.')
  const { access_token: token } = await googleToken({ grant_type: 'refresh_token', refresh_token: refresh })
  const root = await folder(token, ROOT_NAME)
  const home = await folder(token, `${hire.name} (${hire.email})`, root)
  const existing = new Set(
    (
      await api<{ files: { appProperties?: { crsFileId?: string } }[] }>(
        token,
        `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(`appProperties has { key='crsHire' and value='${hire.user_id}' } and trashed = false`)}&fields=files(appProperties)&pageSize=1000`,
      )
    ).files.map((f) => f.appProperties?.crsFileId),
  )
  const sub = new Map<string, string>()
  let sent = 0
  for (const f of await hireFiles(hire.user_id)) {
    if (existing.has(f.id)) continue
    const section = SECTIONS[getItem(f.item_key)?.section ?? 'forms']
    if (!sub.has(section)) sub.set(section, await folder(token, section, home))
    const data = await readFile(f.id)
    if (!data) continue
    const form = new FormData()
    const meta = { name: f.filename, parents: [sub.get(section)], appProperties: { crsHire: hire.user_id, crsFileId: f.id } }
    form.append('metadata', new Blob([JSON.stringify(meta)], { type: 'application/json' }))
    form.append('file', new Blob([new Uint8Array(data)], { type: f.mime }))
    await api(token, 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', { method: 'POST', body: form })
    sent++
  }
  await q('UPDATE onboarding_hires SET drive_folder = $2, transferred_at = now() WHERE user_id = $1', [hire.user_id, home])
  return { sent, already: existing.size }
}
