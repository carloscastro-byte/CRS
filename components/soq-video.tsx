"use client"

import { useRef, useState } from "react"
import { Play, RotateCcw } from "lucide-react"

export function SoqVideo() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [state, setState] = useState<"idle" | "playing" | "ended">("idle")

  const play = () => {
    const video = videoRef.current
    if (!video) return
    video.currentTime = 0
    video.play()
    setState("playing")
  }

  return (
    <div className="relative w-full border-2 border-[#d4a955] bg-[#0f2140] shadow-2xl">
      <video
        ref={videoRef}
        src="/videos/crs-data-center-soq.mp4"
        poster="/videos/crs-data-center-soq-poster.jpg"
        preload="none"
        playsInline
        controls={state === "playing"}
        onEnded={() => setState("ended")}
        className="block w-full aspect-video object-cover"
      />
      {state !== "playing" && (
        <button
          type="button"
          onClick={play}
          aria-label={
            state === "ended"
              ? "Watch the data center statement of qualifications again"
              : "Play the data center statement of qualifications video"
          }
          className="group absolute inset-0 flex flex-col items-center justify-end gap-3 pb-10 bg-gradient-to-t from-[#0a1628]/90 via-[#0a1628]/10 to-transparent"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#c41e3a] text-white shadow-lg transition-transform group-hover:scale-110">
            {state === "ended" ? <RotateCcw className="h-7 w-7" /> : <Play className="h-7 w-7 translate-x-0.5 fill-white" />}
          </span>
          <span className="text-xs font-semibold tracking-widest text-[#f0f4f8]">
            {state === "ended" ? "WATCH AGAIN" : "PLAY VIDEO · 0:38"}
          </span>
        </button>
      )}
    </div>
  )
}
