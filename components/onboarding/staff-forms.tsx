'use client'

import { useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { post, send, type Reply } from './api'

function useAction() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [reply, setReply] = useState<Reply | null>(null)
  const run = async (work: () => Promise<Reply>) => {
    setBusy(true)
    setReply(null)
    const r = await work()
    setReply(r)
    setBusy(false)
    if (r.ok) router.refresh()
    return r
  }
  const message = reply?.message ? (
    <p role={reply.ok ? 'status' : 'alert'} className={`text-sm text-foreground ${reply.ok ? '' : 'border-l-2 border-accent pl-3'}`}>
      {reply.message}
    </p>
  ) : null
  return { busy, run, message }
}

export function ActionButton({ body, children, variant = 'outline' }: { body: Record<string, unknown>; children: ReactNode; variant?: 'outline' | 'default' | 'ghost' }) {
  const { busy, run, message } = useAction()
  return (
    <span className="inline-flex flex-col items-start gap-2">
      <Button type="button" variant={variant} className="h-11" disabled={busy} onClick={() => void run(() => post('staff', body))}>
        {busy ? 'Working...' : children}
      </Button>
      {message}
    </span>
  )
}

function Field({ name, label, ...rest }: { name: string; label: string } & React.ComponentProps<typeof Input>) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} className="h-11 border-[#4a6a96] bg-background text-base" {...rest} />
    </div>
  )
}

export function ClaimOwner({ email }: { email: string }) {
  const { busy, run, message } = useAction()
  const [sent, setSent] = useState(false)
  return (
    <div className="flex max-w-md flex-col items-start gap-4 border border-border bg-card p-6">
      <h2 className="font-serif text-2xl font-bold text-foreground">Confirm it is you</h2>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Before employee files open, we email a one-time code to <span className="break-all text-foreground">{email}</span>.
      </p>
      <Button type="button" variant={sent ? 'outline' : 'default'} className="h-11" disabled={busy} onClick={() => void run(() => post('staff', { action: 'ownerCode' })).then((r) => r.ok && setSent(true))}>
        {sent ? 'Send a new code' : 'Email me a code'}
      </Button>
      <form className="flex w-full flex-col gap-4" action={(d) => void run(() => post('staff', { action: 'claimOwner', code: String(d.get('code') ?? '') }))}>
        <Field name="code" label="Code" required autoComplete="one-time-code" />
        {message}
        <Button type="submit" className="h-11 self-start" disabled={busy}>
          Turn on admin access
        </Button>
      </form>
    </div>
  )
}

export function InviteForm({ canAddHr }: { canAddHr: boolean }) {
  const { busy, run, message } = useAction()
  const [link, setLink] = useState<{ url: string; email: string } | null>(null)
  const [copied, setCopied] = useState(false)
  return (
    <div className="flex flex-col gap-4 border border-border bg-card p-5">
      <form
        className="flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault()
          const form = e.currentTarget
          const d = Object.fromEntries(new FormData(form))
          setLink(null)
          setCopied(false)
          const r = await run(() => post('staff', { action: 'invite', kind: 'hire', ...d, perDiem: d.perDiem === 'on' }))
          if (r.ok && r.path) {
            setLink({ url: window.location.origin + r.path, email: String(d.email) })
            form.reset()
          }
        }}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field name="name" label="Full legal name" required autoComplete="off" />
          <Field name="email" label="Email" type="email" required autoComplete="off" />
          <Field name="position" label="Position (optional)" autoComplete="off" />
          <Field name="project" label="Project (optional)" autoComplete="off" />
          <Field name="startDate" label="Start date (optional)" type="date" />
        </div>
        <label className="flex items-start gap-3 text-sm text-foreground">
          <input type="checkbox" name="perDiem" className="mt-0.5 h-5 w-5 shrink-0 accent-[#d4a955]" />
          Gets per diem (asks for a lease or utility bill)
        </label>
        {canAddHr && (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="kind">Invite as</Label>
            <select id="kind" name="kind" defaultValue="hire" className="h-11 border border-[#4a6a96] bg-background px-3 text-base text-foreground sm:max-w-xs">
              <option value="hire">New hire</option>
              <option value="hr">HR staff (can open all employee files)</option>
            </select>
          </div>
        )}
        {message}
        <Button type="submit" className="h-11 self-start" disabled={busy}>
          {busy ? 'Creating...' : 'Create invitation link'}
        </Button>
      </form>
      {link && (
        <div className="flex flex-col gap-3 border-t border-border pt-4">
          <p className="text-sm text-foreground">Send this link to {link.email}. It works once, for 14 days, and is shown only now.</p>
          <code className="break-all bg-[#081020] p-3 text-xs text-foreground">{link.url}</code>
          <Button
            type="button"
            variant="outline"
            className="h-11 self-start"
            onClick={() => navigator.clipboard.writeText(link.url).then(() => setCopied(true), () => {})}
          >
            {copied ? 'Copied' : 'Copy link'}
          </Button>
        </div>
      )}
    </div>
  )
}

