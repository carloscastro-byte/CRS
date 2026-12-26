import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { safeRedirect } from '@/lib/safe-redirect'
import { AuthForm } from '@/components/auth-form'

export const metadata = { title: 'Sign in' }

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const next = safeRedirect((await searchParams).next)
  const session = await getSession()
  if (session?.user) redirect(next)
  return <AuthForm mode="sign-in" redirectTo={next} />
}
