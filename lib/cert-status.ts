export const EXPIRING_WINDOW_DAYS = 30

export type CertStatus = 'valid' | 'expiring' | 'expired' | 'no-expiry'

const DAY_MS = 24 * 60 * 60 * 1000

function todayUtc() {
  const now = new Date()
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
}

export function getCertStatus(expiresOn: string | null): { status: CertStatus; daysLeft: number | null } {
  if (!expiresOn) return { status: 'no-expiry', daysLeft: null }
  const [y, m, d] = expiresOn.split('-').map(Number)
  const daysLeft = Math.round((Date.UTC(y, m - 1, d) - todayUtc()) / DAY_MS)
  if (daysLeft < 0) return { status: 'expired', daysLeft }
  if (daysLeft <= EXPIRING_WINDOW_DAYS) return { status: 'expiring', daysLeft }
  return { status: 'valid', daysLeft }
}

export function isCleared(status: CertStatus) {
  return status !== 'expired'
}

export function formatDate(value: string | null) {
  if (!value) return 'No expiration'
  const [y, m, d] = value.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
