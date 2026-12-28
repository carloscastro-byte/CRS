// Accounts created with these emails are given the admin role at sign-up.
export const OWNER_EMAILS = ['carlos.castro@controlledriskservices.com']

export function isOwnerEmail(email: string | null | undefined) {
  return !!email && OWNER_EMAILS.includes(email.trim().toLowerCase())
}
