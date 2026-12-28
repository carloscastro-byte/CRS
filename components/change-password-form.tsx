'use client'

import { useState } from 'react'
import { authClient } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function ChangePasswordForm() {
  const [status, setStatus] = useState<{ type: 'error' | 'success'; message: string } | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const currentPassword = String(data.get('currentPassword'))
    const newPassword = String(data.get('newPassword'))
    const confirmPassword = String(data.get('confirmPassword'))

    if (newPassword !== confirmPassword) {
      setStatus({ type: 'error', message: 'The new passwords do not match.' })
      return
    }

    setStatus(null)
    setLoading(true)
    const { error } = await authClient.changePassword({
      currentPassword,
      newPassword,
      revokeOtherSessions: true,
    })
    setLoading(false)

    if (error) {
      setStatus({ type: 'error', message: 'We could not change your password. Check your current password and try again.' })
      return
    }
    form.reset()
    setStatus({ type: 'success', message: 'Your password has been changed. Other devices have been signed out.' })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="currentPassword">Current password</Label>
        <Input id="currentPassword" name="currentPassword" type="password" required autoComplete="current-password" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="newPassword">New password</Label>
        <Input id="newPassword" name="newPassword" type="password" required minLength={8} autoComplete="new-password" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="confirmPassword">Confirm new password</Label>
        <Input id="confirmPassword" name="confirmPassword" type="password" required minLength={8} autoComplete="new-password" />
      </div>
      {status && (
        <p
          className={`text-sm ${status.type === 'error' ? 'text-accent' : 'text-foreground'}`}
          role={status.type === 'error' ? 'alert' : 'status'}>
          {status.message}
        </p>
      )}
      <Button type="submit" disabled={loading} className="w-full h-11">
        {loading ? 'Please wait...' : 'Change password'}
      </Button>
    </form>
  )
}
