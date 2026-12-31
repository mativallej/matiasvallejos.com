"use client"

import Image from "next/image"
import { useMemo, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { books, getVerdict, type Book, type Verdict } from "@/data/books"
import { BUTTON, Card } from "@/components/project-card"

const VERDICT_ORDER: Record<Verdict, number> = { "must-read": 0, "worth-it": 1, skim: 2, skip: 3 }

/** Primero lo que más vale la pena, y a igual puntaje lo último que leyó. */
const SORTED = [...books].sort(
  (a, b) =>
    VERDICT_ORDER[getVerdict(a)] - VERDICT_ORDER[getVerdict(b)] ||
    b.rating - a.rating ||
    parseInt(b.year) - parseInt(a.year),
)

const FILTERS = ["all", "mustRead", "withNotes", "life", "business", "product"] as const
type Filter = (typeof FILTERS)[number]

const plain = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()

/**
 * Un libro, con la misma card que un proyecto. Al tocar la tapa se da vuelta ahí mismo y
 * del otro lado está lo que quedó de leerlo. El dorso va siempre en el HTML.
 */
function BookCard({ book, note, open, onFlip }: { book: Book; note?: string; open: boolean; onFlip: () => void }) {
  const t = useTranslations("ReadingPage")

  return (
    <Card>
      <button type="button" aria-expanded={open} onClick={onFlip} className="group flex flex-1 cursor-pointer flex-col gap-2 text-left">
        <span className="relative block min-h-0 w-full flex-1 overflow-hidden rounded-lg bg-[#EFEDEA]">
          <span
            className={`relative block aspect-[4/5] min-h-full w-full transition duration-300 ease-out motion-reduce:transition-none ${
              open ? "-translate-y-3 opacity-0" : "group-hover:-translate-y-1"
            }`}
          >
            {book.cover ? (
              <Image
                src={book.cover}
                alt=""
                fill
                sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 17vw"
                className="object-contain p-[13%]"
              />
            ) : null}
          </span>
          <span
            aria-hidden={!open}
            className={`absolute inset-0 flex flex-col justify-between gap-3 overflow-y-auto p-3 transition duration-300 ease-out motion-reduce:transition-none sm:p-4 ${
              open ? "" : "invisible translate-y-3 opacity-0"
            }`}
          >
            <span className="text-small leading-[1.4]">{book.takeaway ?? book.note}</span>
            <span className="font-mono text-label lowercase text-[#57534E]">
              {t(`filters.${book.category as "life" | "business" | "product"}`)} · {book.year}
            </span>
          </span>
        </span>
        <span className="flex w-full items-start gap-2 px-2 py-1.5">
          <span className="min-w-0 flex-1">
            <span className="block text-balance font-serif text-small leading-[1.2] sm:truncate sm:text-body sm:leading-tight tracking-[-0.01em]">{book.title}</span>
            <span className="block font-mono text-label leading-[1.35] sm:truncate text-[#57534E]">{book.author}</span>
          </span>
          {/* La pelota marca los que hay que leer sí o sí, como en el filtro. */}
          <span className="flex items-center gap-1.5 pt-1 font-mono text-label tabular-nums text-[#57534E]">
            {getVerdict(book) === "must-read" ? (
              <i role="img" aria-label={t("filters.mustRead")} className="size-2 rounded-full bg-[#fb923c]" />
            ) : null}
            {book.rating}/5
          </span>
        </span>
      </button>
      {note ? (
        <div className="flex">
          <Link href={`/notes/${note}`} className={BUTTON}>
            {t("readNotes")}
          </Link>
        </div>
      ) : null}
    </Card>
  )
}

/** La biblioteca: las tapas sobre la misma mesa que `/products`, con un renglón para filtrar. */
export function ReadingClient({
  noteByBook = {},
}: {
  /** Libro → slug de su nota, para los que tienen una escrita. */
  noteByBook?: Record<number, string>
}) {
  const t = useTranslations("ReadingPage")
  const reduce = useReducedMotion()
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Filter>("all")
  const [open, setOpen] = useState<number | null>(null)

  const list = useMemo(() => {
    const needle = plain(query.trim())
    return SORTED.filter((b) => {
      if (needle && !plain(`${b.title} ${b.author}`).includes(needle)) return false
      if (filter === "mustRead") return getVerdict(b) === "must-read"
      if (filter === "withNotes") return b.id in noteByBook
      return filter === "all" || b.category === filter
    })
  }, [query, filter, noteByBook])

  return (
    <>
      <h1 className="sr-only">{t("title")}</h1>

      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 px-6 pb-5 pt-2 font-mono text-label lowercase">
        <div role="group" aria-label={t("filter")} className="-mx-4 flex gap-x-5 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
          {FILTERS.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className="relative h-11 shrink-0 cursor-pointer lowercase text-[#57534E] transition-colors duration-200 hover:text-[#12100E] aria-pressed:text-[#12100E]"
            >
              {t(`filters.${key}`)}
              {filter === key ? (
                <motion.i
                  layoutId="shelf-ball"
                  aria-hidden="true"
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute bottom-0 left-1/2 -ml-1 size-2 rounded-full bg-[#fb923c]"
                />
              ) : null}
            </button>
          ))}
        </div>
        {/* En el teléfono la letra es de 16px: con menos, iOS hace zoom al tocar el campo. */}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && setQuery("")}
          placeholder={t("search")}
          aria-label={t("search")}
          autoComplete="off"
          className="w-full appearance-none rounded-none border-b border-[#12100E]/20 bg-transparent py-1.5 text-[16px] outline-none transition-colors duration-200 placeholder:text-label placeholder:lowercase placeholder:text-[#57534E] focus:border-[#fb923c] md:w-[180px] md:text-label [&::-webkit-search-cancel-button]:appearance-none"
        />
      </div>

      <p role="status" className={list.length ? "sr-only" : "px-6 py-3 font-serif text-body text-[#57534E]"}>
        {list.length ? `${list.length} ${t("books")}` : t("noResults")}
      </p>

      <ul className="grid grid-cols-2 gap-2 px-2 pb-20 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {list.map((book) => (
          <li key={book.id} className="min-w-0">
            <BookCard
              book={book}
              note={noteByBook[book.id]}
              open={open === book.id}
              onFlip={() => setOpen((id) => (id === book.id ? null : book.id))}
            />
          </li>
        ))}
      </ul>
    </>
  )
}
