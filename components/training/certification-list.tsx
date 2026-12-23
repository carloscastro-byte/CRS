import { Trash2 } from 'lucide-react'
import { deleteCertification } from '@/app/actions/training'
import { formatDate, type CertStatus } from '@/lib/cert-status'
import { Button } from '@/components/ui/button'
import { CertQrDialog } from './cert-qr-dialog'
import { StatusBadge } from './status-badge'

type CertRow = {
  id: number
  title: string
  provider: string | null
  certNumber: string | null
  issuedOn: string
  expiresOn: string | null
  verifyCode: string
  traineeName: string
  company: string | null
  status: CertStatus
  daysLeft: number | null
}

export function CertificationList({ certs }: { certs: CertRow[] }) {
  if (certs.length === 0) {
    return (
      <p className="border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
        No training records yet. Add a worker, then record their first certification.
      </p>
    )
  }

  return (
    <ul className="flex flex-col gap-3">
      {certs.map((c) => (
        <li key={c.id} className="flex flex-col gap-3 border border-border bg-card p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-base font-semibold text-foreground text-pretty">{c.title}</span>
              <span className="text-sm text-muted-foreground">
                {c.traineeName}
                {c.company && ` · ${c.company}`}
              </span>
            </div>
            <StatusBadge status={c.status} daysLeft={c.daysLeft} />
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
            <div className="flex flex-col">
              <dt className="text-muted-foreground">Issued</dt>
              <dd className="font-mono text-foreground">{formatDate(c.issuedOn)}</dd>
            </div>
            <div className="flex flex-col">
              <dt className="text-muted-foreground">Expires</dt>
              <dd className="font-mono text-foreground">{formatDate(c.expiresOn)}</dd>
            </div>
            {c.provider && (
              <div className="flex flex-col">
                <dt className="text-muted-foreground">Provider</dt>
                <dd className="text-foreground">{c.provider}</dd>
              </div>
            )}
            {c.certNumber && (
              <div className="flex flex-col">
                <dt className="text-muted-foreground">Card #</dt>
                <dd className="font-mono text-foreground">{c.certNumber}</dd>
              </div>
            )}
          </dl>
          <div className="flex items-center gap-2">
            <CertQrDialog code={c.verifyCode} title={c.title} traineeName={c.traineeName} />
            <form action={deleteCertification} className="ml-auto">
              <input type="hidden" name="id" value={c.id} />
              <Button type="submit" variant="ghost" size="sm" className="gap-2 text-muted-foreground">
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">Remove</span>
              </Button>
            </form>
          </div>
        </li>
      ))}
    </ul>
  )
}
