import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { AuthForm } from '@/components/auth-form'

export const metadata = { title: 'Sign in' }

export default async function SignInPage() {
  const session = await getSession()
  if (session?.user) redirect('/training')
  return <AuthForm mode="sign-in" />
}
