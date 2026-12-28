import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from 'node:crypto'

function key() {
  const k = Buffer.from(process.env.ONBOARDING_ENCRYPTION_KEY ?? '', 'base64')
  if (k.length !== 32) throw new Error('ONBOARDING_ENCRYPTION_KEY must be 32 bytes, base64 encoded')
  return k
}

export function encryptionReady() {
  return Buffer.from(process.env.ONBOARDING_ENCRYPTION_KEY ?? '', 'base64').length === 32
}

/** AES-256-GCM. `context` ties the ciphertext to one record, so rows cannot be swapped. */
export function encrypt(data: Uint8Array, context: string) {
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', key(), iv)
  c.setAAD(Buffer.from(context))
  const body = Buffer.concat([c.update(data), c.final()])
  return Buffer.concat([iv, c.getAuthTag(), body])
}

export function decrypt(blob: Buffer, context: string) {
  const d = createDecipheriv('aes-256-gcm', key(), blob.subarray(0, 12))
  d.setAAD(Buffer.from(context))
  d.setAuthTag(blob.subarray(12, 28))
  return Buffer.concat([d.update(blob.subarray(28)), d.final()])
}

export const sha256 = (data: Uint8Array | string) => createHash('sha256').update(data).digest('hex')
export const newToken = () => randomBytes(32).toString('base64url')

export function safeEqual(a: string, b: string) {
  return timingSafeEqual(Buffer.from(sha256(a)), Buffer.from(sha256(b)))
}
