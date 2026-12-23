'use client'

import { useActionState, useEffect, useRef } from 'react'
import { createCertification, createTrainee, type FormState } from '@/app/actions/training'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

function Field({ id, label, ...props }: { id: string; label: string } & React.ComponentProps<typeof Input>) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} className="h-11" {...props} />
    </div>
  )
}

function Status({ state }: { state: FormState }) {
  if (!state) return null
  return (
    <p role="status" className={state.ok ? 'text-sm text-primary' : 'text-sm text-accent'}>
      {state.message}
    </p>
  )
}

function useResetOnSuccess(state: FormState) {
  const ref = useRef<HTMLFormElement>(null)
  useEffect(() => {
    if (state?.ok) ref.current?.reset()
  }, [state])
  return ref
}

export function AddTraineeForm() {
  const [state, action, pending] = useActionState(createTrainee, null)
  const ref = useResetOnSuccess(state)
  return (
    <form ref={ref} action={action} className="flex flex-col gap-4">
      <Field id="name" label="Full name" required autoComplete="off" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="company" label="Company / crew" />
        <Field id="employeeId" label="Employee ID" />
        <Field id="email" label="Email" type="email" />
        <Field id="phone" label="Phone" type="tel" />
      </div>
      <Status state={state} />
      <Button type="submit" disabled={pending} className="h-11">
        {pending ? 'Saving...' : 'Add worker'}
      </Button>
    </form>
  )
}

const commonTrainings = [
  'OSHA 10-Hour Construction',
  'OSHA 30-Hour Construction',
  'Fall Protection',
  'Confined Space Entry',
  'First Aid / CPR / AED',
  'Forklift Operator',
  'Scaffold User',
  'HAZWOPER 40-Hour',
  'NCCER Rigging & Signal Person',
]

export function AddCertificationForm({ roster }: { roster: { id: number; name: string }[] }) {
  const [state, action, pending] = useActionState(createCertification, null)
  const ref = useResetOnSuccess(state)

  if (roster.length === 0) {
    return <p className="text-sm text-muted-foreground">Add a worker first, then record their training here.</p>
  }

  return (
    <form ref={ref} action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="traineeId">Worker</Label>
        <select
          id="traineeId"
          name="traineeId"
          required
          defaultValue=""
          className="h-11 border border-input bg-background px-3 text-sm text-foreground"
        >
          <option value="" disabled>
            Select a worker
          </option>
          {roster.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
      <Field id="title" label="Training / certification" list="common-trainings" required autoComplete="off" />
      <datalist id="common-trainings">
        {commonTrainings.map((t) => (
          <option key={t} value={t} />
        ))}
      </datalist>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="provider" label="Provider / instructor" />
        <Field id="certNumber" label="Card or cert number" />
        <Field id="issuedOn" label="Issued on" type="date" required />
        <Field id="expiresOn" label="Expires on (optional)" type="date" />
      </div>
      <Status state={state} />
      <Button type="submit" disabled={pending} className="h-11">
        {pending ? 'Saving...' : 'Record certification'}
      </Button>
    </form>
  )
}
