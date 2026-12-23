import { AlertTriangle, ShieldCheck } from 'lucide-react'
import { EXPIRING_WINDOW_DAYS, formatDate, type CertStatus } from '@/lib/cert-status'
import { StatusBadge } from './status-badge'

type AlertItem = {
  id: number
  title: string
  traineeName: string
  expiresOn: string | null
  status: CertStatus
  daysLeft: number | null
}

export function ExpirationAlerts({ items }: { items: AlertItem[] }) {
  const alerts = items
    .filter((c) => c.status === 'expired' || c.status === 'expiring')
    .sort((a, b) => (a.daysLeft ?? 0) - (b.daysLeft ?? 0))

  if (alerts.length === 0) {
    return (
      <section aria-labelledby="alerts-heading" className="flex items-center gap-3 border border-border bg-card p-4">
        <ShieldCheck className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <p id="alerts-heading" className="text-sm text-muted-foreground">
          No certifications expire in the next {EXPIRING_WINDOW_DAYS} days.
        </p>
      </section>
    )
  }

  const expired = alerts.filter((a) => a.status === 'expired').length

  return (
    <section aria-labelledby="alerts-heading" className="flex flex-col border border-accent bg-card">
      <div className="flex items-center gap-3 bg-accent px-4 py-3 text-accent-foreground">
        <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
        <h2 id="alerts-heading" className="text-sm font-semibold tracking-wide">
          {alerts.length} expiration alert{alerts.length === 1 ? '' : 's'}
          {expired > 0 && ` · ${expired} expired`}
        </h2>
      </div>
      <ul className="flex flex-col divide-y divide-border">
        {alerts.map((a) => (
          <li key={a.id} className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium text-foreground">{a.traineeName}</span>
              <span className="truncate text-xs text-muted-foreground">
                {a.title} · {formatDate(a.expiresOn)}
              </span>
            </div>
            <StatusBadge status={a.status} daysLeft={a.daysLeft} />
          </li>
        ))}
      </ul>
    </section>
  )
}
