'use client'

import { useActionState } from 'react'
import { reviewOnboarding } from '@/app/actions/onboarding'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

export function ReviewForm({ userId, note }: { userId: string; note: string | null }) {
  const [state, action, pending] = useActionState(reviewOnboarding, null)
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="userId" value={userId} />
      <div className="flex flex-col gap-2">
        <Label htmlFor={`note-${userId}`}>Note to new hire (required to request changes)</Label>
        <Textarea id={`note-${userId}`} name="note" defaultValue={note ?? ''} maxLength={1000} rows={2} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" name="decision" value="approved" disabled={pending}>
          Approve
        </Button>
        <Button type="submit" name="decision" value="needs_changes" variant="outline" disabled={pending}>
          Request changes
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
