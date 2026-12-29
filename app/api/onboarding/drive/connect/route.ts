import { cookies } from 'next/headers'
import { fail, getStaffAccess } from '@/lib/onboarding/access'
import { newToken } from '@/lib/onboarding/crypto'
import { DRIVE_SCOPE, driveConfigured } from '@/lib/onboarding/drive'

export async function GET(req: Request) {
  const staff = await getStaffAccess()
  if (staff.status !== 'ok' || staff.role !== 'admin') return fail('Only an admin can connect Google Drive.', 403)
  if (!driveConfigured()) return fail('Google Drive is not set up on the server yet.', 503)
  const state = newToken()
  ;(await cookies()).set('crs_drive_state', state, { httpOnly: true, secure: true, sameSite: 'lax', maxAge: 600, path: '/api/onboarding/drive' })
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: new URL('/api/onboarding/drive/callback', req.url).toString(),
    response_type: 'code',
    scope: DRIVE_SCOPE,
    access_type: 'offline',
    prompt: 'consent',
    state,
  }).toString()
  return Response.redirect(url)
}
