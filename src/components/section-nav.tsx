"use client"

import { useEffect, useState } from "react"

export type NavSection = { id: string; label: string }

/**
 * El índice de la página, a la izquierda y pegado al scroll.
 *
 * La sección activa es la última cuyo tope ya pasó por los 160px de arriba —
 * el mismo criterio que usa el índice de un artículo (`post-toc.tsx`), para que
 * las dos navegaciones del sitio se sientan iguales.
 *
 * En pantallas angostas no hay columna donde vivir: se convierte en una fila de
 * links arriba del contenido.
 */
export function SectionNav({ sections }: { sections: NavSection[] }) {
  const [active, setActive] = useState(sections[0]?.id ?? "")

  useEffect(() => {
    const onScroll = () => {
      let current = sections[0]?.id ?? ""
      for (const section of sections) {
        const el = document.getElementById(section.id)
        if (el && el.getBoundingClientRect().top <= 160) current = section.id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [sections])

  return (
    <nav
      aria-label="Índice"
      className="-mx-4 mb-10 flex gap-6 overflow-x-auto px-4 lg:sticky lg:top-24 lg:mx-0 lg:mb-0 lg:flex-col lg:gap-3 lg:self-start lg:overflow-visible lg:px-0"
    >
      {sections.map((section) => (
        <a
          key={section.id}
          href={`#${section.id}`}
          aria-current={active === section.id}
          className={`shrink-0 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors duration-200 ${
            active === section.id
              ? "text-[#12100E]"
              : "text-[#A8A29E] hover:text-[#57534E]"
          }`}
        >
          {section.label}
        </a>
      ))}
    </nav>
  )
}
