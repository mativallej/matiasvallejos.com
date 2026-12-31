"use client"

import { useEffect, useState } from "react"

type Heading = { id: string; text: string }

/**
 * Las secciones del artículo, en el margen: el mapa de arriba, parado. Una raya por
 * sección y la pelota en la que estás leyendo; los nombres aparecen al pasar por encima o
 * con el teclado.
 *
 * Los encabezados no se pasan por props: se leen del DOM ya renderizado,
 * porque el cuerpo del post entra como HTML desde el pipeline de Markdown
 * (`rehype-slug` ya le puso el id a cada uno).
 *
 * Abajo de `lg` no hay margen donde ponerlo.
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
    <nav aria-label={label} className="absolute inset-y-0 right-full hidden pr-5 pt-[14vh] lg:block">
      <ul className="group sticky top-[14vh] flex flex-col items-end">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              aria-current={active === h.id ? "true" : undefined}
              className="flex h-6 items-center gap-3 text-[#57534E] transition-colors duration-200 hover:text-[#12100E] aria-[current]:text-[#12100E] [&:focus-visible>span]:opacity-100"
            >
              <span className="max-w-[calc(50vw-400px)] truncate font-serif text-small opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                {h.text}
              </span>
              <span aria-hidden="true" className="flex w-4 justify-end">
                <i
                  className={
                    active === h.id ? "size-2 rounded-full bg-[#fb923c]" : "h-px w-3 bg-current opacity-45"
                  }
                />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
