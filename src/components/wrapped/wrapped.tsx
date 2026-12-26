"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { Link } from "@/i18n/navigation"
import { mount } from "./engine"
import { ShareSheet } from "./share-sheet"
import "./wrapped.css"

/** El reproductor oficial de SoundCloud, que se carga recién cuando alguien pide música. */
const playerUrl = (track: string) =>
  `https://w.soundcloud.com/player/?${new URLSearchParams({
    url: track,
    auto_play: "true",
    color: "#fb923c",
    hide_related: "true",
    show_comments: "false",
    show_reposts: "false",
    show_teaser: "false",
    visual: "false",
  })}`

/**
 * El Wrapped a pantalla completa.
 *
 * La canción suena por el **reproductor oficial de SoundCloud**, visible: es la forma de
 * usarla sin alojar el archivo, que no es nuestro.
 */
export function Wrapped({
  slides,
  assets,
  song,
  shareUrl,
}: {
  slides: { key: string; size: [number, number]; content: ReactNode; bottom: ReactNode }[]
  assets: string
  song: { title: string; artist: string; url: string }
  shareUrl: string
}) {
  const root = useRef<HTMLElement>(null)
  const [sound, setSound] = useState(false)
  const [sharing, setSharing] = useState(false)

  useEffect(
    () => mount(root.current!, { assets, total: 60, sizes: Object.fromEntries(slides.map((s) => [s.key, s.size])) }),
    // El contenido es fijo: se monta una sola vez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const closeShare = useCallback(() => setSharing(false), [])

  return (
    <>
      {/* `data-hold`: con la hoja de compartir abierta, las tarjetas esperan. */}
      <main ref={root} lang="es" className={sound ? "wrapped sound" : "wrapped"} data-hold={sharing || undefined}>
        <h1 className="sr-only">Building in public: el 2026 de Matias Vallejos</h1>
        <div id="deck">
          {slides.map((s, i) => (
            <section key={s.key} className="s" data-k={s.key}>
              <div className="in">
                <div className="top">{s.content}</div>
                <div className="ob">
                  <canvas className="obj" width={s.size[0]} height={s.size[1]} aria-hidden="true" />
                </div>
                <div className="bot">
                  {s.bottom}
                  {i === slides.length - 1 && (
                    <div className="act">
                      <button type="button" className="main" onClick={() => setSharing(true)}>
                        Compartir
                      </button>
                      <a href={song.url} target="_blank" rel="noopener noreferrer">
                        ♪ {song.title}
                      </a>
                      <Link href="/">Inicio</Link>
                    </div>
                  )}
                </div>
              </div>
            </section>
          ))}
        </div>
        <div id="hud">
          <div id="bars">
            {slides.map((s) => (
              <i key={s.key}>
                <b />
              </i>
            ))}
          </div>
          <div>
            <button
              type="button"
              id="snd"
              aria-pressed={sound}
              aria-label={sound ? "Sacar la música" : `Poner ${song.title}, de ${song.artist}`}
              onClick={() => setSound((v) => !v)}
            >
              {sound ? "♪ on" : "♪ música"}
            </button>
            <button type="button" id="play" aria-label="Pausar">
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 2h3v12H3zM10 2h3v12h-3z" />
              </svg>
            </button>
          </div>
        </div>
        <button type="button" id="prev" className="side" aria-label="Anterior">
          ←
        </button>
        <button type="button" id="next" className="side" aria-label="Siguiente">
          →
        </button>
        {sound && (
          <div className="player">
            <iframe title={`${song.title}, de ${song.artist}`} src={playerUrl(song.url)} allow="autoplay" />
          </div>
        )}
      </main>
      {sharing && <ShareSheet assets={assets} url={shareUrl} onClose={closeShare} />}
    </>
  )
}
