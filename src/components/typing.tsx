"use client"

import { useEffect, useRef, useState } from "react"
import { Link } from "@/i18n/navigation"

/**
 * Escribe y borra una lista de frases, en loop.
 *
 * Es la unica animacion de la pagina que no decora un dato: decora la seccion de
 * escritura, y por eso usa los titulos reales de lo ultimo publicado en vez de un
 * texto inventado.
 *
 * **El primer item se renderiza entero en el HTML**, asi que si el JS no corre —o si
 * el lector pidio menos movimiento— la frase esta igual y no hay un hueco.
 */
export function Typing({
  items,
  prefix,
}: {
  items: { title: string; href: string }[]
  /** Opcional: en /blog da contexto al pill; en una seccion propia sobra. */
  prefix?: string
}) {
  const phrases = items.map((i) => i.title)
  const [idx, setIdx] = useState(0)
  const [text, setText] = useState(phrases[0] ?? "")
  const [on, setOn] = useState(false)
  const i = useRef(0)
  const pos = useRef(phrases[0]?.length ?? 0)
  const back = useRef(false)

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return
    if (!phrases.length) return
    setOn(true)
    let timer: ReturnType<typeof setTimeout>
    const step = () => {
      const full = phrases[i.current]
      if (!back.current) {
        pos.current += 1
        if (pos.current >= full.length) {
          back.current = true
          timer = setTimeout(step, 1900)
          setText(full)
          return
        }
      } else {
        pos.current -= 1
        if (pos.current <= 0) {
          back.current = false
          i.current = (i.current + 1) % phrases.length
          pos.current = 0
          setIdx(i.current)
        }
      }
      setText(phrases[i.current].slice(0, pos.current))
      timer = setTimeout(step, back.current ? 26 : 52)
    }
    timer = setTimeout(step, 1600)
    return () => clearTimeout(timer)
  }, [phrases])

  return (
    <p className="min-h-[1.6em] font-mono text-[12px] text-[#78716C] md:text-[13px]">
      {prefix && <span className="text-[#57534E]">{prefix} </span>}
      {/* El titulo que se esta tipeando es el articulo real, asi que linkea.
          El href sigue al indice activo, no al texto parcial. */}
      <Link
        href={items[idx]?.href ?? "/blog"}
        className="text-[#A8A29E] underline-offset-4 transition-colors hover:text-[#FB923C] hover:underline"
      >
        {text}
        {on && <span className="caret text-[#FB923C]">▍</span>}
      </Link>
    </p>
  )
}
