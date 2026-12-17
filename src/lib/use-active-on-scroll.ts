"use client"

import { useCallback, useEffect, useRef, useState } from "react"

/**
 * Cuál de una lista de elementos está más cerca del centro de la pantalla.
 *
 * Es el efecto de la línea de tiempo: mientras se baja, el hito que queda en el
 * medio se enciende y los demás se apagan — de a uno, sin saltos. Lo usan la
 * sección del plan en la home y la línea de tiempo completa de `/plan`, y vive
 * acá para que las dos se muevan igual: si el criterio de "activo" cambia, cambia
 * en un solo lugar.
 *
 * El cálculo va dentro de un `requestAnimationFrame` y con el listener en
 * `passive`, así que leer posiciones no bloquea el scroll.
 *
 * ```tsx
 * const { setItem, isActive } = useActiveOnScroll(milestones.length)
 * <li ref={setItem(i)} className={isActive(i) ? "..." : "..."} />
 * ```
 */
export function useActiveOnScroll(count: number) {
  const items = useRef<(HTMLElement | null)[]>([])
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (count === 0) return

    let frame = 0
    const pick = () => {
      frame = 0
      const mid = window.innerHeight / 2
      let best = 0
      let bestDistance = Infinity
      items.current.forEach((el, i) => {
        if (!el) return
        const rect = el.getBoundingClientRect()
        const distance = Math.abs(rect.top + rect.height / 2 - mid)
        if (distance < bestDistance) {
          bestDistance = distance
          best = i
        }
      })
      setActive(best)
    }

    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(pick)
    }

    pick()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [count])

  const setItem = useCallback(
    (index: number) => (el: HTMLElement | null) => {
      items.current[index] = el
    },
    [],
  )

  const isActive = useCallback((index: number) => index === active, [active])

  return { setItem, isActive, active }
}
