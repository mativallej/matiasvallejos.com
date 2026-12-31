"use client"

import { useEffect } from "react"

// Clarity graba la sesion entera, asi que pesa y deja cookies de terceros. Se pide
// recien con el primer gesto de la persona: no compite con el primer pintado, y una
// visita que no toca nada no tiene nada para mirar.
//
// Lo que se escribe en un campo no viaja: Clarity lo tapa solo, y el formulario de las
// notas y el de contacto ademas llevan `data-clarity-mask`.

// Es el id del proyecto, no una clave: viaja en el HTML de cualquier sitio que lo use.
const PROJECT = "zt3nd76p3k"
const GESTURES = ["pointermove", "pointerdown", "wheel", "keydown"] as const

export function Clarity() {
  useEffect(() => {
    const stop = () => GESTURES.forEach((name) => window.removeEventListener(name, start, true))
    const start = () => {
      stop()
      void import("@microsoft/clarity").then((m) => m.default.init(PROJECT))
    }
    GESTURES.forEach((name) => window.addEventListener(name, start, { capture: true, passive: true }))
    return stop
  }, [])

  return null
}
