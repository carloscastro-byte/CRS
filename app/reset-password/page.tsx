import { ResetPassword } from '@/components/password-reset'
import { safeRedirect } from '@/lib/safe-redirect'

export const metadata = { title: 'Choose a new password', referrer: 'no-referrer' as const, robots: { index: false, follow: false } }

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string | string[]; next?: string | string[] }> }) {
  const { token, next } = await searchParams
  return <ResetPassword token={typeof token === 'string' ? token : null} next={safeRedirect(next)} />
}
