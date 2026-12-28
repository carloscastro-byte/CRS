import { createCipheriv, createDecipheriv, createHash, hkdfSync, randomBytes, timingSafeEqual } from 'node:crypto'

/**
 * Newest key first. The derived key uses its own label, so it never equals the session-signing key.
 * Changing BETTER_AUTH_SECRET (or removing ONBOARDING_ENCRYPTION_KEY once used) makes stored files unreadable.
 */
function keys() {
  const list: Buffer[] = []
  const own = Buffer.from(process.env.ONBOARDING_ENCRYPTION_KEY ?? '', 'base64')
  if (own.length === 32) list.push(own)
  const secret = process.env.BETTER_AUTH_SECRET ?? ''
  if (secret.length >= 32) list.push(Buffer.from(hkdfSync('sha256', secret, 'crs-onboarding', 'onboarding-portal-v2', 32)))
  return list
}

export const encryptionReady = () => keys().length > 0

/** AES-256-GCM. `context` ties the ciphertext to one record, so rows cannot be swapped. */
export function encrypt(data: Uint8Array, context: string) {
  const [key] = keys()
  if (!key) throw new Error('No onboarding encryption key is configured')
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', key, iv)
  c.setAAD(Buffer.from(context))
  const body = Buffer.concat([c.update(data), c.final()])
  return Buffer.concat([iv, c.getAuthTag(), body])
}

export function decrypt(blob: Buffer, context: string) {
  let error: unknown = new Error('No onboarding encryption key is configured')
  for (const key of keys()) {
    try {
      const d = createDecipheriv('aes-256-gcm', key, blob.subarray(0, 12))
      d.setAAD(Buffer.from(context))
      d.setAuthTag(blob.subarray(12, 28))
      return Buffer.concat([d.update(blob.subarray(28)), d.final()])
    } catch (e) {
      error = e
    }
  }
  throw error
}

export const sha256 = (data: Uint8Array | string) => createHash('sha256').update(data).digest('hex')
export const newToken = () => randomBytes(32).toString('base64url')

export function safeEqual(a: string, b: string) {
  return timingSafeEqual(Buffer.from(sha256(a)), Buffer.from(sha256(b)))
}
