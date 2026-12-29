"use client"

import Image from "next/image"
import { X } from "lucide-react"
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

const SRC = "/team/carlos-castro-profile-v2.jpg"
const ALT = "Carlos Castro, founder and CEO of Controlled Risk Services"

export function FounderPhoto() {
  return (
    <Dialog>
      <DialogTrigger
        className="group relative w-24 h-24 shrink-0 overflow-hidden border-2 border-[#d4a955] cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a955] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a1628]"
        aria-label="Enlarge photo of Carlos Castro"
      >
        <Image src={SRC} alt={ALT} fill sizes="96px" className="object-cover transition-transform duration-300 group-hover:scale-105" />
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="max-w-[min(90vw,640px)] sm:max-w-[min(90vw,640px)] p-0 gap-0 overflow-hidden border-2 border-[#d4a955] bg-[#0a1628]"
      >
        <DialogTitle className="sr-only">Carlos Castro, Founder &amp; CEO</DialogTitle>
        <DialogClose
          aria-label="Close photo"
          className="absolute top-3 right-3 z-10 flex size-9 items-center justify-center bg-[#0a1628]/85 text-[#f0f4f8] border border-[#d4a955] transition-colors hover:bg-[#c41e3a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a955]"
        >
          <X className="size-5" aria-hidden="true" />
        </DialogClose>
        <div className="relative w-full aspect-square">
          <Image src={SRC} alt={ALT} fill sizes="(max-width: 768px) 90vw, 640px" className="object-cover" priority />
        </div>
        <div className="px-5 py-4">
          <p className="text-lg font-bold text-[#f0f4f8]">Carlos Castro</p>
          <p className="text-xs font-semibold tracking-widest text-[#d4a955]">FOUNDER &amp; CEO</p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
