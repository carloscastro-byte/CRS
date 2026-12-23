'use client'

import { useState } from 'react'
import QRCode from 'qrcode'
import { Download, QrCode } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

export function CertQrDialog({ code, title, traineeName }: { code: string; title: string; traineeName: string }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null)
  const [url, setUrl] = useState('')

  const handleOpenChange = async (open: boolean) => {
    if (!open || dataUrl) return
    const verifyUrl = `${window.location.origin}/verify/${code}`
    setUrl(verifyUrl)
    setDataUrl(
      await QRCode.toDataURL(verifyUrl, {
        width: 480,
        margin: 2,
        color: { dark: '#0a1628', light: '#ffffff' },
      }),
    )
  }

  return (
    <Dialog onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 bg-transparent">
          <QrCode className="h-4 w-4" aria-hidden="true" />
          QR
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{traineeName}</DialogTitle>
          <DialogDescription>{title}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center gap-4">
          {dataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={dataUrl || '/placeholder.svg'}
              alt={`QR code to verify ${traineeName}'s ${title} certification`}
              width={240}
              height={240}
              className="h-60 w-60"
            />
          ) : (
            <div className="h-60 w-60 animate-pulse bg-muted" aria-hidden="true" />
          )}
          <p className="break-all text-center font-mono text-xs text-muted-foreground">{url}</p>
          {dataUrl && (
            <Button asChild className="w-full gap-2">
              <a href={dataUrl} download={`crs-${code}.png`}>
                <Download className="h-4 w-4" aria-hidden="true" />
                Download for badge or hard hat sticker
              </a>
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
