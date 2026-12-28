import { cookies } from 'next/headers'
import { fail, getStaffAccess } from '@/lib/onboarding/access'
import { safeEqual } from '@/lib/onboarding/crypto'
import { googleToken } from '@/lib/onboarding/drive'
import { audit, setSetting } from '@/lib/onboarding/store'

export async function GET(req: Request) {
  const staff = await getStaffAccess()
  if (staff.status !== 'ok' || staff.role !== 'admin') return fail('Only an admin can connect Google Drive.', 403)
  const url = new URL(req.url)
  const jar = await cookies()
  const expected = jar.get('crs_drive_state')?.value
  jar.delete({ name: 'crs_drive_state', path: '/api/onboarding/drive' })
  const code = url.searchParams.get('code')
  const back = (r: string) => Response.redirect(new URL(`/onboarding/admin?drive=${r}`, req.url))
  if (!expected || !code || !safeEqual(expected, url.searchParams.get('state') ?? '')) return back('failed')
  try {
    const t = await googleToken({ grant_type: 'authorization_code', code, redirect_uri: new URL('/api/onboarding/drive/callback', req.url).toString() })
    if (!t.refresh_token) return back('failed')
    await setSetting('google_refresh_token', t.refresh_token)
    await audit(staff.email, 'drive.connect')
    return back('connected')
  } catch {
    return back('failed')
  }
}