export function ReviewForm({ userId, itemKey, status }: { userId: string; itemKey: string; status: string }) {
  const { busy, run, message } = useAction()
  const [returning, setReturning] = useState(false)
  const [note, setNote] = useState('')
  const review = (decision: string) => run(() => post('staff', { action: 'review', userId, key: itemKey, decision, note })).then((r) => r.ok && setReturning(false))
  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap gap-2">
        {status === 'submitted' && (
          <Button type="button" className="h-10" disabled={busy} onClick={() => void review('approved')}>
            Approve
          </Button>
        )}
        <Button type="button" variant="outline" className="h-10" disabled={busy} onClick={() => setReturning((v) => !v)}>
          Send back
        </Button>
      </div>
      {returning && (
        <div className="flex w-full flex-col gap-2">
          <Label htmlFor={`note-${itemKey}`}>What does the employee need to fix?</Label>
          <Input id={`note-${itemKey}`} value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} className="h-11 border-[#4a6a96] bg-background text-base" />
          <Button type="button" variant="outline" className="h-10 self-start" disabled={busy || !note.trim()} onClick={() => void review('returned')}>
            Send back with this note
          </Button>
        </div>
      )}
      {message}
    </div>
  )
}

export function DocUpload({ docKey, userId, label }: { docKey: string; userId?: string; label: string }) {
  const { busy, run, message } = useAction()
  return (
    <span className="inline-flex flex-col items-start gap-2">
      <label className="inline-flex h-10 cursor-pointer items-center border border-border px-4 text-sm font-medium text-foreground hover:bg-secondary has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold">
        {busy ? 'Uploading...' : label}
        <input
          type="file"
          accept="application/pdf"
          className="sr-only"
          disabled={busy}
          onChange={(e) => {
            const el = e.target
            const f = el.files?.[0]
            if (!f) return
            const p = new URLSearchParams({ key: docKey, name: f.name, ...(userId ? { userId } : {}) })
            void run(() => send(`/api/onboarding/library?${p}`, f)).then(() => (el.value = ''))
          }}
        />
      </label>
      {message}
    </span>
  )
}

/** Saves the Google Drive share link for a training's full manual. */
export function ManualForm({ itemKey, title, hasManual }: { itemKey: string; title: string; hasManual: boolean }) {
  const { busy, run, message } = useAction()
  const [link, setLink] = useState('')
  const id = `manual-${itemKey}`
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        void run(async () => {
          const r = await post('staff', { action: 'setManual', key: itemKey, link })
          if (r.ok) setLink('')
          return r
        })
      }}
    >
      <Label htmlFor={id} className="sr-only">
        Google Drive link for {title}
      </Label>
      <span className="flex flex-wrap gap-2">
        <Input
          id={id}
          type="url"
          required
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="https://drive.google.com/file/d/.../view"
          className="h-10 min-w-0 flex-1 basis-64 border-[#4a6a96] bg-background text-base"
        />
        <Button type="submit" className="h-10" disabled={busy}>
          {busy ? 'Saving...' : hasManual ? 'Replace' : 'Save'}
        </Button>
        {hasManual && (
          <Button type="button" variant="outline" className="h-10" disabled={busy} onClick={() => void run(() => post('staff', { action: 'setManual', key: itemKey, link: '' }))}>
            Remove
          </Button>
        )}
      </span>
      {message}
    </form>
  )
}

