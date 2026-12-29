"use client"

import type { CSSProperties } from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

export type ShelfBook = {
  id: number
  title: string
  author: string
  category: string
  cover?: string
  /** La nota del libro, cuando hay una sincronizada desde el vault. */
  noteSlug?: string
}

// Alturas alternadas para que el estante no quede parejo, como una biblioteca real.
const HEIGHTS = [268, 240, 292, 254, 280, 232, 262]

// El lomo abierto mide lo mismo para todos: 196×292 — el alto del lomo más alto
// del estante, y un ancho que le da a la tapa su proporción de libro. Va escrito
// a mano en las clases y no por constante: Tailwind lee el código como texto y
// una clase armada con template string no la genera nunca.

// Cada categoría tiñe el canto superior del lomo.
const EDGE: Record<string, string> = {
  life: "#F5E6B0",
  business: "#A3B86C",
  product: "#FB923C",
}
const EDGE_FALLBACK = "#78716C"

export function Library({ books, total }: { books: ShelfBook[]; total: number }) {
  const t = useTranslations("Library")

  if (books.length === 0) return null

  return (
    <div id="library" className="flex flex-col items-end">
      <div className="mb-6 flex w-full items-baseline justify-end gap-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6560]">
          {t("label")}
        </span>
        <span className="font-mono text-[11px] text-[#6B6560] tabular-nums">{total}</span>
      </div>

      {/* El estante: los lomos apoyados sobre una línea */}
      <div className="relative w-full">
        <ul className="flex items-end justify-end gap-1.5 overflow-x-auto pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {books.map((book, i) => {
            const height = HEIGHTS[i % HEIGHTS.length]
            const edge = EDGE[book.category] ?? EDGE_FALLBACK
            // Sacar un libro del estante lleva a lo que quedó de leerlo. Si todavía
            // no tiene nota escrita, lleva al estante completo.
            const href = book.noteSlug ? `/notes/${book.noteSlug}` : "/reading"

            return (
              // El lomo crece de verdad — ancho y alto del propio <li> — así que el
              // estante se reacomoda y los libros de al lado se corren para hacerle
              // lugar, como cuando abrís un hueco en una repisa real. Nada flota por
              // encima de nada. El alto va por variable CSS porque es distinto para
              // cada lomo y el de hover es uno solo para todos.
              <motion.li
                key={book.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, ease: "easeOut" as const, delay: i * 0.06 }}
                style={{ "--spine-h": `${height}px` } as CSSProperties}
                className="group shrink-0 h-[var(--spine-h)] w-[52px] md:w-[58px] hover:h-[292px] hover:w-[196px] transition-[width,height] duration-300 ease-out"
              >
                <Link
                  href={href}
                  aria-label={`${book.title} — ${book.author}`}
                  className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-t-[3px] rounded-b-[2px] bg-[#DED8CF] group-hover:bg-[#D3CCC1] ring-1 ring-inset ring-[#12100E]/15 group-hover:ring-[#12100E]/30 pt-3 pb-3 transition-colors duration-300"
                >
                  {/* La tapa entra entera — `object-contain` — para que no se recorte
                      ni el título ni el autor de la portada. */}
                  {book.cover && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100"
                    >
                      <Image
                        src={book.cover}
                        alt=""
                        fill
                        sizes="196px"
                        className="object-contain"
                      />
                    </span>
                  )}

                  {/* Canto de color arriba, que es lo que distingue una categoría de otra */}
                  <span
                    className="absolute inset-x-0 top-0 h-[3px] rounded-t-[3px] z-10 transition-opacity duration-300 group-hover:opacity-0"
                    style={{ backgroundColor: edge }}
                    aria-hidden="true"
                  />

                  <span
                    className="font-serif text-[13px] md:text-[14px] leading-none tracking-tight text-[#12100E] transition-opacity duration-200 group-hover:opacity-0 overflow-hidden text-ellipsis whitespace-nowrap"
                    // vertical-rl hace que el texto corra de arriba hacia abajo,
                    // como en el lomo de un libro parado.
                    style={{ writingMode: "vertical-rl", maxHeight: height - 64 }}
                  >
                    {book.title}
                  </span>

                  <span
                    className="font-mono text-[8px] uppercase tracking-[0.08em] text-[#57534E] transition-opacity duration-200 group-hover:opacity-0 overflow-hidden text-ellipsis whitespace-nowrap"
                    style={{ writingMode: "vertical-rl", maxHeight: 70 }}
                  >
                    {book.author}
                  </span>
                </Link>
              </motion.li>
            )
          })}
          {/* "Ver lo que leo" es un lomo más, el más finito del estante. */}
          <li className="group shrink-0">
            <Link
              href="/reading"
              aria-label={t("cta")}
              className="flex h-[150px] w-[34px] flex-col items-center justify-between rounded-t-[3px] rounded-b-[2px] bg-transparent px-1 pb-3 pt-3 ring-1 ring-inset ring-[#12100E]/20 transition-colors duration-300 group-hover:bg-[#DED8CF] group-hover:ring-[#12100E]/35 md:h-[168px] md:w-[38px]"
            >
              <span
                className="overflow-hidden text-ellipsis whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.06em] text-[#57534E] transition-colors group-hover:text-[#12100E]"
                style={{ writingMode: "vertical-rl", maxHeight: 118 }}
              >
                {t("cta")}
              </span>
              <span
                aria-hidden="true"
                className="font-mono text-[11px] leading-none text-[#6B6560] transition-colors group-hover:text-[#12100E]"
              >
                →
              </span>
            </Link>
          </li>
        </ul>
      </div>

    </div>
  )
}
