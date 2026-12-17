"use client"

import { motion } from "framer-motion"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

export type NoteEntry = {
  slug: string
  title: string
  author: string
  /** Cuántos conceptos cuelgan de esa nota. Es la profundidad que hay detrás. */
  concepts: number
}

/**
 * El índice de lo que escribo, como un árbol de carpetas: cada rubro es una ruta
 * y debajo cuelga lo que hay publicado. Los rubros que todavía no tienen nada no
 * se esconden — se muestran como "próximamente", porque la lista también sirve
 * para decir hacia dónde va esto.
 */
type Group =
  | { key: string; path: string; entries: NoteEntry[]; wip?: false }
  | { key: string; path: string; entries?: never; wip: true }

export function NotesIndex({ notes }: { notes: NoteEntry[] }) {
  const t = useTranslations("NotesIndex")

  // Los rubros que todavía no tienen una sola nota quedan ocultos: anunciar cuatro
  // carpetas vacías dice menos que mostrar la que sí tiene algo adentro. Vuelven
  // solos cuando se les sincronice contenido — o poniendo esto en true.
  const SHOW_COMING_SOON = false

  const groups: Group[] = [
    { key: "biblioteca", path: "/biblioteca", entries: notes },
    ...(SHOW_COMING_SOON
      ? ([
          { key: "myPath", path: "/my-path", wip: true },
          { key: "essays", path: "/essays", wip: true },
          { key: "behavior", path: "/behavior", wip: true },
        ] as Group[])
      : []),
  ]

  return (
    <section
      id="notes"
      className="px-4 lg:px-8 py-16 md:py-24 max-w-[1080px] mx-auto"
    >
      {/* El mismo encabezado que el resto de las secciones: la etiqueta en mono a
          la izquierda, y a la derecha el número con la salida al listado completo
          — la misma píldora que usa "Escribo" para ir al blog. */}
      <div className="flex items-baseline justify-between gap-4 mb-10">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#8A857F]">
          {t("label")}
        </span>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] text-[#8A857F] tabular-nums">
            {notes.length}
          </span>
          <Link
            href="/notes"
            className="group inline-flex items-center gap-1.5 font-mono text-caption text-[#A8A29E] border border-[#3D3935]/60 rounded-full px-3 py-1 hover:text-white hover:border-[#57534E] transition-colors duration-200"
          >
            {t("viewAll")}
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            >
              →
            </span>
          </Link>
        </div>
      </div>

      <div className="flex flex-col gap-8">
        {groups.map((group, g) => (
          <motion.div
            key={group.key}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4, ease: "easeOut" as const, delay: Math.min(g, 4) * 0.06 }}
          >
            {/* La cabecera del rubro: la ruta, de qué va, y cuántas hay. */}
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-mono text-[14px] md:text-[15px] text-[#FB923C]">
                {group.path}
              </span>
              <span aria-hidden="true" className="text-[#8A857F]">
                ·
              </span>
              <span className="text-body-sm text-[#99938D]">{t(`${group.key}.note`)}</span>

              {group.wip ? (
                <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.08em] text-[#A3B86C] border border-dashed border-[#A3B86C]/50 rounded px-1.5 py-0.5">
                  {t("wip")}
                </span>
              ) : (
                <span className="ml-auto font-mono text-[11px] text-[#8A857F] tabular-nums">
                  {String(group.entries.length).padStart(2, "0")}
                </span>
              )}
            </div>

            {!group.wip && group.entries.length > 0 && (
              <ul className="mt-3 rounded-2xl border border-[#3D3935]/60 bg-[#0C0A09] divide-y divide-[#3D3935]/50">
                {group.entries.map((entry) => (
                  <li key={entry.slug}>
                    <Link
                      href={`/notes/${entry.slug}`}
                      className="group relative flex items-center justify-between gap-4 px-4 py-3"
                    >
                      {/* La misma línea que se pinta de izquierda a derecha en el blog. */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-[#FB923C] transition-transform duration-300 ease-out group-hover:scale-x-100"
                      />
                      <span className="flex min-w-0 items-baseline gap-2">
                        <span
                          aria-hidden="true"
                          className="font-mono text-[12px] text-[#8A857F] transition-colors duration-200 group-hover:text-[#FB923C]"
                        >
                          ↳
                        </span>
                        <span className="truncate text-body-sm font-semibold text-[#E7E5E4] transition-colors duration-200 group-hover:text-white">
                          {entry.title}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-baseline gap-3 font-mono text-[11px] text-[#8A857F]">
                        <span className="hidden sm:inline">{entry.author}</span>
                        {entry.concepts > 0 && (
                          <span className="tabular-nums text-[#8A857F]">
                            {entry.concepts} {t("conceptsShort")}
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        ))}
      </div>
    </section>
  )
}
