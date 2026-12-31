"use client"

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { Link } from "@/i18n/navigation"
import { mount } from "./engine"
import { ShareSheet } from "./share-sheet"
import { BUTTON } from "@/components/project-card"
import "@/components/book/map.css"
import "./wrapped.css"

/**
 * El Wrapped es otro libro: las mismas hojas sobre la mesa y el mismo mapa de la home, sólo
 * que se pasan solas. La hoja en la que estás se va llenando en el mapa con el tiempo que
 * le queda. La música se baja recién cuando alguien la pide.
 */
export function Wrapped({
  slides,
  assets,
  music,
  shareUrl,
}: {
  slides: { key: string; size: [number, number]; tag: string; content: ReactNode; bottom: ReactNode }[]
  assets: string
  music: string
  shareUrl: string
}) {
  const root = useRef<HTMLElement>(null)
  const audio = useRef<HTMLAudioElement>(null)
  const [sound, setSound] = useState(false)
  const [sharing, setSharing] = useState(false)

  useEffect(
    () => mount(root.current!, { assets, total: 60, sizes: Object.fromEntries(slides.map((s) => [s.key, s.size])) }),
    // El contenido es fijo: se monta una sola vez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  // El botón sigue a lo que de verdad suena: si el navegador no la deja arrancar, no dice "on".
  const toggleMusic = () => {
    const el = audio.current!
    if (el.paused) el.play().catch(() => setSound(false))
    else el.pause()
  }

  const closeShare = useCallback(() => setSharing(false), [])

  return (
    <>
      {/* `data-hold`: con la hoja de compartir abierta, las tarjetas esperan. */}
      <main ref={root} lang="es" className="wrapped" data-hold={sharing || undefined}>
        <h1 className="sr-only">Building in public: el 2026 de Matias Vallejos</h1>
        <div id="deck">
          {slides.map((s, i) => (
            <section key={s.key} className="s" data-k={s.key}>
              <div className="in">
                <p className="tag">{s.tag}</p>
                <div className="top">{s.content}</div>
                <div className="ob">
                  <canvas className="obj" width={s.size[0]} height={s.size[1]} aria-hidden="true" />
                </div>
                <div className="bot">
                  {s.bottom}
                  {i === slides.length - 1 && (
                    <div className="act">
                      <button type="button" className={BUTTON} onClick={() => setSharing(true)}>
                        Compartir
                      </button>
                      <Link href="/" className={BUTTON}>
                        Inicio
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </section>
          ))}
        </div>
        <header className="bk-top" style={{ "--of": slides.length - 1 } as CSSProperties}>
          <Link href="/" className="bk-home">
            MV
            <span className="sr-only"> — Matias Vallejos, inicio</span>
          </Link>
          <nav id="bars" className="bk-map" aria-label="Las hojas del año">
            {slides.map((s, i) => (
              <button key={s.key} type="button" data-page="" style={{ "--i": i } as CSSProperties} aria-label={s.tag}>
                <i>
                  <b />
                </i>
                <span aria-hidden="true">{s.tag}</span>
              </button>
            ))}
          </nav>
          <div className="ctl">
            <button
              type="button"
              id="snd"
              aria-pressed={sound}
              aria-label={sound ? "Sacar la música" : "Poner música"}
              onClick={toggleMusic}
            >
              ♪
            </button>
            <button type="button" id="play" aria-label="Pausar">
              <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 2h3v12H3zM10 2h3v12h-3z" />
              </svg>
            </button>
          </div>
        </header>
        <button type="button" id="prev" className="side" aria-label="Anterior">
          ←
        </button>
        <button type="button" id="next" className="side" aria-label="Siguiente">
          →
        </button>
        <audio
          ref={audio}
          src={music}
          preload="none"
          loop
          onPlay={() => setSound(true)}
          onPause={() => setSound(false)}
        />
      </main>
      {sharing && <ShareSheet assets={assets} url={shareUrl} onClose={closeShare} />}
    </>
  )
}
