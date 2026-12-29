'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Camera, RotateCcw, ScanLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  shape: 'card' | 'page'
  onCapture: (file: File) => void
}

const CARD_RATIO = 85.6 / 53.98
const PAGE_RATIO = 8.5 / 11

export function DocumentScanner({ open, onOpenChange, title, shape, onCapture }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const guideRef = useRef<HTMLDivElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [preview, setPreview] = useState<{ url: string; blob: Blob } | null>(null)
  const ratio = shape === 'card' ? CARD_RATIO : PAGE_RATIO

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }, [])

  const start = useCallback(async () => {
    setError(null)
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('This browser cannot open the camera. Use "Choose a file" instead.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play().catch(() => {})
      }
    } catch {
      setError('Camera access was blocked. Allow camera permission, or use "Choose a file" instead.')
    }
  }, [])

  useEffect(() => {
    if (open && !preview) start()
    if (!open) {
      stop()
      setPreview((p) => {
        if (p) URL.revokeObjectURL(p.url)
        return null
      })
    }
    return stop
  }, [open, preview, start, stop])

  const capture = () => {
    const video = videoRef.current
    if (!video || !video.videoWidth) return
    const vw = video.videoWidth
    const vh = video.videoHeight
    // Save what the guide frame shows, plus a small margin. The video is drawn with object-cover.
    const box = video.getBoundingClientRect()
    const frame = guideRef.current?.getBoundingClientRect()
    if (!frame) return
    const zoom = Math.max(box.width / vw, box.height / vh)
    const cw = Math.min(vw, (frame.width * 1.06) / zoom)
    const ch = Math.min(vh, (frame.height * 1.06) / zoom)
    const sx = (vw - cw) / 2
    const sy = (vh - ch) / 2
    const scale = Math.min(1, 1800 / Math.max(cw, ch))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(cw * scale)
    canvas.height = Math.round(ch * scale)
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.filter = 'contrast(1.15) brightness(1.05)'
    ctx.drawImage(video, sx, sy, cw, ch, 0, 0, canvas.width, canvas.height)
    canvas.toBlob(
      (blob) => {
        if (!blob) return
        stop()
        setPreview({ url: URL.createObjectURL(blob), blob })
      },
      'image/jpeg',
      0.9,
    )
  }

  const retake = () => {
    if (preview) URL.revokeObjectURL(preview.url)
    setPreview(null)
  }

  const usePhoto = () => {
    if (!preview) return
    const name = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-scan-${Date.now()}.jpg`
    onCapture(new File([preview.blob], name, { type: 'image/jpeg' }))
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ScanLine className="h-5 w-5 text-gold" aria-hidden="true" />
            Scan {title}
          </DialogTitle>
          <DialogDescription>
            Place the document on a dark, flat surface, line it up inside the frame, and avoid glare.
          </DialogDescription>
        </DialogHeader>

        <div className={`relative flex ${shape === 'card' ? 'aspect-[4/3]' : 'mx-auto aspect-[3/4] max-h-[60svh]'} w-full items-center justify-center overflow-hidden bg-background`}>
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview.url} alt={`Scanned ${title}`} className="max-h-full max-w-full object-contain" />
          ) : (
            <>
              <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
              <div
                ref={guideRef}
                aria-hidden="true"
                className="pointer-events-none absolute border-2 border-gold shadow-[0_0_0_9999px_rgba(10,22,40,0.55)]"
                style={{ width: '88%', aspectRatio: String(ratio) }}
              />
            </>
          )}
          {error && !preview && (
            <p className="absolute inset-x-4 text-center text-sm text-foreground">{error}</p>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          {preview ? (
            <>
              <Button type="button" variant="ghost" onClick={retake}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Retake
              </Button>
              <Button type="button" onClick={usePhoto}>
                Use this scan
              </Button>
            </>
          ) : (
            <Button type="button" onClick={capture} disabled={Boolean(error)}>
              <Camera className="h-4 w-4" aria-hidden="true" />
              Capture
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
