import { getSession } from '@/lib/auth'
import { getUserRole } from '@/lib/admin'
import { encryptionReady } from './crypto'
import { getHire, q, type Hire } from './store'

// Staff see IDs and bank details, so a week-old session is not enough.
const STAFF_SESSION_MS = 12 * 60 * 60 * 1000

export type Staff = { userId: string; email: string; role: 'admin' | 'hr' }
export type StaffAccess =
  | { status: 'signed-out' | 'not-configured' }
  | { status: 'denied' | 'stale'; email: string }
  | ({ status: 'ok' } & Staff)

export async function getStaffAccess(): Promise<StaffAccess> {
  if (!encryptionReady()) return { status: 'not-configured' }
  const s = await getSession()
  if (!s?.user) return { status: 'signed-out' }
  const role = await getUserRole(s.user.id)
  if (role !== 'admin' && role !== 'hr') return { status: 'denied', email: s.user.email }
  // Accounts were once made admin from an unverified email address, so the role alone is not proof.
  // Admins confirm a code sent to their inbox; HR staff accept an invitation.
  const proof = await q('SELECT 1 FROM onboarding_audit WHERE subject = $1 AND action = $2 LIMIT 1', [
    s.user.id,
    role === 'admin' ? 'owner.claim' : 'invite.accept.hr',
  ])
  if (!proof.length) return { status: 'denied', email: s.user.email }
  if (Date.now() - new Date(s.session.createdAt).getTime() > STAFF_SESSION_MS) return { status: 'stale', email: s.user.email }
  return { status: 'ok', userId: s.user.id, email: s.user.email, role }
}

export type HireAccess =
  | { status: 'signed-out' | 'not-configured' }
  | { status: 'not-invited'; email: string; userId: string }
  | { status: 'ok'; userId: string; email: string; hire: Hire }

export async function getHireAccess(): Promise<HireAccess> {
  if (!encryptionReady()) return { status: 'not-configured' }
  const s = await getSession()
  if (!s?.user) return { status: 'signed-out' }
  const hire = await getHire(s.user.id)
  if (!hire) return { status: 'not-invited', email: s.user.email, userId: s.user.id }
  return { status: 'ok', userId: s.user.id, email: s.user.email, hire }
}

export const clientIp = (h: Headers) => (h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0] ?? '').trim().slice(0, 60) || null

/** Rejects cross-site form posts. */
export function sameOrigin(req: Request) {
  const origin = req.headers.get('origin')
  if (!origin) return false
  try {
    return new URL(origin).host === (req.headers.get('x-forwarded-host') ?? req.headers.get('host'))
  } catch {
    return false
  }
}

export const fail = (message: string, status = 400) => Response.json({ ok: false, message }, { status })

/** Vercel caps buffered responses at 4.5 MB; streamed ones are not capped. */
export function fileResponse(data: Uint8Array, mime: string, filename: string, download: boolean) {
  let at = 0
  const body = new ReadableStream<Uint8Array>({
    pull(c) {
      if (at >= data.length) return c.close()
      c.enqueue(data.slice(at, (at += 256 * 1024)))
    },
  })
  const ascii = filename.replace(/[^\w. -]/g, '_')
  return new Response(body, {
    headers: {
      'Content-Type': mime,
      'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename="${ascii}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
