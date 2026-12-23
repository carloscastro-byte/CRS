import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { QrScanner } from '@/components/verify/qr-scanner'

export const metadata = {
  title: 'Verify Training',
  description: 'Scan a CRS training QR code to confirm a worker’s certification status in the field.',
}

export default function VerifyPage() {
  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 pb-16 pt-28 lg:pt-32">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-xs tracking-[0.3em] text-gold">FIELD VERIFICATION</span>
          <h1 className="font-serif text-3xl font-bold text-foreground text-balance">Check a training QR code</h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Confirm a worker&apos;s certification is current before they start work. No account needed to verify.
          </p>
        </div>
        <QrScanner />
      </main>
      <Footer />
    </>
  )
}
