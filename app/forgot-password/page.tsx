import { ForgotPassword } from '@/components/password-reset'
import { safeRedirect } from '@/lib/safe-redirect'

export const metadata = { title: 'Forgot password', robots: { index: false, follow: false } }

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  return <ForgotPassword next={safeRedirect((await searchParams).next)} />
}
