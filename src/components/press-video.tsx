"use client"

import Image from "next/image"
import { useState } from "react"

/**
 * El video de prensa, que no carga hasta que lo pedís.
 *
 * El iframe de YouTube estaba siempre: ~400KB de terceros, una cookie que Chrome
 * reporta en el panel de Issues (y que baja best-practices a 96) y trabajo de
 * hilo principal en una página donde el video casi nunca se mira. Acá hasta el
 * click no hay iframe: sólo su miniatura, que se sirve desde acá y no desde YouTube.
 *
 * El botón de play es la pelota del libro: viene por encima del video y para en el
 * `data-ball`. Con el video andando se va atrás (`book.css`).
 */
export function PressVideo({
  videoId,
  title,
  poster,
  playLabel,
}: {
  videoId: string
  title: string
  poster?: string
  playLabel: string
}) {
  const [playing, setPlaying] = useState(false)

  return (
    <div data-piece="all" className="relative mx-auto aspect-video w-full max-w-[620px] overflow-hidden bg-[#EFEDEA]">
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
          aria-label={`${playLabel}: ${title}`}
          className="absolute inset-0 flex items-center justify-center"
        >
          {poster ? <Image src={poster} alt="" fill sizes="(max-width: 1023px) 100vw, 620px" className="object-cover" /> : null}
          <span data-ball="over" className="relative h-[108px] w-[108px]" />
        </button>
      )}
    </div>
  )
}
