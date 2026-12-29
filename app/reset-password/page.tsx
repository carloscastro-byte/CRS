import { ResetPasswordForm } from '@/components/password-reset-forms'

export const metadata = { title: 'Reset password' }

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[]; error?: string | string[] }>
}) {
  const { token, error } = await searchParams
  return <ResetPasswordForm token={typeof token === 'string' ? token : null} invalid={Boolean(error)} />
}
