'use client'

import { useActionState } from 'react'
import { setHrAccess } from '@/app/actions/onboarding'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function HrAccessForm() {
  const [state, action, pending] = useActionState(setHrAccess, null)
  return (
    <form action={action} className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <Label htmlFor="hr-email">Employee email</Label>
        <Input id="hr-email" name="email" type="email" required autoComplete="off" className="h-11" />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" name="grant" value="true" disabled={pending}>
          Grant HR access
        </Button>
        <Button type="submit" name="grant" value="false" variant="outline" disabled={pending}>
          Remove HR access
        </Button>
      </div>
      {state && (
        <p role="status" className={state.ok ? 'text-sm text-foreground' : 'text-sm text-destructive'}>
          {state.message}
        </p>
      )}
    </form>
  )
}
