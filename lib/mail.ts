import { Resend } from 'resend'

export const SITE = 'https://www.controlledriskservices.com'
const isEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
const escapeHtml = (v: string) =>
  v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** Returns whether the email was accepted. Problems are logged, not thrown, so they never block the page. */
export async function mail(to: string[], subject: string, lines: string[], button: { label: string; url: string }, from = 'CRS Onboarding') {
  const apiKey = process.env.RESEND_API_KEY
  const domain = process.env.RESEND_EMAIL_DOMAIN
  if (!apiKey || !domain) {
    console.error('Email skipped: Resend is not configured')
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
      from: `${from} <onboarding@${domain}>`,
      to: list,
      subject: subject.replace(/[\r\n]+/g, ' '),
      html,
      text: [...lines, `${button.label}: ${button.url}`].join('\n\n'),
    })
    if (error) console.error('Email failed:', error.message)
    return !error
  } catch (err) {
    console.error('Email failed:', err instanceof Error ? err.message : err)
    return false
  }
}
