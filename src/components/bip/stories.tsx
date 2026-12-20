"use client"

import { Children, useCallback, useEffect, useRef, useState } from "react"
import type { Stage, StageData } from "./stage3d"

/**
 * /building-in-public: stories en el teléfono, una página en desktop. Es el mismo HTML;
 * cambia el CSS.
 *
 * - **En el teléfono, se navega como Instagram:** tocar a la derecha avanza, a la
 *   izquierda vuelve, deslizar también; mantener apretado pausa. Avanzan solas con su
 *   barra de progreso, salvo con `prefers-reduced-motion`, y se pueden pausar con el
 *   botón (WCAG 2.2.2: lo que se mueve solo se puede parar).
 * - **En desktop no hay stories:** cada frente es una sección, uno debajo del otro, y
 *   se baja con el scroll. Nada avanza solo y los #anclas son anclas.
 * - **El 3D llega después.** three.js se pide recién cuando hace falta una escena;
 *   hasta entonces, y sin WebGL o con movimiento reducido, cada frente muestra su
 *   gráfico SVG. Todo el texto está en el HTML: las escenas solo dibujan.
 */

export type StoriesLabels = {
  region: string
  pause: string
  play: string
}

const HOLD_MS = 220
const DESK = "(min-width: 768px)"

export function Stories({
  children,
  durations,
  labels,
  stage,
}: {
  children: React.ReactNode
  /** Milisegundos de cada historia; 0 = no avanza sola. */
  durations: number[]
  labels: StoriesLabels
  stage: StageData
}) {
  const count = Children.count(children)
  const frameRef = useRef<HTMLDivElement>(null)
  const deckRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stageRef = useRef<Stage | null>(null)
  const stageData = useRef(stage)
  const activeRef = useRef(0)
  const [active, setActive] = useState(0)
  /** Desktop: la página se lee con scroll, sin stories. */
  const [desk, setDesk] = useState(false)
  const deskRef = useRef(false)
  const [motion, setMotion] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const [held, setHeld] = useState(false)
  const [offscreen, setOffscreen] = useState(false)
  const [tabHidden, setTabHidden] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [gl, setGl] = useState(false)
  const [replays, setReplays] = useState(0)
  const hold = useRef<{ timer: number; fired: boolean }>({ timer: 0, fired: false })

  const reduced = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false

  const go = useCallback(
    (i: number) => {
      const deck = deckRef.current
      if (!deck) return
      const n = Math.max(0, Math.min(count - 1, i))
      deck.scrollTo({ left: n * deck.clientWidth, behavior: reduced() ? "auto" : "smooth" })
    },
    [count],
  )

  useEffect(() => {
    const mq = window.matchMedia(DESK)
    const sync = () => {
      deskRef.current = mq.matches
      setDesk(mq.matches)
    }
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])

  // Cuál historia está a la vista, y entrar directo a la de un #ancla.
  useEffect(() => {
    setMotion(!reduced())
    const deck = deckRef.current
    if (!deck) return
    const slides = Array.from(deck.children) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(slides.indexOf(e.target as HTMLElement))
      },
      { root: deck, threshold: 0.6 },
    )
    slides.forEach((s) => io.observe(s))
    const id = decodeURIComponent(window.location.hash.slice(1))
    const start = id ? slides.findIndex((s) => s.id === id) : -1
    if (start > 0) deck.scrollLeft = start * deck.clientWidth
    return () => io.disconnect()
  }, [])

  // Pausas que no decide el usuario: el mazo fuera de pantalla, otra pestaña, la hoja
  // de compartir abierta.
  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return
    const io = new IntersectionObserver(([e]) => setOffscreen(!e.isIntersecting), { threshold: 0.4 })
    io.observe(frame)
    const vis = () => setTabHidden(document.hidden)
    const share = (e: Event) => setSharing(!!(e as CustomEvent<boolean>).detail)
    // El play de una historia reinicia su barra: hay que darle tiempo a verlo.
    const replay = () => setReplays((n) => n + 1)
    document.addEventListener("visibilitychange", vis)
    window.addEventListener("bip:share", share)
    window.addEventListener("bip:replay", replay)
    window.addEventListener("bip:project", replay)
    return () => {
      io.disconnect()
      document.removeEventListener("visibilitychange", vis)
      window.removeEventListener("bip:share", share)
      window.removeEventListener("bip:replay", replay)
      window.removeEventListener("bip:project", replay)
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (deskRef.current || sharing || e.metaKey || e.ctrlKey || e.altKey) return
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA") return
      if (e.key === "ArrowRight") go(activeRef.current + 1)
      if (e.key === "ArrowLeft") go(activeRef.current - 1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [go, sharing])

  // three.js, recién cuando hace falta una escena: la portada solo tiene polvo de
  // fondo, y cargarlo de entrada le costaba a la primera pantalla ~750 ms de hilo
  // principal bloqueado en Lighthouse móvil. Se pide al primer gesto (tocar, deslizar,
  // scroll, una tecla) o cuando una escena que no es la de la portada está por entrar
  // en pantalla —en desktop, la de Tegu ya asoma debajo de la card—.
  useEffect(() => {
    if (reduced()) return
    const deck = deckRef.current
    if (!deck) return
    let cancelled = false
    let started = false
    const opts = { capture: true, passive: true } as const
    const gestures = ["pointerdown", "touchstart", "keydown", "wheel", "scroll"] as const
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && start(), {
      rootMargin: "25% 0px",
    })
    const stop = () => {
      io.disconnect()
      gestures.forEach((g) => document.removeEventListener(g, start, opts))
    }
    function start() {
      if (started) return
      started = true
      stop()
      import("./stage3d")
        .then(({ createStage }) => {
          const canvas = canvasRef.current
          if (cancelled || !canvas) return
          const s = createStage(canvas, deck!, stageData.current)
          if (!s) return
          stageRef.current = s
          setGl(true)
        })
        .catch(() => {})
    }
    gestures.forEach((g) => document.addEventListener(g, start, opts))
    deck.querySelectorAll('[data-stage]:not([data-scene="dust"])').forEach((el) => io.observe(el))
    return () => {
      cancelled = true
      stop()
      stageRef.current?.dispose()
      stageRef.current = null
    }
  }, [])

  useEffect(() => {
    activeRef.current = active
  }, [active])

  const auto = motion && !desk
  const running = auto && !userPaused && !held && !offscreen && !tabHidden && !sharing

  // Tocar: los enlaces a otra historia (#ancla) la abren; el resto del mazo navega
  // por mitades, como Instagram. Mantener apretado pausa y no cuenta como toque.
  const onClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (deskRef.current) return
    if (hold.current.fired) {
      hold.current.fired = false
      return
    }
    const target = e.target as HTMLElement
    const a = target.closest("a")
    if (a) {
      const href = a.getAttribute("href") ?? ""
      if (href.startsWith("#")) {
        const slides = Array.from(deckRef.current?.children ?? []) as HTMLElement[]
        const i = slides.findIndex((s) => s.id === href.slice(1))
        if (i >= 0) {
          e.preventDefault()
          go(i)
        }
      }
      return
    }
    if (target.closest("button, input, [role=dialog]")) return
    if (window.getSelection()?.toString()) return
    const r = e.currentTarget.getBoundingClientRect()
    go(e.clientX - r.left < r.width * 0.3 ? activeRef.current - 1 : activeRef.current + 1)
  }
  const onPointerDown = (e: React.PointerEvent) => {
    if (deskRef.current || (e.target as HTMLElement).closest("a, button, [role=dialog]")) return
    window.clearTimeout(hold.current.timer)
    hold.current.fired = false
    hold.current.timer = window.setTimeout(() => {
      hold.current.fired = true
      setHeld(true)
    }, HOLD_MS)
  }
  const onPointerEnd = () => {
    window.clearTimeout(hold.current.timer)
    setHeld(false)
  }

  return (
    <div className="relative mx-auto w-full md:max-w-[1080px] md:px-8">
      <div
        ref={frameRef}
        data-gl={gl ? "on" : "off"}
        className="relative h-[calc(100svh-3rem)] min-h-[560px] overflow-hidden bg-[#0C0A09] md:h-auto md:min-h-0 md:overflow-visible md:bg-transparent"
      >
        {/* En el teléfono, detrás de la historia; en desktop, fija sobre la ventana: el
            motor dibuja cada escena en el lugar de su recuadro. */}
        <canvas
          ref={canvasRef}
          aria-hidden
          className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-700 md:fixed md:h-screen md:w-screen ${gl ? "opacity-100" : "opacity-0"}`}
        />

        <div
          ref={deckRef}
          role={desk ? undefined : "region"}
          aria-roledescription={desk ? undefined : "carousel"}
          aria-label={desk ? undefined : labels.region}
          onClick={onClick}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onPointerLeave={onPointerEnd}
          onContextMenu={(e) => held && e.preventDefault()}
          className="story-deck relative z-[1] flex h-full select-none snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain md:block md:h-auto md:select-auto md:snap-none md:overflow-visible"
        >
          {children}
        </div>

        {/* Las barras de progreso y la pausa, encima de todas las historias. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[2] flex items-center gap-2 px-3 pt-2 md:hidden">
          <div className="flex flex-1 gap-1" aria-hidden>
            {Array.from({ length: count }, (_, i) => {
              const timed = auto && (durations[i] ?? 0) > 0
              const style: React.CSSProperties =
                i < active || (i === active && !timed)
                  ? { transform: "scaleX(1)" }
                  : i > active
                    ? { transform: "scaleX(0)" }
                    : {
                        animation: `story-fill ${durations[i]}ms linear forwards`,
                        animationPlayState: running ? "running" : "paused",
                      }
              return (
                <div key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/20">
                  <div
                    key={i === active ? `on-${active}-${replays}` : `off-${i}`}
                    className="h-full origin-left rounded-full bg-[#FAFAF9]"
                    style={style}
                    onAnimationEnd={i === active ? () => go(active + 1) : undefined}
                  />
                </div>
              )
            })}
          </div>
          {auto && (
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-label={userPaused ? labels.play : labels.pause}
              aria-pressed={userPaused}
              className="pointer-events-auto -my-2 -mr-1.5 flex h-8 w-8 items-center justify-center rounded-full text-[#D6D3D1] transition-colors hover:text-white"
            >
              <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden className="fill-current">
                {userPaused ? <path d="M2.5 1.2v9.6L10.5 6z" /> : <path d="M2 1h3v10H2zM7 1h3v10H7z" />}
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
