import 'server-only'
import { inArray } from 'drizzle-orm'
import { db } from '@/lib/db'
import { user } from '@/lib/db/schema'
import { mail, SITE } from '@/lib/mail'
import { OWNER_EMAILS } from '@/lib/owners'
import { getHire, itemsFor, listItems, personalFiles, progress, q, type Hire } from './store'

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
