import 'server-only'
import { inArray } from 'drizzle-orm'
import { Resend } from 'resend'
import { db } from '@/lib/db'
import { user } from '@/lib/db/schema'
import { OWNER_EMAILS } from '@/lib/owners'
import { getHire, itemsFor, listItems, personalFiles, progress, q, type Hire } from './store'

const SITE = 'https://www.controlledriskservices.com'
const isEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
const escapeHtml = (v: string) =>
  v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** Returns whether the email was accepted. Problems are logged, not thrown, so they never block onboarding. */
async function mail(to: string[], subject: string, lines: string[], button: { label: string; url: string }) {
  const apiKey = process.env.RESEND_API_KEY
  const domain = process.env.RESEND_EMAIL_DOMAIN
  if (!apiKey || !domain) {
    console.error('Onboarding email skipped: Resend is not configured')
    return false
  }
  const list = [...new Set(to.map((e) => e.trim().toLowerCase()))].filter(isEmail)
  if (!list.length) return false
  const cell = 'background-color:#0b1f4b;color:#ffffff;font-family:Arial,sans-serif;font-size:15px;line-height:1.5'
  const html = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#0b1f4b" style="background-color:#0b1f4b"><tr><td bgcolor="#0b1f4b" style="${cell};padding:28px">
<img src="${SITE}/crs-seal-logo.png" width="72" alt="Controlled Risk Services" style="display:block;margin-bottom:16px">
<p style="color:#d4a955;font-size:20px;font-weight:bold;margin:0 0 14px">${escapeHtml(subject)}</p>
${lines.map((l) => `<p style="color:#ffffff;margin:0 0 12px">${escapeHtml(l)}</p>`).join('')}
<p style="margin:20px 0 0"><a href="${escapeHtml(button.url)}" style="color:#d4a955;font-weight:bold">${escapeHtml(button.label)}</a></p>
</td></tr></table>`
  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: `CRS Onboarding <onboarding@${domain}>`,
      to: list,
      subject: subject.replace(/[\r\n]+/g, ' '),
      html,
      text: [...lines, `${button.label}: ${button.url}`].join('\n\n'),
    })
    if (error) console.error('Onboarding email failed:', error.message)
    return !error
  } catch (err) {
    console.error('Onboarding email failed:', err instanceof Error ? err.message : err)
    return false
  }
}

/** Emails HR and the new hire once, when the last required item comes in. */
export async function notifyIfComplete(userId: string) {
  const [hire, rows, personal] = await Promise.all([getHire(userId), listItems(userId), personalFiles(userId)])
  if (!hire) return
  const { done, total } = progress(itemsFor(new Set(personal.map((p) => p.item_key)), hire.per_diem), rows)
  if (done < total) return
  const first = await q('UPDATE onboarding_hires SET notified_at = now() WHERE user_id = $1 AND notified_at IS NULL RETURNING user_id', [userId])
  if (!first.length) return
  const staff = await db.select({ email: user.email }).from(user).where(inArray(user.role, ['admin', 'hr']))
  await Promise.all([
    mail(
      [...OWNER_EMAILS, ...staff.map((s) => s.email)],
      `Onboarding ready for review: ${hire.name}`,
      [
        `${hire.name} (${hire.email}) has finished every required onboarding item.`,
        `Position: ${hire.position ?? 'Not provided'}. Start date: ${hire.start_date ?? 'Not provided'}.`,
        'Sign in to review the files. Documents are never attached to email.',
      ],
      { label: 'Review this employee', url: `${SITE}/onboarding/admin/${hire.user_id}` },
    ),
    toHire(hire, 'CRS received your onboarding', [
      'Thank you for completing your onboarding. CRS will review it and contact you if anything needs a fix.',
    ]),
  ])
}

export const sendOwnerCode = (email: string, code: string) =>
  mail(
    [email],
    'Your CRS admin code',
    [
      `Your code is ${code}. It works once, for 10 minutes.`,
      'It turns on access to employee files for the account signed in with this email. If you did not ask for it, do not share it with anyone, and change your password on the CRS website.',
    ],
    { label: 'CRS onboarding admin', url: `${SITE}/onboarding/admin` },
  )

export async function notifyReturned(userId: string, title: string) {
  const hire = await getHire(userId)
  if (!hire) return
  // The next time everything is in, HR should hear about it again.
  await q('UPDATE onboarding_hires SET notified_at = NULL WHERE user_id = $1', [userId])
  await toHire(hire, 'One of your onboarding items needs a fix', [`CRS sent back: ${title}. Sign in to see what to change.`])
}

const toHire = (hire: Hire, subject: string, lines: string[]) =>
  mail([hire.email], subject, [`Hi ${hire.name.split(' ')[0]},`, ...lines], { label: 'Open my onboarding', url: `${SITE}/onboarding` })
