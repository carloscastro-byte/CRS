'use client'

import { useActionState } from 'react'
import { saveProfile } from '@/app/actions/onboarding'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type Profile = {
  legalName: string
  phone: string | null
  position: string | null
  startDate: string | null
  perDiem: boolean
} | null

export function ProfileForm({ profile, defaultName, locked }: { profile: Profile; defaultName: string; locked: boolean }) {
  const [state, action, pending] = useActionState(saveProfile, null)

  return (
    <form action={action} className="flex flex-col gap-5 border border-border bg-card p-5">
      <fieldset disabled={locked} className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2 sm:col-span-2">
          <Label htmlFor="legalName">Full legal name (as shown on your ID)</Label>
          <Input
            id="legalName"
            name="legalName"
            required
            defaultValue={profile?.legalName ?? defaultName}
            autoComplete="name"
            className="h-11"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" type="tel" defaultValue={profile?.phone ?? ''} autoComplete="tel" className="h-11" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="position">Position</Label>
          <Input id="position" name="position" defaultValue={profile?.position ?? ''} placeholder="Security Officer" className="h-11" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="startDate">Start date</Label>
          <Input id="startDate" name="startDate" type="date" defaultValue={profile?.startDate ?? ''} className="h-11" />
        </div>
        <label className="flex items-start gap-3 self-end border border-border bg-secondary p-3 text-sm text-foreground">
          <input
            type="checkbox"
            name="perDiem"
            defaultChecked={profile?.perDiem ?? false}
            className="mt-0.5 h-4 w-4 accent-[var(--gold)]"
          />
          <span className="leading-relaxed">
            I am applying for <strong>per diem</strong>
            <span className="block text-xs text-muted-foreground">Requires a lease or utility bill.</span>
          </span>
        </label>
      </fieldset>
      {!locked && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button type="submit" disabled={pending} className="h-11">
            {pending ? 'Saving...' : profile ? 'Update profile' : 'Save profile'}
          </Button>
          {state && (
            <p role="status" className={`text-sm ${state.ok ? 'text-success' : 'text-accent'}`}>
              {state.message}
            </p>
          )}
        </div>
      )}
    </form>
  )
}
