import { BookOpen } from 'lucide-react'
import { previewUrl } from '@/lib/onboarding/manuals'

export function ManualViewer({ id, title }: { id: string; title: string }) {
  return (
    <section aria-labelledby={`manual-${id}`} className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <BookOpen className="h-5 w-5 text-gold" aria-hidden="true" />
        <h2 id={`manual-${id}`} className="font-serif text-xl font-bold text-foreground">
          Full training manual
        </h2>
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">
        For review and job reference only. Do not download, copy, or share it outside CRS.
      </p>
      <iframe
        src={previewUrl(id)}
        title={`${title} full manual`}
        className="h-[75vh] min-h-96 w-full border border-border bg-card"
        allow="autoplay"
        referrerPolicy="no-referrer"
        loading="lazy"
      />
    </section>
  )
}
