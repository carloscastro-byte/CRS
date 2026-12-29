import { Zip, ZipPassThrough } from 'fflate'
import { clientIp, fail, getStaffAccess } from '@/lib/onboarding/access'
import { getItem, SECTIONS } from '@/lib/onboarding/catalog'
import { slug } from '@/lib/onboarding/files'
import { audit, getHire, hireFiles, readFile } from '@/lib/onboarding/store'

export const maxDuration = 120

export async function GET(req: Request, { params }: { params: Promise<{ userId: string }> }) {
  const staff = await getStaffAccess()
  if (staff.status !== 'ok') return fail('Sign in with an HR or admin account.', 401)
  const hire = await getHire((await params).userId)
  if (!hire) return fail('Employee not found.', 404)
  const files = await hireFiles(hire.user_id)
  if (!files.length) return fail('No files to download yet.', 404)
  await audit(staff.email, 'file.export', hire.user_id, `${files.length} files`, clientIp(req.headers))

  const stream = new ReadableStream<Uint8Array>({
    async start(c) {
      const zip = new Zip((err, chunk, final) => {
        if (err) return c.error(err)
        c.enqueue(chunk)
        if (final) c.close()
      })
      try {
        for (const f of files) {
          const data = await readFile(f.id)
          if (!data) continue
          const entry = new ZipPassThrough(`${slug(SECTIONS[getItem(f.item_key)?.section ?? 'forms'])}/${f.filename}`)
          zip.add(entry)
          entry.push(new Uint8Array(data), true)
        }
        zip.end()
      } catch (e) {
        c.error(e)
      }
    },
  })
  return new Response(stream, {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${slug(hire.name)}_CRS_Onboarding.zip"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
