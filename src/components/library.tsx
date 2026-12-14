"use client"

import { motion } from "framer-motion"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

export type ShelfBook = {
  id: number
  title: string
  author: string
  category: string
}

// Alturas alternadas para que el estante no quede parejo, como una biblioteca real.
const HEIGHTS = [268, 240, 292, 254, 280, 232, 262]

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
    <section id="library" className="px-4 lg:px-8 py-16 md:py-24 max-w-[1080px] mx-auto">
      <div className="flex items-baseline justify-between gap-4 mb-10">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
          {t("label")}
        </span>
        <span className="font-mono text-[11px] text-[#57534E] tabular-nums">{total}</span>
      </div>

      {/* El estante: los lomos apoyados sobre una línea */}
      <div className="relative">
        <ul className="flex items-end gap-1.5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {books.map((book, i) => {
            const height = HEIGHTS[i % HEIGHTS.length]
            const edge = EDGE[book.category] ?? EDGE_FALLBACK

            return (
              <motion.li
                key={book.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, ease: "easeOut", delay: i * 0.06 }}
                style={{ height }}
                className="shrink-0"
              >
                <Link
                  href="/books"
                  title={`${book.title} — ${book.author}`}
                  className="group relative flex h-full w-[52px] md:w-[58px] flex-col items-center justify-between rounded-t-[3px] rounded-b-[2px] bg-[#1C1917] hover:bg-[#262220] ring-1 ring-inset ring-[#3D3935]/80 pt-3 pb-3 transition-all duration-300 hover:-translate-y-2"
                >
                  {/* Canto de color arriba, que es lo que distingue una categoría de otra */}
                  <span
                    className="absolute inset-x-0 top-0 h-[3px] rounded-t-[3px]"
                    style={{ backgroundColor: edge }}
                    aria-hidden="true"
                  />

                  <span
                    className="font-serif text-[13px] md:text-[14px] leading-none tracking-tight text-[#E7E5E4] group-hover:text-white transition-colors overflow-hidden text-ellipsis whitespace-nowrap"
                    // vertical-rl hace que el texto corra de arriba hacia abajo,
                    // como en el lomo de un libro parado.
                    style={{ writingMode: "vertical-rl", maxHeight: height - 64 }}
                  >
                    {book.title}
                  </span>

                  <span
                    className="font-mono text-[8px] uppercase tracking-[0.08em] text-[#57534E] group-hover:text-[#A8A29E] transition-colors overflow-hidden text-ellipsis whitespace-nowrap"
                    style={{ writingMode: "vertical-rl", maxHeight: 70 }}
                  >
                    {book.author}
                  </span>
                </Link>
              </motion.li>
            )
          })}
        </ul>

        {/* La repisa */}
        <div className="h-px w-full bg-[#3D3935]" aria-hidden="true" />
      </div>

      <Link
        href="/books"
        className="group inline-flex items-center gap-2 mt-8 font-mono text-[12px] uppercase tracking-[0.08em] text-[#A8A29E] border border-[#3D3935]/60 rounded-full px-4 py-2 hover:text-[#FAFAF9] hover:border-[#57534E] transition-colors duration-200"
      >
        {t("cta")}
        <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
          →
        </span>
      </Link>
    </section>
  )
}
