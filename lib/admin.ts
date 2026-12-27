import { eq } from 'drizzle-orm'
import { getSession } from '@/lib/auth'
import { db } from '@/lib/db'
import { user } from '@/lib/db/schema'

export async function getUserRole(userId: string) {
  const [row] = await db.select({ role: user.role }).from(user).where(eq(user.id, userId)).limit(1)
  return row?.role ?? 'user'
}

export type AdminAccess =
  | { status: 'signed-out' }
  | { status: 'denied'; email: string }
  | { status: 'ok'; userId: string; email: string }

export async function getAdminAccess(): Promise<AdminAccess> {
  const session = await getSession()
  if (!session?.user) return { status: 'signed-out' }
  const { id, email } = session.user
  if ((await getUserRole(id)) !== 'admin') return { status: 'denied', email }
  return { status: 'ok', userId: id, email }
}
