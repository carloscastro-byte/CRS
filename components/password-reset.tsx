'use client'

import { useState, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { authClient } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const withNext = (path: string, next: string) => (next === '/training' ? path : `${path}?next=${encodeURIComponent(next)}`)

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="min-h-svh bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm flex flex-col gap-6 border border-border bg-card p-6">
        <div className="flex items-center gap-3">
          <Image src="/crs-seal-logo.png" alt="" width={44} height={44} className="h-11 w-11 object-contain" />
          <h1 className="text-xl font-semibold text-foreground">{title}</h1>
        </div>
        {children}
      </div>
    </main>
  )
}

const Problem = ({ text }: { text: string | null }) =>
  text && (
    <p className="border-l-2 border-accent pl-3 text-sm text-foreground" role="alert">
      {text}
    </p>
  )

export function ForgotPassword({ next }: { next: string }) {
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  if (sentTo)
    return (
      <Card title="Check your email">
        <p className="text-sm leading-relaxed text-foreground" role="status">
          If <span className="break-all font-medium">{sentTo}</span> has a CRS account, a link to choose a new password is on its way. It works for one hour. Check your spam
          folder too.
        </p>
        <Button type="button" variant="outline" className="h-11" onClick={() => setSentTo(null)}>
          Use a different email
        </Button>
        <Link href={withNext('/sign-in', next)} className="text-center text-sm text-foreground underline underline-offset-4">
          Back to sign in
        </Link>
      </Card>
    )

  return (
    <Card title="Forgot your password?">
      <form
        className="flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault()
          const email = String(new FormData(e.currentTarget).get('email'))
          setError(null)
          setLoading(true)
          const { error } = await authClient.requestPasswordReset({ email, redirectTo: withNext('/reset-password', next) })
          setLoading(false)
          if (error) setError(error.status === 429 ? 'Too many tries. Wait a minute and try again.' : 'We could not send the link right now. Please try again.')
          else setSentTo(email)
        }}
      >
        <p className="text-sm text-muted-foreground">Enter your email and we will send you a link to choose a new one.</p>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <Problem text={error} />
        <Button type="submit" disabled={loading} className="w-full h-11">
          {loading ? 'Please wait...' : 'Email me a link'}
        </Button>
      </form>
      <Link href={withNext('/sign-in', next)} className="text-center text-sm text-foreground underline underline-offset-4">
        Back to sign in
      </Link>
    </Card>
  )
}

export function ResetPassword({ token, next }: { token: string | null; next: string }) {
  const [expired, setExpired] = useState(!token)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  if (done)
    return (
      <Card title="Password changed">
        <p className="text-sm text-foreground" role="status">
          Every device was signed out. Sign in with your new password.
        </p>
        <Button asChild className="h-11">
          <Link href={withNext('/sign-in', next)}>Sign in</Link>
        </Button>
      </Card>
    )
  if (expired || !token)
    return (
      <Card title="This link has expired">
        <p className="text-sm text-foreground">Reset links work once, for one hour.</p>
        <Button asChild className="h-11">
          <Link href={withNext('/forgot-password', next)}>Get a new link</Link>
        </Button>
      </Card>
    )

  return (
    <Card title="Choose a new password">
      <form
        className="flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault()
          const d = new FormData(e.currentTarget)
          const newPassword = String(d.get('newPassword'))
          if (newPassword !== String(d.get('confirmPassword'))) return setError('The passwords do not match.')
          setError(null)
          setLoading(true)
          const { error } = await authClient.resetPassword({ newPassword, token })
          setLoading(false)
          if (!error) setDone(true)
          else if (error.code === 'INVALID_TOKEN') setExpired(true)
          else setError(error.code === 'PASSWORD_TOO_LONG' ? 'Password is too long.' : 'We could not change your password right now. Please try again.')
        }}
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="newPassword">New password (at least 8 characters)</Label>
          <Input id="newPassword" name="newPassword" type="password" required minLength={8} autoComplete="new-password" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="confirmPassword">Type it again</Label>
          <Input id="confirmPassword" name="confirmPassword" type="password" required minLength={8} autoComplete="new-password" />
        </div>
        <Problem text={error} />
        <Button type="submit" disabled={loading} className="w-full h-11">
          {loading ? 'Please wait...' : 'Save new password'}
        </Button>
      </form>
    </Card>
  )
}
