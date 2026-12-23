'use client'

import { useActionState } from 'react'
import { recordCheckIn } from '@/app/actions/training'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function CheckInForm({ code }: { code: string }) {
  const [state, action, pending] = useActionState(recordCheckIn, null)
  return (
    <form action={action} className="flex flex-col gap-3 border border-border bg-card p-4">
      <input type="hidden" name="code" value={code} />
      <Label htmlFor="site">Log a field check-in</Label>
      <Input id="site" name="site" placeholder="Site or job number" className="h-11" />
      <Button type="submit" disabled={pending} className="h-11">
        {pending ? 'Logging...' : 'Log check-in'}
      </Button>
      {state && (
        <p role="status" className={state.ok ? 'text-sm text-primary' : 'text-sm text-accent'}>
          {state.message}
        </p>
      )}
    </form>
  )
}
