"use client"

import { useEffect } from "react"
import Lenis from "lenis"

/**
 * La instancia viva, para que un modal pueda frenarla.
 *
 * `document.body.style.overflow = "hidden"` no alcanza: Lenis no scrollea el
 * body, interpola por su cuenta en un rAF, así que la página seguía corriendo
 * por detrás del popup.
 */
let instance: Lenis | null = null

export function lockScroll() {
  instance?.stop()
}

export function unlockScroll() {
  instance?.start()
}

/**
 * Scroll con inercia, como el de las referencias.
 *
 * `scroll-behavior: smooth` de `globals.css` sólo suaviza los saltos a anclas;
 * la rueda sigue siendo a tirones. Lenis interpola el scroll real.
 *
 * Se apaga entero si el sistema pide menos movimiento: secuestrar el scroll
 * es justo lo que esa preferencia quiere evitar.
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (reduce.matches) return

    // Arranca acá y no en un idle callback: se probó diferirlo y el TBT de la
    // home subió de 296ms a 438ms (mediana de 5), porque el callback cae justo
    // dentro de la ventana que TBT mide.
    const lenis = new Lenis({
      duration: 1.1,
      // Suave al final, sin rebote.
      easing: (t: number) => 1 - Math.pow(1 - t, 3),
      touchMultiplier: 1.6,
    })

    instance = lenis
    let frame = 0
    const raf = (time: number) => {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }
    frame = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(frame)
      lenis.destroy()
      instance = null
    }
  }, [])

  return null
}
