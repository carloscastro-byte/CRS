import 'server-only'
import { inArray } from 'drizzle-orm'
import { Resend } from 'resend'
import { db } from '@/lib/db'
import { user } from '@/lib/db/schema'
import { OWNER_EMAILS } from '@/lib/owners'

const escapeHtml = (v: string) =>
  v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

async function reviewerEmails() {
  const rows = await db.select({ email: user.email }).from(user).where(inArray(user.role, ['admin', 'hr']))
  const all = [...OWNER_EMAILS, ...rows.map((r) => r.email)].map((e) => e.trim().toLowerCase())
  return [...new Set(all)].filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))
}

export async function notifyPacketSubmitted(input: {
  legalName: string
  email: string
  position: string | null
  startDate: string | null
  reviewUrl: string
}) {
  const apiKey = process.env.RESEND_API_KEY
  const domain = process.env.RESEND_EMAIL_DOMAIN
  if (!apiKey || !domain) {
    console.error('Onboarding alert skipped: Resend is not configured')
    return
  }

  const to = await reviewerEmails()
  if (to.length === 0) return

  const name = escapeHtml(input.legalName)
  const rows = [
    ['Name', name],
    ['Email', escapeHtml(input.email)],
    ['Position', escapeHtml(input.position ?? 'Not provided')],
    ['Start date', escapeHtml(input.startDate ?? 'Not provided')],
  ]
    .map(
      ([k, v]) =>
        `<tr><td style="padding:4px 16px 4px 0;color:#64748b">${k}</td><td style="padding:4px 0;color:#0f172a">${v}</td></tr>`,
    )
    .join('')

  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;color:#0f172a">
  <h2 style="margin:0 0 8px">New onboarding packet submitted</h2>
  <p style="margin:0 0 16px;color:#334155">${name} has completed onboarding and is ready for review.</p>
  <table style="border-collapse:collapse;margin-bottom:20px">${rows}</table>
  <a href="${escapeHtml(input.reviewUrl)}" style="display:inline-block;background:#c8102e;color:#ffffff;padding:10px 18px;text-decoration:none;font-weight:bold">Review packet</a>
  <p style="margin:20px 0 0;font-size:12px;color:#64748b">Sign in with your admin or HR account to view documents. Sensitive files are never attached to this email.</p>
</div>`

  const text = `New onboarding packet submitted\n\n${input.legalName} (${input.email}) is ready for review.\nPosition: ${input.position ?? 'Not provided'}\nStart date: ${input.startDate ?? 'Not provided'}\n\nReview: ${input.reviewUrl}`

  try {
    const resend = new Resend(apiKey)
    const { error } = await resend.emails.send({
      from: `CRS Onboarding <onboarding@${domain}>`,
      to,
      subject: `Onboarding packet submitted: ${input.legalName.replace(/[\r\n]+/g, ' ')}`,
      html,
      text,
    })
    if (error) console.error('Onboarding alert failed:', error.message)
  } catch (err) {
    console.error('Onboarding alert failed:', err instanceof Error ? err.message : err)
  }
}
