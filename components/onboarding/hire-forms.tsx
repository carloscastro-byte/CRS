'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FileUp, ScanLine, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { SignItem, TextItem, UploadItem } from '@/lib/onboarding/catalog'
import type { FormField, SignValues } from '@/lib/onboarding/pdf'
import { post, send } from './api'
import { DocumentScanner } from './document-scanner'
import { SignaturePad } from './signature-pad'
import { Viewer } from './viewer'

const Problem = ({ text }: { text: string | null }) =>
  text ? (
    <p role="alert" className="border-l-2 border-accent pl-3 text-sm text-foreground">
      {text}
    </p>
  ) : null

const CHECK = 'mt-0.5 h-5 w-5 shrink-0 accent-[#d4a955]'

export function AcceptInvite({ token }: { token: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  return (
    <div className="flex flex-col items-start gap-4">
      <Problem text={error} />
      <Button
        className="h-12"
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          const r = await post('hire', { action: 'accept', token })
          if (r.ok) return router.push(r.next ?? '/onboarding')
          setError(r.message ?? null)
          setBusy(false)
        }}
      >
        {busy ? 'Opening...' : 'Accept invitation'}
      </Button>
    </div>
  )
}

export function ConsentForm() {
  const router = useRouter()
  const [agree, setAgree] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  return (
    <form
      className="flex flex-col gap-5 border border-border bg-card p-6"
      onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true)
        const r = await post('hire', { action: 'consent' })
        setBusy(false)
        if (r.ok) router.refresh()
        else setError(r.message ?? null)
      }}
    >
      <h2 className="font-serif text-2xl font-bold text-foreground">Before you start: electronic signatures</h2>
      <div className="flex flex-col gap-3 text-sm leading-relaxed text-muted-foreground">
        <p>CRS uses electronic records and signatures for onboarding. When you type your name and select Sign, it has the same effect as signing on paper.</p>
        <p>
          You can ask for paper copies, sign on paper instead, or withdraw this consent at any time by contacting CRS at 346-436-3004. You need a phone or computer
          with a current web browser and a way to open PDF files. You can download a copy of everything you sign.
        </p>
      </div>
      <label className="flex items-start gap-3 text-sm text-foreground">
        <input type="checkbox" className={CHECK} checked={agree} onChange={(e) => setAgree(e.target.checked)} required />I agree to use electronic records and
        signatures, and I can open and read these documents on this device.
      </label>
      <Problem text={error} />
      <Button type="submit" className="h-12 self-start" disabled={!agree || busy}>
        {busy ? 'Saving...' : 'Agree and start'}
      </Button>
    </form>
  )
}

type Doc = { id: string; pages: number; viewed: number[] }

function SignatureBlock(p: {
  statement: string
  name: string
  signature: string
  onName: (v: string) => void
  onDraw: (v: string | null) => void
  agree: boolean
  onAgree: (v: boolean) => void
}) {
  return (
    <div className="flex flex-col gap-5 border-t border-border pt-6">
      <p className="text-sm leading-relaxed text-foreground">{p.statement}</p>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="signature">Type your full name to sign: {p.name}</Label>
        <Input
          id="signature"
          required
          autoComplete="off"
          value={p.signature}
          onChange={(e) => p.onName(e.target.value)}
          className="h-12 border-[#4a6a96] bg-background text-base"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <span id="draw-label" className="text-sm font-medium text-foreground">
          Draw your signature <span className="font-normal text-muted-foreground">(if you leave this blank, your typed name is used)</span>
        </span>
        <SignaturePad onChange={p.onDraw} labelId="draw-label" />
      </div>
      <label className="flex items-start gap-3 text-sm text-foreground">
        <input type="checkbox" className={CHECK} required checked={p.agree} onChange={(e) => p.onAgree(e.target.checked)} />
        This is my electronic signature, and the information above is true and complete.
      </label>
    </div>
  )
}

export type Lesson = Pick<TextItem, 'key' | 'title' | 'body' | 'modules' | 'statement'> & { quiz: { q: string; options: string[] }[]; passMin: number; hash: string }

