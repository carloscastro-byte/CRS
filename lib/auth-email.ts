import 'server-only'
import { Resend } from 'resend'

const escapeHtml = (v: string) =>
  v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

export async function sendPasswordResetEmail({ to, name, url }: { to: string; name: string; url: string }) {
  const apiKey = process.env.RESEND_API_KEY
  const domain = process.env.RESEND_EMAIL_DOMAIN
  if (!apiKey || !domain) {
    console.error('Password reset email skipped: Resend is not configured')
    return
  }

  const safeName = escapeHtml(name || 'there')
  const safeUrl = escapeHtml(url)

  const { error } = await new Resend(apiKey).emails.send({
    from: `CRS Accounts <accounts@${domain}>`,
    to,
    subject: 'Reset your CRS password',
    text: `Hi ${name || 'there'},\n\nWe received a request to reset the password for your Controlled Risk Services account. Use this link to choose a new password (it expires in 1 hour):\n\n${url}\n\nIf you did not request this, you can ignore this email and your password will stay the same.\n\nControlled Risk Services`,
    html: `<div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;color:#0b1a33">
  <p style="font-size:12px;letter-spacing:3px;color:#b8892d;margin:0 0 8px">CONTROLLED RISK SERVICES</p>
  <h1 style="font-size:20px;margin:0 0 16px">Reset your password</h1>
  <p style="font-size:15px;line-height:1.5">Hi ${safeName},</p>
  <p style="font-size:15px;line-height:1.5">We received a request to reset the password for your CRS account. This link expires in 1 hour.</p>
  <p style="margin:24px 0"><a href="${safeUrl}" style="background:#c8102e;color:#ffffff;text-decoration:none;padding:12px 20px;font-weight:bold;display:inline-block">Choose a new password</a></p>
  <p style="font-size:13px;line-height:1.5;color:#4a5568">If you did not request this, ignore this email and your password will stay the same.</p>
</div>`,
  })
  if (error) console.error('Password reset email failed:', error.message)
}
