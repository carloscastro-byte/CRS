import { Notice, Shell } from './shell'
import { ClaimOwner, KeyMaker } from './staff-forms'
import type { StaffAccess } from '@/lib/onboarding/access'
import { isOwnerEmail } from '@/lib/owners'

export function StaffGate({ access }: { access: Exclude<StaffAccess, { status: 'ok' }> }) {
  return (
    <Shell eyebrow="HR AND ADMIN" title="New hire files">
      {access.status === 'not-configured' && (
        <Notice title="Setup needed">
          <p>The portal stays closed until files can be encrypted. Create a key below, then add it in Vercel under Settings, Environment Variables, with the name ONBOARDING_ENCRYPTION_KEY, and redeploy.</p>
          <KeyMaker />
        </Notice>
      )}
      {access.status === 'signed-out' && <Notice title="Sign in" signIn="/onboarding/admin">For CRS admin and HR accounts.</Notice>}
      {access.status === 'stale' && (
        <Notice title="Please sign in again" signOut>
          These pages hold ID and bank details, so staff sign in again every 12 hours. Sign out, then sign back in.
        </Notice>
      )}
      {access.status === 'denied' &&
        (isOwnerEmail(access.email) ? (
          <ClaimOwner />
        ) : (
          <Notice title="HR and admin only" signOut>
            {access.email} does not have access to employee files.
          </Notice>
        ))}
    </Shell>
  )
}
