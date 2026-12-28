import { clientIp, fail, fileResponse, getHireAccess, getStaffAccess } from '@/lib/onboarding/access'
import { audit, getFileMeta, readFile } from '@/lib/onboarding/store'

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const staff = await getStaffAccess()
  const hire = staff.status === 'ok' ? null : await getHireAccess()
  if (staff.status !== 'ok' && hire?.status !== 'ok') return fail('Sign in to open this file.', 401)

  const meta = await getFileMeta(id)
  const allowed = meta && (staff.status === 'ok' || meta.scope === 'library' || (hire?.status === 'ok' && meta.user_id === hire.userId))
  if (!allowed) return fail('File not found.', 404)

  const data = await readFile(id)
  if (!data) return fail('File not found.', 404)
  const download = new URL(req.url).searchParams.has('download')
  if (staff.status === 'ok' && meta.scope === 'hire')
    await audit(staff.email, download ? 'file.download' : 'file.view', meta.user_id, meta.filename, clientIp(req.headers))
  return fileResponse(data, meta.mime, meta.filename, download)
}
