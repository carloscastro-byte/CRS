import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { getSession } from '@/lib/auth'

export const runtime = 'nodejs'

const FILE = 'CRS-Lift-Station-Supervision-Training.pptx'

export async function GET() {
  const session = await getSession()
  if (!session?.user) return new Response('Sign in to download this training.', { status: 401 })
  const data = await readFile(path.join(process.cwd(), 'private', 'training', FILE))
  return new Response(new Uint8Array(data), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'Content-Disposition': `attachment; filename="${FILE}"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
