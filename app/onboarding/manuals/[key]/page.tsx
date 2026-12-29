import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { ManualViewer } from '@/components/onboarding/manual-viewer'
import { Shell } from '@/components/onboarding/shell'
import { canViewManuals } from '@/lib/onboarding/manual-access'
import { getManual, TRAININGS } from '@/lib/onboarding/manuals'

export const metadata = { title: 'Training manual', robots: { index: false, follow: false } }

export default async function ManualPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params
  const item = TRAININGS.find((t) => t.key === key)
  if (!item) notFound()
  if (!(await canViewManuals())) redirect('/onboarding')
  const id = await getManual(item.key)
  if (!id) notFound()

  return (
    <Shell eyebrow="TRAINING MANUAL" title={item.title} wide>
      <Link href="/onboarding/manuals" className="inline-flex items-center gap-2 self-start text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All manuals
      </Link>
      <ManualViewer id={id} title={item.title} />
    </Shell>
  )
}
