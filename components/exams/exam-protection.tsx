'use client'

import { useEffect, useState } from 'react'

const BLOCKED_KEYS = new Set(['s', 'p', 'c', 'x', 'a', 'u'])

export function ExamProtection({ email, children }: { email: string; children: React.ReactNode }) {
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    const warn = (message: string) => {
      setNotice(message)
      window.setTimeout(() => setNotice(null), 2500)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase()
      const devtools = e.key === 'F12' || ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c'].includes(key))
      if (((e.ctrlKey || e.metaKey) && BLOCKED_KEYS.has(key)) || devtools) {
        const target = e.target as HTMLElement | null
        if (key === 'a' && target?.closest('input, textarea')) return
        e.preventDefault()
        warn('Practice exams can be taken online only. Saving, copying, and printing are turned off.')
      }
    }
    const onBeforePrint = () => warn('Printing practice exams is turned off.')
    window.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('beforeprint', onBeforePrint)
    return () => {
      window.removeEventListener('keydown', onKeyDown, true)
      window.removeEventListener('beforeprint', onBeforePrint)
    }
  }, [])

  const block = (e: React.SyntheticEvent) => e.preventDefault()
  const stamp = `${email} · CRS confidential`

  return (
    <div
      className="exam-protected relative select-none"
      onCopy={block}
      onCut={block}
      onPaste={block}
      onContextMenu={block}
      onDragStart={block}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        <div className="flex h-full w-full flex-wrap content-start gap-x-24 gap-y-28 p-8 opacity-[0.06]">
          {Array.from({ length: 120 }, (_, i) => (
            <span key={i} className="-rotate-[24deg] whitespace-nowrap font-mono text-sm text-foreground">
              {stamp}
            </span>
          ))}
        </div>
      </div>
      {children}
      {notice && (
        <p
          role="status"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 border border-gold bg-card px-4 py-3 text-sm text-foreground"
        >
          {notice}
        </p>
      )}
    </div>
  )
}
