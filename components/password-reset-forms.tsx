'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="min-h-svh bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm flex flex-col gap-6 border border-border bg-card p-6">
        <div className="flex items-center gap-3">
          <Image src="/crs-seal-logo.png" alt="" width={44} height={44} className="h-11 w-11 object-contain" />
          <div className="flex flex-col">
            <span className="text-xs tracking-[0.3em] text-gold">CRS ACCOUNT</span>
            <h1 className="text-xl font-semibold text-foreground">{title}</h1>
          </div>
        </div>
        {children}
        <Link href="/sign-in" className="text-sm text-center text-muted-foreground underline underline-offset-4">
          Back to sign in
        </Link>
      </div>
    </main>
  )
}

export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const email = String(new FormData(e.currentTarget).get('email'))
    setError(null)
    setLoading(true)
    const { error } = await authClient.requestPasswordReset({ email, redirectTo: '/reset-password' })
    setLoading(false)
    if (error && error.status !== 400) {
      setError('We could not send the reset email right now. Please try again later.')
      return
    }
    setSent(true)
  }

  return (
    <AuthCard title="Forgot password">
      {sent ? (
        <p className="text-sm leading-relaxed text-muted-foreground" role="status">
          If an account exists for that email, a reset link is on its way. Check your inbox and spam folder. The link
          expires in 1 hour.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Enter the email you use for your CRS account and we&apos;ll send you a link to choose a new password.
          </p>
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </div>
          {error && (
            <p className="text-sm text-accent" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" disabled={loading} className="w-full h-11">
            {loading ? 'Please wait...' : 'Send reset link'}
          </Button>
        </form>
      )}
    </AuthCard>
  )
}

export function ResetPasswordForm({ token, invalid }: { token: string | null; invalid: boolean }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  if (invalid || !token) {
    return (
      <AuthCard title="Link expired">
        <p className="text-sm leading-relaxed text-muted-foreground">
          This reset link is invalid or has expired. Request a new one to continue.
        </p>
        <Button asChild className="w-full h-11">
          <Link href="/forgot-password">Request a new link</Link>
        </Button>
      </AuthCard>
    )
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const newPassword = String(data.get('password'))
    if (newPassword !== String(data.get('confirm'))) {
      setError('Passwords do not match.')
      return
    }
    setError(null)
    setLoading(true)
    const { error } = await authClient.resetPassword({ newPassword, token })
    setLoading(false)
    if (error) {
      setError(
        error.code === 'PASSWORD_TOO_SHORT'
          ? 'Password must be at least 8 characters.'
          : 'This reset link is invalid or has expired. Request a new one.',
      )
      return
    }
    setDone(true)
    setTimeout(() => router.push('/sign-in'), 1500)
  }

  return (
    <AuthCard title="Choose a new password">
      {done ? (
        <p className="text-sm text-muted-foreground" role="status">
          Your password has been updated. Taking you to sign in...
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="password">New password</Label>
            <Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="confirm">Confirm new password</Label>
            <Input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" />
          </div>
          {error && (
            <p className="text-sm text-accent" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" disabled={loading} className="w-full h-11">
            {loading ? 'Please wait...' : 'Update password'}
          </Button>
        </form>
      )}
    </AuthCard>
  )
}
