import { Notice, Shell } from './shell'
import { ClaimOwner } from './staff-forms'
import type { StaffAccess } from '@/lib/onboarding/access'
import { isOwnerEmail } from '@/lib/owners'

export function StaffGate({ access }: { access: Exclude<StaffAccess, { status: 'ok' }> }) {
  return (
    <Shell eyebrow="HR AND ADMIN" title="New hire files">
      {access.status === 'not-configured' && (
        <Notice title="Setup needed">The site has no encryption key. Set BETTER_AUTH_SECRET in Vercel and redeploy.</Notice>
      )}
      {access.status === 'signed-out' && <Notice title="Sign in" signIn="/onboarding/admin">For CRS admin and HR accounts.</Notice>}
      {access.status === 'stale' && (
        <Notice title="Please sign in again" signOut>
          These pages hold ID and bank details, so staff sign in again every 12 hours. Sign out, then sign back in.
        </Notice>
      )}
      {access.status === 'denied' &&
        (isOwnerEmail(access.email) ? (
          <ClaimOwner email={access.email} />
        ) : (
          <Notice title="HR and admin only" signOut>
            {access.email} does not have access to employee files.
          </Notice>
        ))}
    </Shell>
  )
}
