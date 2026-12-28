export type Reply = { ok: boolean; message?: string; path?: string; next?: string }

async function read(res: Response): Promise<Reply> {
  try {
    return (await res.json()) as Reply
  } catch {
    return { ok: false, message: 'Something went wrong. Please try again.' }
  }
}
const offline: Reply = { ok: false, message: 'No connection. Check your signal and try again.' }

export const post = (path: 'hire' | 'staff', body: unknown) =>
  fetch(`/api/onboarding/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(read, () => offline)

export const send = (url: string, file: Blob) => fetch(url, { method: 'POST', body: file }).then(read, () => offline)
