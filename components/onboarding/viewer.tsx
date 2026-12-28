'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { post } from './api'
import { Bar } from './bar'

type Props = { fileId: string; itemKey: string; pages: number; initial: number[]; title: string; onViewed: (n: number) => void }

/** Scrolling document reader. Pages count as read once they are drawn and at least half on screen. */
export function Viewer({ fileId, itemKey, pages, initial, title, onViewed }: Props) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [current, setCurrent] = useState(1)
  const [count, setCount] = useState(new Set(initial).size)
  const box = useRef<HTMLDivElement>(null)
  const seen = useRef(new Set(initial))
  const pending = useRef(new Set<number>())
  const saving = useRef(false)

  const flush = useCallback(async () => {
    if (saving.current || !pending.current.size) return
    saving.current = true
    const batch = [...pending.current]
    pending.current.clear()
    const r = await post('hire', { action: 'progress', key: itemKey, fileId, pages: batch })
    saving.current = false
    // onViewed reports only pages the server has stored, so the sign button never opens early.
    if (r.ok) {
      setCount(seen.current.size - pending.current.size)
      onViewed(seen.current.size - pending.current.size)
      if (pending.current.size) void flush()
    } else {
      batch.forEach((p) => pending.current.add(p))
      setError(r.message ?? 'Your progress could not be saved.')
      setTimeout(() => void flush(), 4000)
    }
    if (r.ok) setError(null)
  }, [fileId, itemKey, onViewed])

  const markSeen = useCallback(
    (n: number) => {
      setCurrent(n)
      if (seen.current.has(n)) return
      seen.current.add(n)
      pending.current.add(n)
      void flush()
    },
    [flush],
  )

  useEffect(() => {
    let dead = false
    let doc: PDFDocumentProxy | null = null
    ;(async () => {
      try {
        const lib = await import('pdfjs-dist/legacy/build/pdf.mjs')
        lib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/legacy/build/pdf.worker.min.mjs', import.meta.url).toString()
        doc = await lib.getDocument({ url: `/api/onboarding/file/${fileId}`, disableRange: true, disableStream: true }).promise
        if (dead) return void doc.loadingTask.destroy()
        setError(null)
        setPdf(doc)
      } catch {
        if (!dead) setError('The document did not load.')
      }
    })()
    return () => {
      dead = true
      void doc?.loadingTask.destroy()
    }
  }, [fileId, attempt])

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
        <span aria-live="polite" className="tabular-nums">
          Page {current} of {pages}. {count >= pages ? 'All pages read.' : `${count} read.`}
        </span>
        <a href={`/api/onboarding/file/${fileId}`} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-foreground">
          Open full size
        </a>
      </div>
      <Bar value={count} max={pages} label={`${title}: pages read`} />
      {error && (
        <p role="alert" className="text-sm text-foreground">
          {error}{' '}
          {!pdf && (
            <button type="button" className="underline underline-offset-4" onClick={() => setAttempt((a) => a + 1)}>
              Try again
            </button>
          )}
        </p>
      )}
      <div
        ref={box}
        tabIndex={0}
        role="region"
        aria-label={title}
        className="flex h-[70svh] flex-col gap-3 overflow-y-auto border border-border bg-[#081020] p-2 focus-visible:outline-2 focus-visible:outline-gold"
      >
        {pdf
          ? Array.from({ length: pages }, (_, i) => <Page key={i} pdf={pdf} n={i + 1} root={box} onSeen={markSeen} />)
          : !error && <p className="p-6 text-sm text-muted-foreground">Loading document...</p>}
      </div>
    </div>
  )
}

function Page({ pdf, n, root, onSeen }: { pdf: PDFDocumentProxy; n: number; root: React.RefObject<HTMLDivElement | null>; onSeen: (n: number) => void }) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [near, setNear] = useState(false)
  const [drawn, setDrawn] = useState(false)
  const [ratio, setRatio] = useState(1.3)

  useEffect(() => {
    let dead = false
    void pdf.getPage(n).then((p) => {
      const v = p.getViewport({ scale: 1 })
      if (!dead) setRatio(v.height / v.width)
    })
    return () => {
      dead = true
    }
  }, [pdf, n])

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { root: root.current, rootMargin: '800px 0px' })
    io.observe(wrap.current!)
    return () => io.disconnect()
  }, [root])

  useEffect(() => {
    if (!near) return
    let dead = false
    let task: { cancel: () => void; promise: Promise<unknown> } | null = null
    void (async () => {
      const page = await pdf.getPage(n)
      const c = canvas.current
      if (dead || !c || !wrap.current) return
      const scale = (wrap.current.clientWidth / page.getViewport({ scale: 1 }).width) * Math.min(window.devicePixelRatio || 1, 2)
      const viewport = page.getViewport({ scale })
      c.width = viewport.width
      c.height = viewport.height
      task = page.render({ canvas: c, viewport })
      try {
        await task.promise
        if (!dead) setDrawn(true)
      } catch {
        // Cancelled because the page scrolled away.
      }
    })()
    return () => {
      dead = true
      task?.cancel()
      setDrawn(false)
      // Free the bitmap: phones run out of canvas memory on the 61-page manual.
      if (canvas.current) canvas.current.width = canvas.current.height = 0
    }
  }, [near, pdf, n])

  useEffect(() => {
    if (!drawn) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const io = new IntersectionObserver(
      ([e]) => {
        clearTimeout(timer)
        const boxH = root.current?.clientHeight ?? 1
        if (e.intersectionRatio >= 0.5 || e.intersectionRect.height >= boxH * 0.5) timer = setTimeout(() => onSeen(n), 600)
      },
      { root: root.current, threshold: [0, 0.25, 0.5, 0.75, 1] },
    )
    io.observe(wrap.current!)
    return () => {
      clearTimeout(timer)
      io.disconnect()
    }
  }, [drawn, n, onSeen, root])

  return (
    <div ref={wrap} className="relative w-full shrink-0 bg-white/5" style={{ aspectRatio: `1 / ${ratio}` }}>
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" role="img" aria-label={`Page ${n}`} />
    </div>
  )
}