/** Downloads the current official copy, such as the IRS Form W-4, straight into the library. */
export function DocOfficial({ docKey, label }: { docKey: string; label: string }) {
  const { busy, run, message } = useAction()
  return (
    <span className="inline-flex flex-col items-start gap-2">
      <Button
        type="button"
        className="h-10"
        disabled={busy}
        onClick={() =>
          void run(async () => {
            const r = await send(`/api/onboarding/library?${new URLSearchParams({ key: docKey, official: '1' })}`, new Blob([]))
            return r.ok ? { ok: true, message: 'Loaded the current official form.' } : r
          })
        }
      >
        {busy ? 'Downloading...' : label}
      </Button>
      {message}
    </span>
  )
}

/** Loads the whole CRS library from the one pack file, a document at a time. */
export function PackUpload() {
  const { busy, run, message } = useAction()
  const [step, setStep] = useState('')
  return (
    <div className="flex flex-col items-start gap-3">
      <label className="inline-flex h-11 cursor-pointer items-center bg-primary px-5 text-sm font-medium text-primary-foreground has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold">
        {busy ? step || 'Loading...' : 'Load library pack'}
        <input
          type="file"
          accept=".json,application/json"
          className="sr-only"
          disabled={busy}
          onChange={(e) => {
            const el = e.target
            const f = el.files?.[0]
            if (!f) return
            void run(async () => {
              let pack: { key: string; name: string; data: string }[]
              try {
                const j = JSON.parse(await f.text())
                if (j.format !== 'crs-onboarding-library') throw new Error()
                pack = j.documents
              } catch {
                return { ok: false, message: 'That is not a CRS library pack.' }
              }
              for (const [i, d] of pack.entries()) {
                setStep(`Loading ${i + 1} of ${pack.length}...`)
                const bytes = Uint8Array.from(atob(d.data), (c) => c.charCodeAt(0))
                const r = await send(`/api/onboarding/library?${new URLSearchParams({ key: d.key, name: d.name })}`, new Blob([bytes]))
                if (!r.ok) return { ok: false, message: `${d.name}: ${r.message}` }
              }
              return { ok: true, message: `${pack.length} documents loaded.` }
            }).then(() => (el.value = ''))
          }}
        />
      </label>
      {message}
    </div>
  )
}

export function PurgeForm({ userId, name, transferred }: { userId: string; name: string; transferred: boolean }) {
  const { busy, run, message } = useAction()
  const [open, setOpen] = useState(false)
  return (
    <div className="flex flex-col items-start gap-3">
      <Button type="button" variant="outline" className="h-11" onClick={() => setOpen((o) => !o)}>
        Delete files from website
      </Button>
      {open && (
        <form className="flex w-full max-w-md flex-col gap-3" action={(d) => void run(() => post('staff', { action: 'purge', userId, confirm: d.get('confirm') }))}>
          <p className="text-sm text-foreground">
            {transferred
              ? 'Check that the files are in Google Drive first. This permanently deletes them from the website.'
              : 'These files have not been sent to Google Drive. Deleting them now is permanent.'}
          </p>
          <Field name="confirm" label={`Type ${name} to confirm`} required autoComplete="off" />
          <Button type="submit" variant="destructive" className="h-11 self-start" disabled={busy}>
            Delete permanently
          </Button>
        </form>
      )}
      {message}
    </div>
  )
}
