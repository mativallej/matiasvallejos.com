"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"

// Las dos son decorativas y las dos se apagan solas donde no corresponde: la
// bandera no monta DOM abajo de 768px, el punto se va si el puntero no tiene
// hover. Pero eso lo deciden *despues* de hidratar, asi que el movil —que es
// donde mide Lighthouse— bajaba y evaluaba las dos para nada.
//
// Aca el chunk ni se pide: primero se pregunta por el medio, y recien si da,
// se importa, y en idle para no competir con el primer pintado.
const DraggableFlag = dynamic(
  () => import("./draggable-flag").then((m) => m.DraggableFlag),
  { ssr: false },
)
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
      <DraggableFlag />
      <CursorDot />
    </>
  )
}
