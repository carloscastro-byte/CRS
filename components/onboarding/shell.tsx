import Link from 'next/link'
import type { ReactNode } from 'react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { SignOutButton } from '@/components/training/sign-out-button'

export function Shell({ eyebrow, title, children, wide }: { eyebrow: string; title: string; children: ReactNode; wide?: boolean }) {
  return (
    <>
      <Header />
      <main className={`mx-auto flex w-full flex-col gap-8 px-4 pb-20 pt-28 lg:pt-32 ${wide ? 'max-w-6xl' : 'max-w-3xl'}`}>
        <div className="flex flex-col gap-2">
          <span className="font-mono text-xs tracking-[0.3em] text-gold">{eyebrow}</span>
          <h1 className="font-serif text-3xl font-bold text-foreground text-balance md:text-4xl">{title}</h1>
        </div>
        {children}
      </main>
      <Footer />
    </>
  )
}

export function Notice({ title, children, signIn, signOut }: { title: string; children: ReactNode; signIn?: string; signOut?: boolean }) {
  return (
    <section className="flex flex-col items-start gap-4 border border-border bg-card p-6">
      <h2 className="font-serif text-2xl font-bold text-foreground">{title}</h2>
      <div className="text-sm leading-relaxed text-muted-foreground">{children}</div>
      {signIn && (
        <Button asChild className="h-12">
          <Link href={`/sign-in?next=${encodeURIComponent(signIn)}`}>Sign in</Link>
        </Button>
      )}
      {signOut && <SignOutButton />}
    </section>
  )
}

const LABEL: Record<string, [string, string]> = {
  approved: ['Approved', 'text-success'],
  submitted: ['Submitted', 'text-gold'],
  returned: ['Needs a fix', 'text-foreground bg-accent px-2 py-0.5'],
  started: ['In progress', 'text-foreground'],
  none: ['Not started', 'text-muted-foreground'],
}
export function Status({ value }: { value?: string }) {
  const [label, cls] = LABEL[value ?? 'none'] ?? LABEL.none
  return <span className={`shrink-0 whitespace-nowrap text-xs font-semibold ${cls}`}>{label}</span>
}
