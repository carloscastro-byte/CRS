import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { ChangePasswordForm } from '@/components/change-password-form'

export const metadata = { title: 'Account' }

export default async function AccountPage() {
  const session = await getSession()
  if (!session?.user) redirect('/sign-in?next=/account')

  return (
    <main className="min-h-svh bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm flex flex-col gap-6 border border-border bg-card p-6">
        <div className="flex flex-col gap-1">
          <span className="text-xs tracking-[0.3em] text-gold">CRS ACCOUNT</span>
          <h1 className="text-xl font-semibold text-foreground">Change password</h1>
          <p className="text-sm text-muted-foreground break-all">{session.user.email}</p>
        </div>
        <ChangePasswordForm />
        <Link href="/onboarding" className="text-sm text-center text-foreground underline underline-offset-4">
          New hire onboarding
        </Link>
        <Link href="/training" className="text-sm text-center text-muted-foreground underline underline-offset-4">
          Back to Training
        </Link>
      </div>
    </main>
  )
}
