"use client"

import { useEffect } from "react"
import type Lenis from "lenis"

/**
 * Scroll con inercia, como el de las referencias.
 *
 * `scroll-behavior: smooth` de `globals.css` sólo suaviza los saltos a anclas;
 * la rueda sigue siendo a tirones. Lenis interpola el scroll real.
 *
 * Se baja sólo donde hay mouse: con el dedo no suaviza nada, el scroll ya es el del
 * teléfono.
 *
 * Se apaga entero si el sistema pide menos movimiento: secuestrar el scroll
 * es justo lo que esa preferencia quiere evitar.
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (reduce.matches || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return

    // Arranca acá y no en un idle callback: se probó diferirlo y el TBT de la
    // home subió de 296ms a 438ms (mediana de 5), porque el callback cae justo
    // dentro de la ventana que TBT mide.
    let gone = false
    let lenis: Lenis | undefined
    let frame = 0
    import("lenis").then(({ default: Lenis }) => {
      if (gone) return
      const scroll = (lenis = new Lenis({
        duration: 1.1,
        // Suave al final, sin rebote.
        easing: (t: number) => 1 - Math.pow(1 - t, 3),
        touchMultiplier: 1.6,
      }))
      const raf = (time: number) => {
        scroll.raf(time)
        frame = requestAnimationFrame(raf)
      }
      frame = requestAnimationFrame(raf)
    })

    return () => {
      gone = true
      cancelAnimationFrame(frame)
      lenis?.destroy()
    }
  }, [])

  return null
}
