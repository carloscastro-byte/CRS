import { getHireAccess, getStaffAccess } from './access'

/** Employees who accepted the portal terms, and verified HR or admin staff, may view manuals. */
export async function canViewManuals(): Promise<'employee' | 'staff' | null> {
  const hire = await getHireAccess()
  if (hire.status === 'ok' && hire.hire.consent_at) return 'employee'
  if (hire.status === 'signed-out' || hire.status === 'not-configured') return null
  return (await getStaffAccess()).status === 'ok' ? 'staff' : null
}
