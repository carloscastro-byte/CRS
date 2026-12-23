import type { CertStatus } from '@/lib/cert-status'
import { cn } from '@/lib/utils'

const styles: Record<CertStatus, string> = {
  valid: 'border-primary/40 text-primary',
  'no-expiry': 'border-muted-foreground/40 text-muted-foreground',
  expiring: 'border-gold text-gold',
  expired: 'border-accent bg-accent text-accent-foreground',
}

export function statusLabel(status: CertStatus, daysLeft: number | null) {
  if (status === 'expired') return `Expired ${Math.abs(daysLeft ?? 0)}d ago`
  if (status === 'expiring') return daysLeft === 0 ? 'Expires today' : `Expires in ${daysLeft}d`
  if (status === 'no-expiry') return 'No expiry'
  return 'Current'
}

export function StatusBadge({ status, daysLeft }: { status: CertStatus; daysLeft: number | null }) {
  return (
    <span
      className={cn(
        'inline-flex items-center border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider whitespace-nowrap',
        styles[status],
      )}
    >
      {statusLabel(status, daysLeft)}
    </span>
  )
}
