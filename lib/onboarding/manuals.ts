import { ITEMS } from './catalog'
import { getSetting, setSetting } from './store'

export const TRAININGS = ITEMS.filter((i) => i.section === 'training')
export const isTraining = (key: string) => TRAININGS.some((i) => i.key === key)

const ID = /^[A-Za-z0-9_-]{20,100}$/

/** Pulls the file ID out of any Google Drive or Docs share link. Only Google hosts are accepted. */
export function driveFileId(link: string) {
  let url: URL
  try {
    url = new URL(link.trim())
  } catch {
    return null
  }
  if (url.protocol !== 'https:' || !['drive.google.com', 'docs.google.com'].includes(url.hostname)) return null
  const id = url.pathname.match(/\/d\/([^/]+)/)?.[1] ?? url.searchParams.get('id')
  return id && ID.test(id) ? id : null
}

export const previewUrl = (id: string) => `https://drive.google.com/file/d/${id}/preview`

export async function getManual(key: string) {
  const id = await getSetting(`manual:${key}`).catch(() => null)
  return id && ID.test(id) ? id : null
}

export async function listManuals() {
  const ids = await Promise.all(TRAININGS.map((t) => getManual(t.key)))
  return TRAININGS.map((t, i) => ({ key: t.key, title: t.title, summary: t.summary, id: ids[i] }))
}

export const setManual = (key: string, id: string | null) => setSetting(`manual:${key}`, id)
