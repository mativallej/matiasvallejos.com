"use client"

import { useEffect, useState } from "react"

type Heading = { id: string; text: string }

/**
 * Navegación por secciones, a la izquierda del artículo.
 *
 * Los encabezados no se pasan por props: se leen del DOM ya renderizado,
 * porque el cuerpo del post entra como HTML desde el pipeline de Markdown
 * (`rehype-slug` ya le puso el id a cada uno).
 *
 * En `lg` es una columna fija en el margen izquierdo; abajo de eso no hay
 * margen donde anclarla sin comerle ancho al texto, así que pasa a un
 * desplegable arriba del artículo.
 */
export function PostToc({ label }: { label: string }) {
  const [headings, setHeadings] = useState<Heading[]>([])
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const found = Array.from(document.querySelectorAll<HTMLElement>("article .prose h2[id]")).map(
      (el) => ({ id: el.id, text: el.textContent?.trim() ?? "" }),
    )
    setHeadings(found)
    if (found.length === 0) return

    // El activo es el último encabezado que ya pasó la barra. Con
    // IntersectionObserver quedaba sin marcar cuando ninguno caía dentro de la
    // franja —entre dos secciones largas pasa todo el tiempo.
    const pick = () => {
      let current = found[0]?.id ?? null
      for (const h of found) {
        const el = document.getElementById(h.id)
        if (el && el.getBoundingClientRect().top <= 120) current = h.id
      }
      setActive(current)
    }
    pick()
    window.addEventListener("scroll", pick, { passive: true })
    window.addEventListener("resize", pick)
    return () => {
      window.removeEventListener("scroll", pick)
      window.removeEventListener("resize", pick)
    }
  }, [])

  if (headings.length === 0) return null

  return (
    <>
      {/* Mobile: desplegable arriba del artículo. No hay margen izquierdo
          donde anclar una columna sin comerle ancho al texto. */}
      <details className="mb-10 border-y border-[#12100E]/10 lg:hidden">
        <summary className="cursor-pointer list-none py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#57534E] marker:content-['']">
          {label} ({headings.length})
        </summary>
        <ul className="flex flex-col gap-2.5 pb-4">
          {headings.map((h) => (
            <li key={h.id}>
              <a href={`#${h.id}`} className="block text-[14px] leading-snug text-[#57534E]">
                {h.text}
              </a>
            </li>
          ))}
        </ul>
      </details>

      {/* Desktop: columna fija en el margen izquierdo. */}
      <nav aria-label={label} className="hidden lg:block">
        <div className="sticky top-28">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A8A29E]">
            {label}
          </span>
          <ul className="mt-4 flex flex-col gap-2.5 border-l border-[#12100E]/10 pl-4">
            {headings.map((h) => (
              <li key={h.id}>
                <a
                  href={`#${h.id}`}
                  className={`block text-[12px] leading-snug transition-colors duration-200 ${
                    active === h.id ? "text-[#12100E]" : "text-[#A8A29E] hover:text-[#57534E]"
                  }`}
                >
                  {h.text}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </>
  )
}
