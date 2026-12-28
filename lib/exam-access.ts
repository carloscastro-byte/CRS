import { getSession } from '@/lib/auth'
import { getUserRole } from '@/lib/admin'

export const EMPLOYEE_DOMAIN = 'controlledriskservices.com'

export function isEmployeeEmail(email: string | null | undefined) {
  return !!email && email.trim().toLowerCase().endsWith(`@${EMPLOYEE_DOMAIN}`)
}

export type ExamAccess =
  | { status: 'signed-out' }
  | { status: 'denied'; email: string }
  | { status: 'ok'; userId: string; name: string; email: string }

export async function getExamAccess(): Promise<ExamAccess> {
  const session = await getSession()
  if (!session?.user) return { status: 'signed-out' }
  const { id, name, email } = session.user
  if (!isEmployeeEmail(email) && (await getUserRole(id)) !== 'admin') return { status: 'denied', email }
  return { status: 'ok', userId: id, name, email }
}
