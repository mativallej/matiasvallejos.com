"use client"

import { useEffect, useRef, useState, type ComponentProps } from "react"
import { Auditorium, Book, RepoTree, Sparkline } from "./viz"

/**
 * Los gráficos de la card, en movimiento.
 *
 * Cada uno es el mismo componente puro de `./viz` llamado con un reloj. El servidor
 * pinta el estado final (`t = null`), así que el dato está en el HTML aunque el JS no
 * corra; acá el reloj arranca en 0 y avanza solo mientras el gráfico se ve.
 *
 * - **Fuera de pantalla, quieto:** el `IntersectionObserver` pausa el `requestAnimationFrame`.
 * - **`prefers-reduced-motion`:** el reloj nunca arranca y queda el estado final.
 * - **Pasar el mouse por el tile** repite la entrada.
 */
function useClock() {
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
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), {
      threshold: 0.15,
    })
    io.observe(el)

    const tile = el.closest("a")
    const replay = (e: PointerEvent) => {
      if (e.pointerType === "mouse") elapsed = 0
    }
    tile?.addEventListener("pointerenter", replay)

    return () => {
      io.disconnect()
      stop()
      tile?.removeEventListener("pointerenter", replay)
    }
  }, [])

  return [ref, t] as const
}

type Without<P> = Omit<P, "t">

export function LiveSparkline(props: Without<ComponentProps<typeof Sparkline>>) {
  const [ref, t] = useClock()
  return (
    <div ref={ref} className="w-full">
      <Sparkline {...props} t={t} />
    </div>
  )
}

export function LiveAuditorium(props: Without<ComponentProps<typeof Auditorium>>) {
  const [ref, t] = useClock()
  return (
    <div ref={ref} className="w-full">
      <Auditorium {...props} t={t} />
    </div>
  )
}

export function LiveRepoTree(props: Without<ComponentProps<typeof RepoTree>>) {
  const [ref, t] = useClock()
  return (
    <div ref={ref} className="w-full">
      <RepoTree {...props} t={t} />
    </div>
  )
}

export function LiveBook(props: Without<ComponentProps<typeof Book>>) {
  const [ref, t] = useClock()
  return (
    <div ref={ref} className="w-full">
      <Book {...props} t={t} />
    </div>
  )
}

/**
 * El número cuenta de 0 a su valor al cargar. Arranca en el valor final —el servidor
 * lo renderiza así—, de modo que Google y un modelo leen el número real aunque el JS
 * no corra (es la trampa B7 de docs/seo/ANTIPATRONES.md).
 */
export function CountUp({ value, locale, delay = 0 }: { value: number; locale: string; delay?: number }) {
  const [n, setN] = useState(value)
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return
    let raf = 0
    let t0 = 0
    const tick = (now: number) => {
      if (!t0) t0 = now
      const p = Math.max(0, Math.min(1, (now - t0 - delay) / 1100))
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, delay])
  return <>{new Intl.NumberFormat(locale === "es" ? "es-AR" : "en-US").format(n)}</>
}
