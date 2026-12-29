// These accounts may claim the admin role at /onboarding/admin with a code sent to that inbox.
// Sign-up does not verify email addresses, so the address alone must never grant admin.
export const OWNER_EMAILS = ['carlos.castro@controlledriskservices.com']

export function isOwnerEmail(email: string | null | undefined) {
  return !!email && OWNER_EMAILS.includes(email.trim().toLowerCase())
}
