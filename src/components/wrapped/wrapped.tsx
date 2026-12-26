"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { Link } from "@/i18n/navigation"
import { mount } from "./engine"
import { ShareSheet } from "./share-sheet"
import "./wrapped.css"

const SPOTIFY_API = "https://open.spotify.com/embed/iframe-api/v1"

type SpotifyController = { play: () => void; destroy: () => void; addListener: (e: "ready", cb: () => void) => void }
type SpotifyApi = {
  createController: (
    el: HTMLElement,
    options: { uri: string; width: string; height: number },
    cb: (c: SpotifyController) => void,
  ) => void
}

let spotify: Promise<SpotifyApi> | undefined
/** El script de Spotify se baja recién cuando alguien pide música. */
function loadSpotify() {
  spotify ??= new Promise<SpotifyApi>((resolve, reject) => {
    ;(window as unknown as { onSpotifyIframeApiReady: (api: SpotifyApi) => void }).onSpotifyIframeApiReady = resolve
    const s = document.createElement("script")
    s.src = SPOTIFY_API
    s.async = true
    s.onerror = () => {
      spotify = undefined
      reject(new Error("spotify"))
    }
    document.body.append(s)
  })
  return spotify
}

/**
 * El Wrapped a pantalla completa.
 *
 * La canción suena por el **reproductor oficial de Spotify**, visible: es la forma de
 * usarla sin alojar el archivo, que es del sello. Spotify decide si suena entera o el
 * adelanto, según la cuenta de quien escucha.
 */
export function Wrapped({
  slides,
  assets,
  song,
  shareUrl,
}: {
  slides: { key: string; size: [number, number]; content: ReactNode; bottom: ReactNode }[]
  assets: string
  song: string
  shareUrl: string
}) {
  const root = useRef<HTMLElement>(null)
  const player = useRef<HTMLDivElement>(null)
  const [sound, setSound] = useState(false)
  const [sharing, setSharing] = useState(false)

  useEffect(
    () => mount(root.current!, { assets, total: 60, sizes: Object.fromEntries(slides.map((s) => [s.key, s.size])) }),
    // El contenido es fijo: se monta una sola vez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useEffect(() => {
    const box = player.current
    if (!sound || !box) return
    let gone = false
    let controller: SpotifyController | undefined
    const slot = document.createElement("div")
    box.append(slot)
    loadSpotify()
      .then((api) => {
        if (gone) return
        api.createController(slot, { uri: `spotify:track:${song}`, width: "100%", height: 80 }, (c) => {
          controller = c
          c.addListener("ready", () => c.play())
        })
      })
      .catch(() => !gone && setSound(false))
    return () => {
      gone = true
      controller?.destroy()
      box.replaceChildren()
    }
  }, [sound, song])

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
                      <a href={`https://open.spotify.com/track/${song}`} target="_blank" rel="noopener noreferrer">
                        ♪ Bad Dreams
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
              aria-label={sound ? "Sacar la música" : "Poner Bad Dreams, de Teddy Swims"}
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
        {sound && <div ref={player} className="player" />}
      </main>
      {sharing && <ShareSheet assets={assets} url={shareUrl} onClose={closeShare} />}
    </>
  )
}
