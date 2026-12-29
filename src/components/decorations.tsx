"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"

// El punto del cursor es decorativo y se apaga solo donde no corresponde: se va
// si el puntero no tiene hover. Pero eso lo decide *despues* de hidratar, asi
// que el movil —que es donde mide Lighthouse— bajaba y lo evaluaba para nada.
//
// Aca el chunk ni se pide: primero se pregunta por el medio, y recien si da,
// se importa, y en idle para no competir con el primer pintado.
//
// La bandera arrastrable vivia aca; ahora es un satelite del disco del hero.
const CursorDot = dynamic(
  () => import("./cursor-dot").then((m) => m.CursorDot),
  { ssr: false },
)

const POINTER_QUERY = "(hover: hover) and (pointer: fine) and (min-width: 768px)"

export function Decorations() {
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    if (!window.matchMedia(POINTER_QUERY).matches) return

    const schedule: (cb: () => void) => number =
      typeof window.requestIdleCallback === "function"
        ? (cb) => window.requestIdleCallback(cb, { timeout: 2000 })
        : (cb) => window.setTimeout(cb, 200)

    const id = schedule(() => setEnabled(true))
    return () => {
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(id)
      else window.clearTimeout(id)
    }
  }, [])

  if (!enabled) return null

  return (
    <>
      <CursorDot />
    </>
  )
}
