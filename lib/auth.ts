import { betterAuth } from 'better-auth'
import { after } from 'next/server'
import { pool } from '@/lib/db'
import { mail } from '@/lib/mail'

const MAX_RESETS_PER_HOUR = 5

async function sendReset(user: { id: string; email: string; name: string }, url: string) {
  // The request that called this has already stored its own token, so it is included in the count.
  const { rows } = await pool.query(
    `SELECT count(*)::int AS n FROM verification WHERE identifier LIKE 'reset-password:%' AND value = $1 AND "createdAt" > now() - interval '1 hour'`,
    [user.id],
  )
  if (rows[0].n > MAX_RESETS_PER_HOUR) return
  await mail(
    [user.email],
    'Reset your CRS password',
    [
      `Hi ${user.name.split(' ')[0]},`,
      'Use the link below to choose a new password. It works once, for one hour. Every device signed in to your account will be signed out.',
      'If you did not ask for this, you can ignore this email. Your password has not changed.',
    ],
    { label: 'Choose a new password', url },
    'CRS',
  )
}

export const auth = betterAuth({
  database: pool,
  baseURL:
    process.env.BETTER_AUTH_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.V0_RUNTIME_URL),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    revokeSessionsOnPasswordReset: true,
    // Sent after the response, so its timing does not reveal which emails have accounts.
    sendResetPassword: async ({ user, url }) => after(() => sendReset(user, url)),
  },
  user: {
    additionalFields: {
      role: { type: 'string', required: false, defaultValue: 'user', input: false },
    },
  },
  trustedOrigins: [
    ...(process.env.NODE_ENV === 'development'
      ? [
          'http://localhost:3000',
          ...(process.env.V0_RUNTIME_URL ? [process.env.V0_RUNTIME_URL] : []),
          ...(process.env.V0_DEV_APP_URL ? [process.env.V0_DEV_APP_URL] : []),
          ...(process.env.V0_BUILD_URL ? [process.env.V0_BUILD_URL] : []),
          ...(process.env.V0_SANDBOX_URL ? [process.env.V0_SANDBOX_URL] : []),
        ]
      : []),
    ...(process.env.NODE_ENV === 'production'
      ? [
          ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
          // Stable per-branch preview address (project-git-branch-team.vercel.app).
          ...(process.env.VERCEL_BRANCH_URL ? [`https://${process.env.VERCEL_BRANCH_URL}`] : []),
          ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
            ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
            : []),
        ]
      : []),
  ],
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  ...(process.env.NODE_ENV === 'development'
    ? {
        advanced: {
          // Required by the cross-site v0 preview iframe. Without these
          // attributes, login succeeds but the next request appears signed out.
          defaultCookieAttributes: {
            sameSite: 'none' as const,
            secure: true,
          },
        },
      }
    : {}),
})

export async function getSession() {
  const { headers } = await import('next/headers')
  return auth.api.getSession({ headers: await headers() })
}
