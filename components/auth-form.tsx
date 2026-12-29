'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

function authErrorMessage(code: string | undefined, isSignUp: boolean) {
  switch (code) {
    case 'USER_ALREADY_EXISTS':
    case 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL':
      return 'An account with that email already exists. Sign in instead.'
    case 'INVALID_EMAIL_OR_PASSWORD':
      return 'Email or password is incorrect.'
    case 'INVALID_EMAIL':
      return 'Enter a valid email address.'
    case 'PASSWORD_TOO_SHORT':
      return 'Password must be at least 8 characters.'
    case 'PASSWORD_TOO_LONG':
      return 'Password is too long.'
    default:
      return isSignUp
        ? 'We could not create your account right now. Please try again later.'
        : 'We could not sign you in right now. Please try again later.'
  }
}

export function AuthForm({ mode, redirectTo = '/training' }: { mode: 'sign-in' | 'sign-up'; redirectTo?: string }) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const isSignUp = mode === 'sign-up'

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const email = String(data.get('email'))
    const password = String(data.get('password'))
    setError(null)
    setLoading(true)

    const { error } = isSignUp
      ? await authClient.signUp.email({ email, password, name: String(data.get('name')) })
      : await authClient.signIn.email({ email, password })

    setLoading(false)
    if (error) {
      setError(authErrorMessage(error.code, isSignUp))
      return
    }
    router.push(redirectTo)
    router.refresh()
  }

  return (
    <main className="min-h-svh bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm flex flex-col gap-6 border border-border bg-card p-6">
        <div className="flex items-center gap-3">
          <Image src="/crs-seal-logo.png" alt="" width={44} height={44} className="h-11 w-11 object-contain" />
          <div className="flex flex-col">
            <span className="text-xs tracking-[0.3em] text-gold">CRS TRAINING RECORDS</span>
            <h1 className="text-xl font-semibold text-foreground">
              {isSignUp ? 'Create your account' : 'Sign in'}
            </h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {isSignUp && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" name="name" required autoComplete="name" />
            </div>
          )}
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required autoComplete="email" />
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="password">Password</Label>
              {!isSignUp && (
                <Link
                  href={`/forgot-password${redirectTo !== '/training' ? `?next=${encodeURIComponent(redirectTo)}` : ''}`}
                  className="text-sm text-foreground underline underline-offset-4">
                  Forgot password?
                </Link>
              )}
            </div>
            <Input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
            />
          </div>
          {error && (
            <p className="text-sm text-accent" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" disabled={loading} className="w-full h-11">
            {loading ? 'Please wait...' : isSignUp ? 'Create account' : 'Sign in'}
          </Button>
        </form>

        <p className="text-sm text-muted-foreground text-center">
          {isSignUp ? 'Already have an account? ' : 'Need an account? '}
          <Link
            href={`${isSignUp ? '/sign-in' : '/sign-up'}${redirectTo !== '/training' ? `?next=${encodeURIComponent(redirectTo)}` : ''}`}
            className="text-foreground font-medium underline underline-offset-4">
            {isSignUp ? 'Sign in' : 'Create one'}
          </Link>
        </p>
        <Link href="/training#verify" className="text-xs text-center text-muted-foreground underline underline-offset-4">
          Just verifying a QR code? No account needed.
        </Link>
      </div>
    </main>
  )
}
