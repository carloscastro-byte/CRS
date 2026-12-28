import 'server-only'
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto'
import { get } from '@vercel/blob'

const ALGORITHM = 'aes-256-gcm'
const TAG_BYTES = 16

let cachedKey: Buffer | null = null

// The file key is derived from BETTER_AUTH_SECRET with a purpose-specific label, so it never
// equals the session-signing key. Rotating BETTER_AUTH_SECRET makes existing files unreadable.
function fileKey() {
  if (cachedKey) return cachedKey
  const secret = process.env.BETTER_AUTH_SECRET
  if (!secret || secret.length < 32) throw new Error('Onboarding encryption key is not configured')
  cachedKey = Buffer.from(hkdfSync('sha256', secret, 'crs-onboarding', 'onboarding-files-v1', 32))
  return cachedKey
}

export function encryptFile(plain: Buffer, pathname: string) {
  const iv = randomBytes(12)
  const cipher = createCipheriv(ALGORITHM, fileKey(), iv)
  cipher.setAAD(Buffer.from(pathname))
  const body = Buffer.concat([cipher.update(plain), cipher.final(), cipher.getAuthTag()])
  return { body, iv: iv.toString('base64') }
}

export function decryptFile(sealed: Buffer, iv: string, pathname: string) {
  const decipher = createDecipheriv(ALGORITHM, fileKey(), Buffer.from(iv, 'base64'))
  decipher.setAAD(Buffer.from(pathname))
  decipher.setAuthTag(sealed.subarray(sealed.length - TAG_BYTES))
  return Buffer.concat([decipher.update(sealed.subarray(0, sealed.length - TAG_BYTES)), decipher.final()])
}

export async function readStoredFile(doc: { pathname: string; iv: string | null }) {
  const result = await get(doc.pathname, { access: 'private' })
  if (!result || result.statusCode !== 200) return null
  const raw = Buffer.from(await new Response(result.stream).arrayBuffer())
  return doc.iv ? decryptFile(raw, doc.iv, doc.pathname) : raw
}
