import Link from 'next/link'
import { getSession } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { AcceptInvite } from '@/components/onboarding/hire-forms'
import { Notice, Shell } from '@/components/onboarding/shell'
import { encryptionReady, sha256 } from '@/lib/onboarding/crypto'
import { q } from '@/lib/onboarding/store'

export const metadata = { title: 'Invitation', robots: { index: false, follow: false } }

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const [inv] = encryptionReady()
    ? await q<{ kind: string; name: string; email: string }>(
        'SELECT kind, name, email FROM onboarding_invites WHERE token_hash = $1 AND accepted_at IS NULL AND expires_at > now()',
        [sha256(token)],
      )
    : []
  if (!inv)
    return (
      <Shell eyebrow="EMPLOYEE PORTAL" title="CRS onboarding">
        <Notice title="This invitation is no longer active" signIn="/onboarding">
          It expired or was already used. If you already created your account, sign in. Otherwise ask CRS for a new link.
        </Notice>
      </Shell>
    )
  const user = (await getSession())?.user
  const match = user?.email.toLowerCase() === inv.email.toLowerCase()
  const next = `?next=${encodeURIComponent(`/onboarding/invite/${token}`)}`
  return (
    <Shell eyebrow="EMPLOYEE PORTAL" title={`Welcome to CRS, ${inv.name.split(' ')[0]}`}>
      {match ? (
        <section className="flex flex-col gap-4 border border-border bg-card p-6">
          <p className="text-sm leading-relaxed text-muted-foreground">
            {inv.kind === 'hr'
              ? 'Accept to open the HR area, where you can invite new hires and review their files.'
              : 'You will read and sign your documents, upload your tax form and ID, and complete your required training here.'}
          </p>
          <AcceptInvite token={token} />
        </section>
      ) : user ? (
        <Notice title="Different account" signOut>
          This invitation is for {inv.email}. You are signed in as {user.email}. Sign out, then open the invitation link again.
        </Notice>
      ) : (
        <section className="flex flex-col gap-4 border border-border bg-card p-6">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Create your account with <strong className="text-foreground">{inv.email}</strong>, the address this invitation was sent to.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild className="h-12">
              <Link href={`/sign-up${next}`}>Create account</Link>
            </Button>
            <Button asChild variant="outline" className="h-12">
              <Link href={`/sign-in${next}`}>I have an account</Link>
            </Button>
          </div>
        </section>
      )}
    </Shell>
  )
}
