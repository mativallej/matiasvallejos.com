"use client"

import { useState } from "react"

/**
 * El video de prensa, que no carga hasta que lo pedís.
 *
 * El iframe de YouTube estaba siempre: ~400KB de terceros, una cookie que Chrome
 * reporta en el panel de Issues (y que baja best-practices a 96) y trabajo de
 * hilo principal en una página donde el video casi nunca se mira. Acá hasta el
 * click no hay iframe: sólo un botón sobre el mismo panel.
 */
export function PressVideo({
  videoId,
  title,
  playLabel,
}: {
  videoId: string
  title: string
  playLabel: string
}) {
  const [playing, setPlaying] = useState(false)

  return (
    <div className="relative mx-auto aspect-video w-full max-w-[620px] overflow-hidden bg-[#EFEDEA]">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0&autoplay=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 flex flex-col items-center justify-center gap-5 px-8 text-center transition-colors duration-300 hover:bg-[#E7E4E0]"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#12100E]/20 transition-colors duration-300 group-hover:border-[#12100E]/50">
            <span
              aria-hidden="true"
              className="ml-[3px] border-y-[9px] border-l-[14px] border-y-transparent border-l-[#12100E]"
            />
          </span>
          <span className="max-w-[46ch] font-serif text-[17px] leading-snug text-[#12100E] md:text-[20px]">
            {title}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B6560] transition-colors duration-200 group-hover:text-[#12100E]">
            {playLabel}
          </span>
        </button>
      )}
    </div>
  )
}
