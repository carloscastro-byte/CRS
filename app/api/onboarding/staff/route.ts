import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { getSession } from '@/lib/auth'
import { isOwnerEmail } from '@/lib/owners'
import { clientIp, fail, getStaffAccess, sameOrigin } from '@/lib/onboarding/access'
import { getItem } from '@/lib/onboarding/catalog'
import { newToken, safeEqual, sha256 } from '@/lib/onboarding/crypto'
import { transferHire } from '@/lib/onboarding/drive'
import { notifyReturned } from '@/lib/onboarding/notify'
import { audit, getHire, q, setSetting } from '@/lib/onboarding/store'

export const maxDuration = 120

const text = (max: number) => z.string().trim().max(max)
const schema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('claimOwner'), code: text(200) }),
  z.object({
    action: z.literal('invite'),
    kind: z.enum(['hire', 'hr']),
    name: text(120).min(2),
    email: text(200).email(),
    position: text(120).optional(),
    project: text(160).optional(),
    startDate: z.union([z.literal(''), z.string().date()]).optional(),
    perDiem: z.boolean().optional(),
  }),
  z.object({ action: z.literal('cancelInvite'), id: text(60) }),
  z.object({ action: z.literal('review'), userId: text(100), key: text(60), decision: z.enum(['approved', 'returned']), note: text(500).optional() }),
  z.object({ action: z.literal('removeHr'), userId: text(100) }),
  z.object({ action: z.literal('transfer'), userId: text(100) }),
  z.object({ action: z.literal('purge'), userId: text(100), confirm: text(120) }),
  z.object({ action: z.literal('disconnectDrive') }),
])

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail('Request blocked.', 403)
  const parsed = schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return fail('Check the form: a name and a valid email are required.')
  const b = parsed.data
  const ip = clientIp(req.headers)

  if (b.action === 'claimOwner') {
    const s = await getSession()
    const code = process.env.OWNER_SETUP_CODE ?? ''
    if (!s?.user || !isOwnerEmail(s.user.email)) return fail('Not allowed.', 403)
    const [{ n }] = await q<{ n: number }>(
      `SELECT count(*)::int AS n FROM onboarding_audit WHERE action = 'owner.claim.failed' AND created_at > now() - interval '1 hour'`,
    )
    if (n >= 5) return fail('Too many attempts. Try again in an hour.', 429)
    if (code.length < 12 || !safeEqual(code, b.code)) {
      await audit(s.user.email, 'owner.claim.failed', s.user.id, null, ip)
      return fail('That code is not correct.', 403)
    }
    await q(`UPDATE "user" SET role = 'admin' WHERE id = $1`, [s.user.id])
    await audit(s.user.email, 'owner.claim', s.user.id, null, ip)
    return Response.json({ ok: true })
  }

  const staff = await getStaffAccess()
  if (staff.status !== 'ok') return fail('Sign in with an HR or admin account.', 401)
  const adminOnly = () => (staff.role === 'admin' ? null : fail('Only an admin can do this.', 403))

  switch (b.action) {
    case 'invite': {
      if (b.kind === 'hr' && staff.role !== 'admin') return fail('Only an admin can add HR staff.', 403)
      const token = newToken()
      await q(
        `INSERT INTO onboarding_invites (id, kind, email, name, position, project, token_hash, created_by, per_diem, start_date, expires_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10, now() + interval '14 days')`,
        [randomUUID(), b.kind, b.email.toLowerCase(), b.name.replace(/\s+/g, ' '), b.position || null, b.project || null, sha256(token), staff.userId, b.perDiem ?? false, b.startDate || null],
      )
      await audit(staff.email, `invite.create.${b.kind}`, null, b.email.toLowerCase(), ip)
      return Response.json({ ok: true, path: `/onboarding/invite/${token}` })
    }
    case 'cancelInvite': {
      const rows = await q<{ email: string }>(
        `DELETE FROM onboarding_invites WHERE id = $1 AND accepted_at IS NULL AND (kind = 'hire' OR $2) RETURNING email`,
        [b.id, staff.role === 'admin'],
      )
      if (!rows.length) return fail('Invitation not found.', 404)
      await audit(staff.email, 'invite.cancel', null, rows[0].email, ip)
      return Response.json({ ok: true })
    }
    case 'review': {
      const item = getItem(b.key)
      if (!item) return fail('Unknown item.')
      if (b.decision === 'returned' && !b.note) return fail('Tell the employee what to fix.')
      const rows = await q(
        `UPDATE onboarding_items SET status = $3, note = $4, reviewed_by = $5, reviewed_at = now()
         WHERE user_id = $1 AND item_key = $2 AND status IN ('submitted','approved') RETURNING item_key`,
        [b.userId, b.key, b.decision, b.decision === 'returned' ? b.note : null, staff.email],
      )
      if (!rows.length) return fail('This item has not been submitted yet.', 409)
      await audit(staff.email, `item.${b.decision}`, b.userId, item.title, ip)
      if (b.decision === 'returned') await notifyReturned(b.userId, item.title)
      return Response.json({ ok: true })
    }
    case 'removeHr': {
      const no = adminOnly()
      if (no) return no
      await q(`UPDATE "user" SET role = 'user' WHERE id = $1 AND role = 'hr'`, [b.userId])
      await audit(staff.email, 'hr.remove', b.userId, null, ip)
      return Response.json({ ok: true })
    }
    case 'transfer': {
      const hire = await getHire(b.userId)
      if (!hire) return fail('Employee not found.', 404)
      try {
        const r = await transferHire(hire)
        await audit(staff.email, 'drive.transfer', hire.user_id, `${r.sent} files`, ip)
        return Response.json({ ok: true, message: r.sent ? `${r.sent} files sent to Google Drive.` : 'Everything is already in Google Drive.' })
      } catch (e) {
        return fail(e instanceof Error ? e.message : 'Google Drive transfer failed.', 502)
      }
    }
    case 'purge': {
      const no = adminOnly()
      if (no) return no
      const hire = await getHire(b.userId)
      if (!hire) return fail('Employee not found.', 404)
      if (b.confirm.trim() !== hire.name) return fail(`Type ${hire.name} to confirm.`)
      const gone = await q(`DELETE FROM onboarding_files WHERE user_id = $1 AND scope IN ('hire','personal') RETURNING id`, [hire.user_id])
      await q('UPDATE onboarding_hires SET purged_at = now() WHERE user_id = $1', [hire.user_id])
      await audit(staff.email, 'file.purge', hire.user_id, `${gone.length} files`, ip)
      return Response.json({ ok: true, message: `${gone.length} files deleted from the website.` })
    }
    case 'disconnectDrive': {
      const no = adminOnly()
      if (no) return no
      await setSetting('google_refresh_token', null)
      await audit(staff.email, 'drive.disconnect', null, null, ip)
      return Response.json({ ok: true })
    }
  }
}
