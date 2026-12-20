"use client"

import { useEffect, useRef, useState, type ComponentProps } from "react"
import { Auditorium, Book, RepoSky, Sparkline } from "./viz"

/**
 * Los gráficos de la card, en movimiento.
 *
 * Cada uno es el mismo componente puro de `./viz` llamado con un reloj. El servidor
 * pinta el estado final (`t = null`), así que el dato está en el HTML aunque el JS no
 * corra; acá el reloj arranca en 0 y avanza solo mientras el gráfico se ve.
 *
 * - **Fuera de pantalla, quieto:** el `IntersectionObserver` pausa el `requestAnimationFrame`.
 * - **Volver a verlo lo repite:** en las stories, cada vez que se abre una historia su
 *   gráfico entra de nuevo.
 * - **`prefers-reduced-motion`:** el reloj nunca arranca y queda el estado final.
 * - **Pasar el mouse por el tile** repite la entrada.
 * - **El botón de play** (`PlayButton`) repite todo lo de su historia: manda
 *   `bip:replay` con el id, y lo escuchan el número, el gráfico, el 3D y las stories.
 */

/** El evento que repite la animación de una historia. `detail.id`: el id de la historia. */
export const REPLAY = "bip:replay"

function onReplay(id: string | undefined, fn: () => void) {
  if (!id) return () => {}
  const h = (e: Event) => (e as CustomEvent<{ id: string }>).detail?.id === id && fn()
  window.addEventListener(REPLAY, h)
  return () => window.removeEventListener(REPLAY, h)
}

function useClock(replayId?: string) {
  const ref = useRef<HTMLDivElement>(null)
  const [t, setT] = useState<number | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return

    let raf = 0
    let elapsed = 0
    let last = 0
    let running = false
    const loop = (now: number) => {
      // Un cuadro nunca avanza más de 50 ms: volver de otra pestaña no salta la animación.
      if (last) elapsed += Math.min(0.05, (now - last) / 1000)
      last = now
      setT(elapsed)
      raf = requestAnimationFrame(loop)
    }
    const start = () => {
      if (running) return
      running = true
      last = 0
      raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }

    setT(0)
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!running) elapsed = 0
          start()
        } else stop()
      },
      { threshold: 0.15 },
    )
    io.observe(el)

    const tile = el.closest("a")
    const replay = (e: PointerEvent) => {
      if (e.pointerType === "mouse") elapsed = 0
    }
    tile?.addEventListener("pointerenter", replay)
    const off = onReplay(replayId, () => {
      elapsed = 0
      start()
    })

    return () => {
      io.disconnect()
      stop()
      off()
      tile?.removeEventListener("pointerenter", replay)
    }
  }, [replayId])

  return [ref, t] as const
}

/** Las props del gráfico, sin el reloj, y con el id de la historia que lo repite. */
type Without<P> = Omit<P, "t"> & { replay?: string }

export function LiveSparkline({ replay, ...props }: Without<ComponentProps<typeof Sparkline>>) {
  const [ref, t] = useClock(replay)
  return (
    <div ref={ref} className="w-full">
      <Sparkline {...props} t={t} />
    </div>
  )
}

export function LiveAuditorium({ replay, ...props }: Without<ComponentProps<typeof Auditorium>>) {
  const [ref, t] = useClock(replay)
  return (
    <div ref={ref} className="w-full">
      <Auditorium {...props} t={t} />
    </div>
  )
}

export function LiveRepoSky({ replay, ...props }: Without<ComponentProps<typeof RepoSky>>) {
  const [ref, t] = useClock(replay)
  return (
    <div ref={ref} className="w-full">
      <RepoSky {...props} t={t} />
    </div>
  )
}

export function LiveBook({ replay, ...props }: Without<ComponentProps<typeof Book>>) {
  const [ref, t] = useClock(replay)
  return (
    <div ref={ref} className="w-full">
      <Book {...props} t={t} />
    </div>
  )
}

/**
 * El número cuenta de 0 a su valor cada vez que aparece. Arranca en el valor final
 * —el servidor lo renderiza así—, de modo que Google y un modelo leen el número real
 * aunque el JS no corra (es la trampa B7 de docs/seo/ANTIPATRONES.md).
 */
export function CountUp({
  value,
  locale,
  delay = 0,
  duration = 1100,
  replay,
}: {
  value: number
  locale: string
  delay?: number
  duration?: number
  /** El id de la historia cuyo play lo repite. */
  replay?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const [n, setN] = useState(value)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return
    let raf = 0
    let t0 = 0
    let seen = false
    const tick = (now: number) => {
      if (!t0) t0 = now
      const p = Math.max(0, Math.min(1, (now - t0 - delay) / duration))
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !seen) {
          seen = true
          cancelAnimationFrame(raf)
          t0 = 0
          raf = requestAnimationFrame(tick)
        } else if (!e.isIntersecting) seen = false
      },
      { threshold: 0.5 },
    )
    io.observe(el)
    const off = onReplay(replay, () => {
      cancelAnimationFrame(raf)
      t0 = 0
      raf = requestAnimationFrame(tick)
    })
    return () => {
      io.disconnect()
      off()
      cancelAnimationFrame(raf)
    }
  }, [value, delay, duration, replay])
  return <span ref={ref}>{new Intl.NumberFormat(locale === "es" ? "es-AR" : "en-US").format(n)}</span>
}

/**
 * ▶ Repite la animación de una historia: el número vuelve a contar desde 0 y el
 * gráfico (o la escena 3D) se vuelve a dibujar. Con `prefers-reduced-motion` no hay
 * nada que repetir, así que no aparece.
 */
export function PlayButton({ id, label }: { id: string; label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => window.dispatchEvent(new CustomEvent(REPLAY, { detail: { id } }))}
      className="group/play flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full border border-[#3D3935] bg-[#0C0A09]/60 text-[#FB923C] transition-colors duration-200 hover:border-[#FB923C] hover:bg-[#FB923C] hover:text-[#080706] motion-reduce:hidden"
    >
      <svg viewBox="0 0 12 12" width="13" height="13" aria-hidden className="ml-0.5 fill-current">
        <path d="M2.5 1.2v9.6L10.5 6z" />
      </svg>
    </button>
  )
}
