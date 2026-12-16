"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

export type WritingEntry = {
  href: string
  title: string
  kind: "blog" | "reflexion"
}

const ROTATE_MS = 3600

export function WritingCard({ entries }: { entries: WritingEntry[] }) {
  const t = useTranslations("WritingCard")
  const [index, setIndex] = useState(0)

  // Con una sola entrada no hay nada que rotar.
  useEffect(() => {
    if (entries.length < 2) return
    const id = setInterval(() => setIndex((v) => (v + 1) % entries.length), ROTATE_MS)
    return () => clearInterval(id)
  }, [entries.length])

  if (entries.length === 0) return null

  const current = entries[index]

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="relative h-full rounded-2xl border border-[#3D3935]/60 hover:border-[#57534E] p-4 min-h-[170px] overflow-hidden transition-colors duration-300 flex flex-col"
    >
      {/* El tag hace de etiqueta de la card y cambia con la entrada */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.href}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: "easeOut" as const }}
          className="flex-1 flex flex-col justify-center"
        >
          <span
            className={`font-mono text-[10px] uppercase tracking-[0.08em] ${
              current.kind === "reflexion" ? "text-[#F5E6B0]" : "text-[#FB923C]"
            }`}
          >
            {current.kind === "reflexion" ? t("kindReflexion") : t("kindBlog")}
          </span>

          <Link href={current.href} className="group mt-2 block">
            <p className="font-serif text-[18px] md:text-[22px] leading-[1.2] tracking-tight text-[#FAFAF9] group-hover:text-[#FB923C] transition-colors line-clamp-3">
              {current.title}
            </p>
          </Link>
        </motion.div>
      </AnimatePresence>

      {/* Una sola fila abajo: destinos a la izquierda, posición a la derecha */}
      <div className="flex items-center justify-between gap-4 mt-4">
        <div className="flex items-center gap-4">
          <Link
            href="/blog"
            className="group inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#A8A29E] hover:text-[#FAFAF9] transition-colors"
          >
            {t("blog")}
            <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
              →
            </span>
          </Link>
          <Link
            href="/reflexiones"
            className="group inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#A8A29E] hover:text-[#FAFAF9] transition-colors"
          >
            {t("reflexiones")}
            <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
              →
            </span>
          </Link>
        </div>

        {entries.length > 1 && (
          <div className="flex items-center gap-1.5 shrink-0">
            {entries.map((entry, i) => (
              <button
                key={entry.href}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={entry.title}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  i === index ? "w-4 bg-[#A8A29E]" : "w-1.5 bg-[#3D3935] hover:bg-[#57534E]"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}
