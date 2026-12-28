import 'server-only'
import { getSession } from '@/lib/auth'
import { getUserRole } from '@/lib/admin'

export const REVIEWER_ROLES = ['admin', 'hr'] as const

export function isReviewerRole(role: string) {
  return (REVIEWER_ROLES as readonly string[]).includes(role)
}

export type ReviewerAccess =
  | { status: 'signed-out' }
  | { status: 'denied'; email: string }
  | { status: 'ok'; userId: string; email: string; role: 'admin' | 'hr' }

export async function getReviewerAccess(): Promise<ReviewerAccess> {
  const session = await getSession()
  if (!session?.user) return { status: 'signed-out' }
  const { id, email } = session.user
  const role = await getUserRole(id)
  if (role !== 'admin' && role !== 'hr') return { status: 'denied', email }
  return { status: 'ok', userId: id, email, role }
}
