import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { safeRedirect } from '@/lib/safe-redirect'
import { AuthForm } from '@/components/auth-form'

export const metadata = { title: 'Create account' }

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const next = safeRedirect((await searchParams).next)
  const session = await getSession()
  if (session?.user) redirect(next)
  return <AuthForm mode="sign-up" redirectTo={next} />
}
