'use client'

import { useId, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, FileSignature, Lock } from 'lucide-react'
import { signDocument } from '@/app/actions/onboarding'
import type { SignableDoc } from '@/lib/onboarding/config'
import { SignaturePad } from '@/components/onboarding/signature-pad'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type Props = {
  doc: SignableDoc
  signed: { typedName: string; signedAt: string } | null
  disabled?: string
  locked: boolean
  highlight?: boolean
}

export function SignDocumentCard({ doc, signed, disabled, locked, highlight }: Props) {
  const router = useRouter()
  const sigLabel = useId()
  const [open, setOpen] = useState(false)
  const [typedName, setTypedName] = useState('')
  const [signature, setSignature] = useState<string | null>(null)
  const [agree, setAgree] = useState(false)
  const [answers, setAnswers] = useState<number[]>(() => (doc.quiz ?? []).map(() => -1))
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [pending, startTransition] = useTransition()
  const quiz = doc.quiz ?? []
  const isTraining = quiz.length > 0
  const answeredAll = answers.every((a) => a >= 0)

  const submit = () => {
    setMessage(null)
    startTransition(async () => {
      const res = await signDocument({
        docKey: doc.key,
        typedName,
        signatureImage: signature ?? '',
        agree,
        answers: isTraining ? answers : undefined,
      })
      if (res) setMessage({ ok: res.ok, text: res.message })
      if (res?.ok) {
        setOpen(false)
        router.refresh()
      }
    })
  }

  return (
    <article
      className={`flex flex-col gap-4 border bg-card p-5 ${highlight && !signed ? 'border-gold' : 'border-border'}`}
      aria-labelledby={`${doc.key}-title`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          {signed ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
          ) : (
            <FileSignature className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
          )}
          <div className="flex flex-col gap-1">
            <h3 id={`${doc.key}-title`} className="font-semibold text-foreground">
              {doc.title}
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {signed
                ? `Signed by ${signed.typedName} on ${new Date(signed.signedAt).toLocaleString()}`
                : doc.summary}
            </p>
          </div>
        </div>
        {!signed && !locked && (
          <Button
            type="button"
            variant={open ? 'ghost' : 'default'}
            size="sm"
            onClick={() => setOpen((v) => !v)}
            disabled={Boolean(disabled)}
            aria-expanded={open}
          >
            {open ? 'Close' : isTraining ? 'Start training' : 'Review and sign'}
          </Button>
        )}
      </div>

      {disabled && !signed && (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          {disabled}
        </p>
      )}

      {open && !signed && (
        <div className="flex flex-col gap-5 border-t border-border pt-5">
          {doc.modules && (
            <div className="flex flex-col gap-4">
              {doc.modules.map((m, mi) => (
                <section key={mi} className="flex flex-col gap-2 border-l-2 border-gold pl-4">
                  <h4 className="text-sm font-semibold text-foreground">
                    Lesson {mi + 1}: {m.title}
                  </h4>
                  <ul className="flex flex-col gap-1.5 text-sm leading-relaxed text-muted-foreground">
                    {m.points.map((p, pi) => (
                      <li key={pi}>{p}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}

          <div className="flex max-h-72 flex-col gap-3 overflow-y-auto border border-border bg-background p-4 text-sm leading-relaxed text-foreground">
            {doc.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <p className="font-mono text-xs text-muted-foreground">Version {doc.version}</p>
          </div>

          {isTraining && (
            <fieldset className="flex flex-col gap-4">
              <legend className="mb-2 text-sm font-semibold text-foreground">Knowledge check</legend>
              {quiz.map((q, qi) => (
                <div key={qi} className="flex flex-col gap-2" role="radiogroup" aria-labelledby={`${doc.key}-q-${qi}`}>
                  <p id={`${doc.key}-q-${qi}`} className="text-sm text-foreground">
                    {qi + 1}. {q.q}
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {q.options.map((opt, oi) => (
                      <label key={oi} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <input
                          type="radio"
                          name={`${doc.key}-q-${qi}`}
                          checked={answers[qi] === oi}
                          onChange={() => setAnswers((a) => a.map((v, i) => (i === qi ? oi : v)))}
                          className="accent-[var(--gold)]"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </fieldset>
          )}

          <div className="flex flex-col gap-2">
            <Label htmlFor={`${doc.key}-name`}>Type your full legal name</Label>
            <Input
              id={`${doc.key}-name`}
              value={typedName}
              onChange={(e) => setTypedName(e.target.value)}
              autoComplete="name"
              className="h-11"
            />
          </div>

          <div className="flex flex-col gap-2">
            <span id={sigLabel} className="text-sm font-medium text-foreground">
              Draw your signature
            </span>
            <SignaturePad labelId={sigLabel} onChange={setSignature} />
          </div>

          <div className="flex items-start gap-3">
            <Checkbox
              id={`${doc.key}-agree`}
              checked={agree}
              onCheckedChange={(v) => setAgree(v === true)}
              className="mt-0.5"
            />
            <Label htmlFor={`${doc.key}-agree`} className="text-sm font-normal leading-relaxed text-muted-foreground">
              I have read and agree to this document. I understand my typed name and drawn signature are my legal
              electronic signature.
            </Label>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button type="button" onClick={submit} disabled={pending || !signature || !agree || !typedName || (isTraining && !answeredAll)}>
              {pending ? 'Signing...' : 'Sign document'}
            </Button>
            {message && (
              <p role="status" className={`text-sm ${message.ok ? 'text-success' : 'text-accent'}`}>
                {message.text}
              </p>
            )}
          </div>
        </div>
      )}
    </article>
  )
}
