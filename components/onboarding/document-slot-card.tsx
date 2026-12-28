'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, FileText, Folder, ScanLine, Trash2, Upload } from 'lucide-react'
import { ALLOWED_UPLOAD_TYPES, MAX_UPLOAD_BYTES, type DocumentSlot } from '@/lib/onboarding/config'
import { DocumentScanner } from '@/components/onboarding/document-scanner'
import { Button } from '@/components/ui/button'

export type UploadedFile = { id: number; filename: string; contentType: string; size: number; createdAt: string }

type Props = {
  slot: DocumentSlot
  files: UploadedFile[]
  required: boolean
  disabledReason?: string
  locked: boolean
}

async function shrinkImage(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.size <= MAX_UPLOAD_BYTES) return file
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.85))
  return blob ? new File([blob], file.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' }) : file
}

const sizeLabel = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(n / 1024)} KB`)

export function DocumentSlotCard({ slot, files, required, disabledReason, locked }: Props) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [scanOpen, setScanOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const blocked = Boolean(disabledReason) || locked
  const isCard = slot.kind === 'ssn_card' || slot.kind === 'drivers_license' || slot.kind === 'secondary_id'

  const upload = async (raw: File) => {
    setError(null)
    setBusy(true)
    try {
      const file = await shrinkImage(raw)
      if (!ALLOWED_UPLOAD_TYPES.includes(file.type)) throw new Error('Upload a JPEG, PNG, WebP, or PDF.')
      if (file.size > MAX_UPLOAD_BYTES) throw new Error('That file is over 4 MB. Try scanning it instead.')
      const body = new FormData()
      body.set('kind', slot.kind)
      body.set('file', file)
      const res = await fetch('/api/onboarding/upload', { method: 'POST', body })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error ?? 'Upload failed.')
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed.')
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const remove = async (id: number) => {
    setError(null)
    setBusy(true)
    try {
      const res = await fetch('/api/onboarding/upload', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? 'Delete failed.')
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="flex flex-col gap-4 border border-border bg-card p-5" aria-labelledby={`slot-${slot.kind}`}>
      <div className="flex items-start gap-3">
        {files.length > 0 ? (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
        ) : (
          <FileText className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
        <div className="flex min-w-0 flex-col gap-1">
          <h3 id={`slot-${slot.kind}`} className="font-semibold text-foreground">
            {slot.title}
            <span className="ml-2 font-mono text-xs font-normal text-muted-foreground">
              {required ? 'REQUIRED' : 'IF REQUESTED'}
            </span>
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">{slot.description}</p>
          <p className="flex items-center gap-1.5 font-mono text-xs text-gold">
            <Folder className="h-3.5 w-3.5" aria-hidden="true" />
            {slot.folder}/
          </p>
        </div>
      </div>

      {files.length > 0 && (
        <ul className="flex flex-col divide-y divide-border border border-border">
          {files.map((f) => (
            <li key={f.id} className="flex items-center justify-between gap-3 px-3 py-2">
              <a
                href={`/api/onboarding/file/${f.id}`}
                target="_blank"
                rel="noreferrer"
                className="min-w-0 truncate text-sm text-foreground underline-offset-4 hover:underline"
              >
                {f.filename}
              </a>
              <div className="flex shrink-0 items-center gap-2">
                <span className="text-xs text-muted-foreground">{sizeLabel(f.size)}</span>
                {!locked && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(f.id)}
                    disabled={busy}
                    aria-label={`Remove ${f.filename}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {!locked && (
        <div className="flex flex-wrap items-center gap-2">
          {slot.scannable && (
            <Button type="button" onClick={() => setScanOpen(true)} disabled={blocked || busy}>
              <ScanLine className="h-4 w-4" aria-hidden="true" />
              Scan with camera
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => inputRef.current?.click()}
            disabled={blocked || busy}
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            {busy ? 'Working...' : 'Take photo / upload'}
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept={ALLOWED_UPLOAD_TYPES.join(',')}
            className="sr-only"
            tabIndex={-1}
            aria-label={`Upload ${slot.title}`}
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) upload(f)
            }}
          />
        </div>
      )}

      {disabledReason && !locked && <p className="text-xs text-muted-foreground">{disabledReason}</p>}
      {error && (
        <p role="alert" className="text-sm text-accent">
          {error}
        </p>
      )}

      {slot.scannable && (
        <DocumentScanner
          open={scanOpen}
          onOpenChange={setScanOpen}
          title={slot.title.replace(/^ID #\d: /, '')}
          shape={isCard ? 'card' : 'page'}
          onCapture={upload}
        />
      )}
    </article>
  )
}
