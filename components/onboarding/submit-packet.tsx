'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { submitOnboarding } from '@/app/actions/onboarding'
import { Button } from '@/components/ui/button'

export function SubmitPacket({ ready }: { ready: boolean }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <Button
        type="button"
        className="h-12"
        disabled={!ready || pending}
        onClick={() =>
          start(async () => {
            const res = await submitOnboarding()
            if (res) setMsg({ ok: res.ok, text: res.message })
            if (res?.ok) router.refresh()
          })
        }
      >
        {pending ? 'Submitting...' : 'Submit packet for review'}
      </Button>
      {msg && (
        <p role="status" className={`text-sm ${msg.ok ? 'text-success' : 'text-accent'}`}>
          {msg.text}
        </p>
      )}
    </div>
  )
}