/** Agreements and courses. Quiz answers stay on the server. */
export function TextStep({ item, name }: { item: Lesson; name: string }) {
  const router = useRouter()
  const [answers, setAnswers] = useState<number[]>(() => item.quiz.map(() => -1))
  const [signature, setSignature] = useState('')
  const [drawn, setDrawn] = useState<string | null>(null)
  const [agree, setAgree] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-8">
        {item.body.map((p) => (
          <p key={p} className="max-w-prose leading-relaxed text-foreground">
            {p}
          </p>
        ))}
        {item.modules?.map((m) => (
          <section key={m.title} className="flex max-w-prose flex-col gap-3">
            <h2 className="font-serif text-xl font-bold text-foreground">{m.title}</h2>
            <ul className="flex list-disc flex-col gap-2 pl-5 leading-relaxed text-foreground marker:text-gold">
              {m.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <form
        className="flex flex-col gap-8 border border-border bg-card p-5 md:p-6"
        onSubmit={async (e) => {
          e.preventDefault()
          setBusy(true)
          setError(null)
          const r = await post('hire', { action: 'signText', key: item.key, hash: item.hash, signature, drawn, agree, answers })
          if (r.ok) {
            router.push('/onboarding')
            router.refresh()
            return
          }
          setError(r.message ?? null)
          setBusy(false)
        }}
      >
        {item.quiz.length > 0 && (
          <div className="flex flex-col gap-7">
            <div className="flex flex-col gap-1">
              <h2 className="font-serif text-xl font-bold text-foreground">Knowledge check</h2>
              <p className="text-sm text-muted-foreground">
                Get {item.passMin} of {item.quiz.length} right to pass. You can try again.
              </p>
            </div>
            {item.quiz.map((x, i) => (
              <fieldset key={x.q}>
                <legend className="mb-3 font-medium text-foreground">
                  {i + 1}. {x.q}
                </legend>
                <div className="flex flex-col gap-1">
                  {x.options.map((o, n) => (
                    <label key={o} className="flex min-h-11 items-center gap-3 text-sm text-foreground">
                      <input
                        type="radio"
                        name={`q${i}`}
                        required
                        className={CHECK}
                        checked={answers[i] === n}
                        onChange={() => setAnswers((a) => a.map((v, k) => (k === i ? n : v)))}
                      />
                      {o}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        )}
        <SignatureBlock statement={item.statement} name={name} signature={signature} onName={setSignature} onDraw={setDrawn} agree={agree} onAgree={setAgree} />
        <Problem text={error} />
        <Button type="submit" className="h-12 self-start" disabled={busy}>
          {busy ? 'Signing...' : item.quiz.length ? 'Check answers and sign' : 'Sign'}
        </Button>
      </form>
    </div>
  )
}

export function SignStep({ item, name, fields, doc, deck }: { item: SignItem; name: string; fields: FormField[]; doc: Doc; deck: Doc | null }) {
  const router = useRouter()
  const [deckRead, setDeckRead] = useState(deck?.viewed.length ?? 0)
  const [docRead, setDocRead] = useState(doc.viewed.length)
  const [values, setValues] = useState<SignValues>({})
  const [signature, setSignature] = useState('')
  const [drawn, setDrawn] = useState<string | null>(null)
  const [agree, setAgree] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const deckDone = !deck || deckRead >= deck.pages
  const docDone = docRead >= doc.pages
  const set = (k: string, v: string | boolean) => setValues((o) => ({ ...o, [k]: v }))
  const groups = item.chooseOne ?? []
  const grouped = new Set(groups.flatMap((g) => g.fields))
  const label = (k: string) => fields.find((f) => f.name === k)?.label ?? k

  return (
    <div className="flex flex-col gap-10">
      {deck && (
        <section className="flex flex-col gap-4">
          <h2 className="font-serif text-xl font-bold text-foreground">Training slides</h2>
          <Viewer fileId={deck.id} itemKey={item.key} pages={deck.pages} initial={deck.viewed} title={`${item.title} slides`} onViewed={setDeckRead} />
        </section>
      )}

      {!deckDone ? (
        <p className="text-sm text-muted-foreground">The acknowledgment opens after you have gone through all {deck!.pages} slides.</p>
      ) : (
        <>
          <section className="flex flex-col gap-4">
            <h2 className="font-serif text-xl font-bold text-foreground">{deck ? 'Acknowledgment' : 'Document'}</h2>
            <Viewer fileId={doc.id} itemKey={item.key} pages={doc.pages} initial={doc.viewed} title={item.title} onViewed={setDocRead} />
            {fields.length > 0 && <p className="text-sm text-muted-foreground">Read the document here. Fill it in below, and your answers are placed on the form for you.</p>}
          </section>

          <form
            className="flex flex-col gap-6 border border-border bg-card p-5 md:p-6"
            onSubmit={async (e) => {
              e.preventDefault()
              setBusy(true)
              setError(null)
              const r = await post('hire', { action: 'sign', key: item.key, docId: doc.id, signature, drawn, agree, values })
              if (r.ok) {
                router.push('/onboarding')
                router.refresh()
                return
              }
              setError(r.message ?? null)
              setBusy(false)
            }}
          >
            {fields.some((f) => f.kind === 'text') && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {fields
                  .filter((f) => f.kind === 'text')
                  .map((f) => (
                    <div key={f.name} className="flex flex-col justify-end gap-1.5">
                      <Label htmlFor={f.name} className="leading-snug">
                        {f.label}
                        {!f.required && <span className="font-normal text-muted-foreground"> (optional)</span>}
                      </Label>
                      <Input
                        id={f.name}
                        required={f.required}
                        maxLength={f.maxLength}
                        type="text"
                        inputMode={/routing|ssn|account$/.test(f.name) ? 'numeric' : undefined}
                        placeholder={f.type === 'date' ? 'MM/DD/YYYY' : undefined}
                        pattern={f.type === 'date' ? '\\d{1,2}/\\d{1,2}/\\d{4}' : undefined}
                        title={f.type === 'date' ? 'Use MM/DD/YYYY' : undefined}
                        autoComplete={f.sensitive ? 'off' : undefined}
                        className="h-12 border-[#4a6a96] bg-background text-base"
                        value={String(values[f.name] ?? '')}
                        onChange={(e) => set(f.name, e.target.value)}
                      />
                    </div>
                  ))}
              </div>
            )}

            {fields.some((f) => f.kind === 'check' && !grouped.has(f.name)) && (
              <div className="flex flex-col gap-3">
                {fields
                  .filter((f) => f.kind === 'check' && !grouped.has(f.name))
                  .map((f) => (
                    <label key={f.name} className="flex items-start gap-3 text-sm leading-relaxed text-foreground">
                      <input type="checkbox" className={CHECK} required={f.required} checked={values[f.name] === true} onChange={(e) => set(f.name, e.target.checked)} />
                      {f.label}
                    </label>
                  ))}
              </div>
            )}

            {groups.map((g) => (
              <fieldset key={g.label} className="flex flex-col gap-3">
                <legend className="mb-3 text-sm font-medium text-foreground">{g.label}</legend>
                {g.fields.map((k) => (
                  <label key={k} className="flex items-start gap-3 text-sm text-foreground">
                    <input
                      type="radio"
                      name={g.fields[0]}
                      className={CHECK}
                      required={!g.optional}
                      checked={values[k] === true}
                      onChange={() => setValues((o) => ({ ...o, ...Object.fromEntries(g.fields.map((x) => [x, x === k])) }))}
                    />
                    {label(k)}
                  </label>
                ))}
              </fieldset>
            ))}

            <SignatureBlock statement={item.statement} name={name} signature={signature} onName={setSignature} onDraw={setDrawn} agree={agree} onAgree={setAgree} />

            <Problem text={error} />
            {!docDone && <p className="text-sm text-muted-foreground">Scroll through every page of the document to turn on the Sign button.</p>}
            <Button type="submit" className="h-12 self-start" disabled={!docDone || busy}>
              {busy ? 'Signing...' : 'Sign'}
            </Button>
          </form>
        </>
      )}
    </div>
  )
}

/** Phone photos are often 5 to 12 MB. Resize them so they upload quickly and stay readable. */
async function shrink(file: File): Promise<Blob> {
  if (file.type === 'application/pdf' || file.size < 1_500_000) return file
  try {
    const img = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const k = Math.min(1, 2400 / Math.max(img.width, img.height))
    const c = document.createElement('canvas')
    c.width = Math.round(img.width * k)
    c.height = Math.round(img.height * k)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    return await new Promise((ok) => c.toBlob((b) => ok(b ?? file), 'image/jpeg', 0.85))
  } catch {
    return file
  }
}

export function UploadStep({ item, files, submitted }: { item: UploadItem; files: { id: string; filename: string; mime: string }[]; submitted: boolean }) {
  const router = useRouter()
  const [busy, setBusy] = useState<string | null>(null)
  const [scan, setScan] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function add(list: Iterable<File> | null) {
    setError(null)
    for (const f of Array.from(list ?? [])) {
      setBusy('Encrypting and uploading...')
      const r = await send(`/api/onboarding/upload?key=${item.key}`, await shrink(f))
      if (!r.ok) {
        setError(r.message ?? null)
        break
      }
    }
    setBusy(null)
    router.refresh()
  }
  const full = files.length >= item.maxFiles
  const pick = 'inline-flex h-12 cursor-pointer items-center justify-center gap-2 border border-border bg-secondary px-5 text-sm font-medium text-foreground hover:bg-muted has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold'

  return (
    <div className="flex flex-col gap-6">
      {files.length > 0 && (
        <ul className="flex flex-col divide-y divide-border border border-border bg-card">
          {files.map((f, i) => (
            <li key={f.id} className="flex items-center gap-4 p-3">
              {f.mime.startsWith('image/') ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/api/onboarding/file/${f.id}`} alt={`Upload ${i + 1}`} className="h-16 w-20 bg-[#081020] object-contain" />
              ) : (
                <span className="flex h-16 w-20 items-center justify-center bg-[#081020] font-mono text-xs text-muted-foreground">PDF</span>
              )}
              <a href={`/api/onboarding/file/${f.id}`} target="_blank" rel="noreferrer" className="min-w-0 flex-1 text-sm text-foreground underline underline-offset-4">
                File {i + 1}
              </a>
              <button
                type="button"
                aria-label={`Remove file ${i + 1}`}
                disabled={!!busy}
                className="flex h-11 w-11 items-center justify-center text-muted-foreground hover:text-foreground"
                onClick={async () => {
                  setBusy('Removing...')
                  const r = await post('hire', { action: 'remove', fileId: f.id })
                  if (!r.ok) setError(r.message ?? null)
                  setBusy(null)
                  router.refresh()
                }}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {!full && (
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="button" className={pick} disabled={!!busy} onClick={() => setScan(true)}>
            <ScanLine className="h-4 w-4" aria-hidden="true" /> Scan with camera
          </button>
          <label className={pick}>
            <FileUp className="h-4 w-4" aria-hidden="true" /> Choose a file or photo
            <input
              type="file"
              accept="application/pdf,image/jpeg,image/png"
              multiple
              className="sr-only"
              disabled={!!busy}
              onChange={(e) => {
                const el = e.target
                void add(el.files).then(() => (el.value = ''))
              }}
            />
          </label>
        </div>
      )}
      <DocumentScanner
        open={scan}
        onOpenChange={setScan}
        title={item.title}
        shape={item.key === 'identity-documents' ? 'card' : 'page'}
        onCapture={(f) => void add([f])}
      />
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {busy ?? 'PDF, JPG, or PNG, up to 4 MB each. Files are encrypted and only you and CRS HR can open them.'}
      </p>
      <Problem text={error} />
      {files.length > 0 && !submitted && (
        <Button
          className="h-12 self-start"
          disabled={!!busy}
          onClick={async () => {
            setBusy('Submitting...')
            const r = await post('hire', { action: 'finish', key: item.key })
            setBusy(null)
            if (!r.ok) return setError(r.message ?? null)
            router.push('/onboarding')
            router.refresh()
          }}
        >
          Submit to CRS
        </Button>
      )}
    </div>
  )
}
