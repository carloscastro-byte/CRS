'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Camera, CameraOff } from 'lucide-react'
import type { Html5Qrcode } from 'html5-qrcode'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const READER_ID = 'crs-qr-reader'

function extractCode(raw: string) {
  const text = raw.trim()
  const match = text.match(/\/verify\/([A-Za-z0-9_-]+)/)
  if (match) return match[1]
  return /^[A-Za-z0-9_-]{4,64}$/.test(text) ? text : null
}

export function QrScanner() {
  const router = useRouter()
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const stop = async () => {
    const scanner = scannerRef.current
    scannerRef.current = null
    setScanning(false)
    if (scanner?.isScanning) await scanner.stop().catch(() => {})
  }

  useEffect(() => {
    return () => {
      const scanner = scannerRef.current
      if (scanner?.isScanning) scanner.stop().catch(() => {})
    }
  }, [])

  const go = (code: string) => router.push(`/verify/${code}`)

  const start = async () => {
    setError(null)
    const { Html5Qrcode } = await import('html5-qrcode')
    const scanner = new Html5Qrcode(READER_ID)
    scannerRef.current = scanner
    setScanning(true)
    try {
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        async (decoded) => {
          const code = extractCode(decoded)
          if (!code) {
            setError('That QR code is not a CRS training record.')
            return
          }
          await stop()
          go(code)
        },
        () => {},
      )
    } catch {
      setScanning(false)
      scannerRef.current = null
      setError('Camera unavailable. Allow camera access or enter the code below.')
    }
  }

  const handleManual = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const code = extractCode(String(new FormData(e.currentTarget).get('code') ?? ''))
    if (!code) {
      setError('Enter the code printed under the QR, or paste the full link.')
      return
    }
    go(code)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden border-2 border-gold bg-card">
        <div id={READER_ID} className="h-full w-full [&_video]:h-full [&_video]:w-full [&_video]:object-cover" />
        {!scanning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
            <Camera className="h-10 w-10 text-gold" aria-hidden="true" />
            <p className="text-sm text-muted-foreground text-pretty">
              Point your phone camera at the QR on a worker&apos;s badge, hard hat, or card.
            </p>
          </div>
        )}
      </div>

      {scanning ? (
        <Button variant="outline" onClick={stop} className="h-12 gap-2 bg-transparent">
          <CameraOff className="h-5 w-5" aria-hidden="true" />
          Stop camera
        </Button>
      ) : (
        <Button onClick={start} className="h-12 gap-2">
          <Camera className="h-5 w-5" aria-hidden="true" />
          Start scanning
        </Button>
      )}

      {error && (
        <p role="alert" className="text-sm text-accent">
          {error}
        </p>
      )}

      <form onSubmit={handleManual} className="flex flex-col gap-2">
        <Label htmlFor="code">Or enter the verification code</Label>
        <div className="flex gap-2">
          <Input id="code" name="code" autoCapitalize="off" autoComplete="off" spellCheck={false} className="h-11 font-mono" />
          <Button type="submit" variant="secondary" className="h-11">
            Verify
          </Button>
        </div>
      </form>
    </div>
  )
}
