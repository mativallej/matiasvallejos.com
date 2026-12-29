"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import {
  books,
  getVerdict,
  verdictLabels,
  type Book,
  type Verdict,
} from "@/data/books"

const VERDICT_ORDER: Record<Verdict, number> = {
  "must-read": 0,
  "worth-it": 1,
  skim: 2,
  skip: 3,
}

// Las versiones claras de los acentos del sitio. Los originales —#E8742A,
// #A3B86C, #D4A76A, #7CA5C4— se leen sobre #080706; sobre #FAFAF9 ninguno
// llega a 3:1. Estos cuatro miden entre 4.8 y 6.0.
const CATEGORY_COLORS: Record<string, string> = {
  product: "#B84D1E",
  design: "#5F7034",
  business: "#7A5C1F",
  life: "#3C6E92",
}

/** Lo mismo para el veredicto: `verdictColors` de `data/books` es el set oscuro. */
const VERDICT_FG: Record<Verdict, string> = {
  "must-read": "#B84D1E",
  "worth-it": "#5F7034",
  skim: "#6B6560",
  skip: "#78716C",
}

/**
 * Ni el reel ni la tira de abajo tienen principio ni fin: se renderizan `REPEATS`
 * copias de la biblioteca y, cuando el scroll se queda quieto cerca de una punta,
 * se salta una copia entera hacia el centro. Como todas las copias son idénticas
 * el salto no se ve, y la pila se puede empujar para siempre.
 *
 * El salto se hace con el scroll detenido a propósito: tocar la posición en medio
 * del envión del trackpad pelea con el snap y se siente como un tirón.
 */
const REPEATS = 5
const IDLE_MS = 140

type Axis = "x" | "y"

function Cover({ book, priority }: { book: Book; priority?: boolean }) {
  if (!book.cover) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#EFEDEA] px-3 text-center">
        <span className="font-serif text-[14px] leading-tight text-[#57534E]">
          {book.title}
        </span>
      </div>
    )
  }

  return (
    <Image
      src={book.cover}
      alt={`${book.title} — ${book.author}`}
      fill
      priority={priority}
      sizes="(max-width: 640px) 45vw, (max-width: 1024px) 220px, 270px"
      className="object-cover"
    />
  )
}

export function ReadingClient({
  noteByBook = {},
}: {
  /** Libro → slug de su nota, para los que tienen una escrita. */
  noteByBook?: Record<number, string>
}) {
  const t = useTranslations("ReadingPage")
  const [index, setIndex] = useState(0)
  const [showNote, setShowNote] = useState(false)
  const [touched, setTouched] = useState(false)

  const reelRef = useRef<HTMLDivElement>(null)
  const slideRefs = useRef<(HTMLButtonElement | null)[]>([])
  const stripRef = useRef<HTMLDivElement>(null)
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([])

  // Un solo orden, el mismo que ordenaba la grilla: primero lo que más vale la pena.
  const list = useMemo(
    () =>
      [...books].sort((a, b) => {
        const va = VERDICT_ORDER[getVerdict(a)]
        const vb = VERDICT_ORDER[getVerdict(b)]
        if (va !== vb) return va - vb
        if (a.rating !== b.rating) return b.rating - a.rating
        return parseInt(b.year) - parseInt(a.year)
      }),
    [],
  )

  const total = list.length
  const middle = Math.floor(REPEATS / 2)
  const current = list[index]
  const verdict = getVerdict(current)
  const noteSlug = noteByBook[current.id]

  /** Centra el elemento en su scroller, por el eje que corresponda. */
  const centerOn = useCallback(
    (
      scroller: HTMLDivElement | null,
      refs: (HTMLButtonElement | null)[],
      target: number,
      behavior: ScrollBehavior,
      axis: Axis,
    ) => {
      if (!scroller) return
      const pos = (el: HTMLElement) => (axis === "y" ? el.offsetTop : el.offsetLeft)
      const size = (el: HTMLElement) => (axis === "y" ? el.clientHeight : el.clientWidth)
      const scrolled = axis === "y" ? scroller.scrollTop : scroller.scrollLeft

      let best: HTMLButtonElement | null = null
      let bestDistance = Infinity
      for (let copy = 0; copy < REPEATS; copy++) {
        const el = refs[copy * total + target]
        if (!el) continue
        const distance = Math.abs(pos(el) - scrolled)
        if (distance < bestDistance) {
          bestDistance = distance
          best = el
        }
      }
      if (!best) return
      const to = pos(best) - size(scroller) / 2 + size(best) / 2
      scroller.scrollTo(axis === "y" ? { top: to, behavior } : { left: to, behavior })
    },
    [total],
  )

  const go = useCallback(
    (next: number) => {
      const target = (next + total) % total
      setShowNote(false)
      setTouched(true)
      centerOn(reelRef.current, slideRefs.current, target, "smooth", "y")
      centerOn(stripRef.current, thumbRefs.current, target, "smooth", "x")
    },
    [total, centerOn],
  )

  // Arranca centrado en la copia del medio: hay pila de sobra para los dos lados.
  const mounted = useRef(false)
  useEffect(() => {
    const jump = (
      scroller: HTMLDivElement | null,
      refs: (HTMLButtonElement | null)[],
      axis: Axis,
    ) => {
      const el = refs[middle * total]
      if (!scroller || !el) return
      if (axis === "y") {
        scroller.scrollTop = el.offsetTop - scroller.clientHeight / 2 + el.clientHeight / 2
      } else {
        scroller.scrollLeft = el.offsetLeft - scroller.clientWidth / 2 + el.clientWidth / 2
      }
    }
    jump(reelRef.current, slideRefs.current, "y")
    jump(stripRef.current, thumbRefs.current, "x")
    mounted.current = true
  }, [middle, total])

  // La tira sigue al reel: si el libro activo cambió por un empujón del reel (y no
  // por un click), nadie más movió la tira, así que se recentra acá.
  useEffect(() => {
    if (!mounted.current) return
    centerOn(stripRef.current, thumbRefs.current, index, "smooth", "x")
  }, [index, centerOn])

  /** Scroll del reel: marca el libro activo y, cuando frena, recentra el loop. */
  const reelIdle = useRef<ReturnType<typeof setTimeout> | null>(null)
  const reelFrame = useRef(0)
  const onReelScroll = useCallback(() => {
    const reel = reelRef.current
    if (!reel) return

    if (!reelFrame.current) {
      reelFrame.current = requestAnimationFrame(() => {
        reelFrame.current = 0
        const mid = reel.scrollTop + reel.clientHeight / 2
        let best = 0
        let bestDistance = Infinity
        slideRefs.current.forEach((el, i) => {
          if (!el) return
          const distance = Math.abs(el.offsetTop + el.clientHeight / 2 - mid)
          if (distance < bestDistance) {
            bestDistance = distance
            best = i
          }
        })
        const next = best % total
        setIndex((prev) => {
          if (prev === next) return prev
          setShowNote(false)
          return next
        })
      })
    }

    if (reelIdle.current) clearTimeout(reelIdle.current)
    reelIdle.current = setTimeout(() => {
      const one = reel.scrollHeight / REPEATS
      if (reel.scrollTop < one * 0.5) reel.scrollTop += one
      else if (reel.scrollTop > one * (REPEATS - 1.5)) reel.scrollTop -= one
    }, IDLE_MS)
  }, [total])

  /** La tira de abajo es su propio loop: solo se recentra, no manda el activo. */
  const stripIdle = useRef<ReturnType<typeof setTimeout> | null>(null)
  const onStripScroll = useCallback(() => {
    const strip = stripRef.current
    if (!strip) return
    if (stripIdle.current) clearTimeout(stripIdle.current)
    stripIdle.current = setTimeout(() => {
      const one = strip.scrollWidth / REPEATS
      if (strip.scrollLeft < one * 0.5) strip.scrollLeft += one
      else if (strip.scrollLeft > one * (REPEATS - 1.5)) strip.scrollLeft -= one
    }, IDLE_MS)
  }, [])

  // La rueda sobre el reel ya lo mueve sola. Esto es para la otra mitad de la
  // pantalla: rodar sobre la ficha también pasa de libro, así no hay una zona
  // muerta donde el scroll no hace nada. Si la página tiene scroll propio
  // (pantallas chicas, ficha larga) se deja pasar y manda la página.
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      const reel = reelRef.current
      if (!reel) return
      if (reel.contains(e.target as Node)) return
      if (document.documentElement.scrollHeight > window.innerHeight + 4) return
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      if (!delta) return
      e.preventDefault()
      reel.scrollTop += delta
    }
    window.addEventListener("wheel", onWheel, { passive: false })
    return () => window.removeEventListener("wheel", onWheel)
  }, [])

  // Flechas del teclado: el reel se recorre sin mouse, en los dos ejes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") go(index + 1)
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") go(index - 1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [index, go])

  const mustRead = useMemo(
    () => books.filter((b) => getVerdict(b) === "must-read").length,
    [],
  )

  const copies = Array.from({ length: REPEATS })

  return (
    <div className="flex min-h-[calc(100svh-48px)] flex-col overflow-hidden">
      {/* Barra superior: de dónde venís a la izquierda, el tamaño de la pila a la derecha. */}
      <header className="mx-auto flex w-full max-w-[1240px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-4 md:py-5 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#57534E] transition-colors hover:text-[#12100E]"
          >
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            >
              ←
            </span>
            {t("back")}
          </Link>
          <span aria-hidden="true" className="text-[#6B6560]">
            ·
          </span>
          <h1 className="truncate font-serif text-[16px] tracking-tight text-[#12100E] sm:text-[17px] md:text-[19px]">
            {t("title")}
          </h1>
        </div>

        <p className="min-w-0 font-mono text-[10px] uppercase tracking-[0.08em] text-[#6B6560] tabular-nums sm:text-[11px]">
          {total} {t("books")}
          {/* En pantallas angostas no entra, y el dato no vale una segunda línea. */}
          <span className="hidden sm:inline">
            <span aria-hidden="true" className="mx-2 text-[#6B6560]">
              ·
            </span>
            <span className="text-[#B84D1E]">
              {mustRead} {verdictLabels["must-read"]}
            </span>
          </span>
        </p>
      </header>

      {/* ── La ficha, quieta a un lado; el reel corre al otro ──────────── */}
      <div className="relative mx-auto grid w-full max-w-[1240px] flex-1 items-center gap-6 px-4 py-2 md:gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10 lg:px-8 lg:py-4">
        <div className="order-2 lg:order-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: "easeOut" as const }}
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] text-[#6B6560] tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span aria-hidden="true" className="h-px w-8 bg-[#12100E]/20" />
                <span
                  className="font-mono text-[11px] uppercase tracking-[0.08em]"
                  style={{ color: VERDICT_FG[verdict] }}
                >
                  {verdictLabels[verdict]}
                </span>
              </div>

              <h2 className="mt-3 font-serif text-[27px] font-bold leading-[1.05] tracking-[-0.02em] text-[#12100E] sm:text-[36px] md:mt-4 lg:text-[48px]">
                {current.title}
              </h2>
              <p className="mt-2 text-[15px] text-[#57534E] sm:text-[16px] md:mt-3 md:text-[18px]">
                {current.author}
              </p>

              <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 sm:gap-x-10 md:mt-7 md:gap-y-4">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#6B6560]">
                    {t("myScore")}
                  </dt>
                  <dd className="mt-1 font-mono text-[16px] text-[#12100E] tabular-nums md:mt-1.5 md:text-[17px]">
                    {current.rating}
                    <span className="text-[#6B6560]">/5</span>
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#6B6560]">
                    {t("category")}
                  </dt>
                  <dd
                    className="mt-1 font-mono text-[16px] md:mt-1.5 md:text-[17px]"
                    style={{ color: CATEGORY_COLORS[current.category] ?? "#57534E" }}
                  >
                    {current.category}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#6B6560]">
                    {t("read")}
                  </dt>
                  <dd className="mt-1 font-mono text-[16px] text-[#12100E] tabular-nums md:mt-1.5 md:text-[17px]">
                    {current.year}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex flex-wrap items-center gap-2 md:mt-7">
                <button
                  type="button"
                  onClick={() => setShowNote((v) => !v)}
                  aria-expanded={showNote}
                  className="rounded-full border border-[#12100E]/15 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#57534E] transition-colors duration-200 hover:border-[#12100E]/35 hover:text-[#12100E]"
                >
                  {showNote ? t("hideAbout") : t("about")}
                </button>
                {/* Si de este libro quedó algo escrito, el camino natural es ir a leerlo. */}
                {noteSlug && (
                  <Link
                    href={`/notes/${noteSlug}`}
                    className="group/n inline-flex items-center gap-2 rounded-full border border-[#B84D1E]/40 bg-[#B84D1E]/[0.07] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#B84D1E] transition-colors duration-200 hover:border-[#B84D1E] hover:bg-[#B84D1E]/[0.12]"
                  >
                    {t("readNotes")}
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover/n:translate-x-0.5"
                    >
                      →
                    </span>
                  </Link>
                )}
                {current.appliedTo && (
                  <span className="rounded-full bg-[#5F7034]/[0.08] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#5F7034]">
                    → {current.appliedTo}
                  </span>
                )}
              </div>

              <AnimatePresence initial={false}>
                {showNote && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25, ease: "easeOut" as const }}
                    className="overflow-hidden"
                  >
                    <p className="mt-5 max-w-[46ch] text-[14px] leading-relaxed text-[#57534E] md:text-[15px]">
                      {current.takeaway ?? current.note}
                    </p>
                    {current.quote && (
                      <p className="mt-4 max-w-[46ch] border-l-2 border-[#12100E]/15 pl-3 font-serif text-[14px] italic leading-relaxed text-[#44403C] md:text-[15px]">
                        “{current.quote}”
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ── El reel ──────────────────────────────────────────────────────
            Se empuja hacia abajo con la rueda, el trackpad o el dedo, y no
            termina nunca. El libro que queda en el centro es el que manda la
            ficha: no hay que clickear nada. */}
        {/* El div de adentro mide lo que mide el reel, así el número se cuelga de la
            esquina de la tapa en vez de irse al borde de la columna. */}
        <div className="order-1 flex items-center justify-center lg:order-2">
          <div className="relative">
            {/* El número gigante de atrás es el pulso del reel: cambia con la tapa.
                Va sólo de contorno para que no tape las tapas que pasan por detrás. */}
            <span
              aria-hidden="true"
              style={{ WebkitTextStroke: "1px rgba(18,16,14,0.16)" }}
              className="pointer-events-none absolute -right-12 -top-10 z-10 hidden select-none font-serif text-[110px] font-bold leading-none text-transparent sm:block lg:-right-16 lg:-top-14 lg:text-[170px]"
            >
              {String(index + 1).padStart(2, "0")}
            </span>

            <div
              ref={reelRef}
              onScroll={onReelScroll}
              onPointerDown={() => setTouched(true)}
              role="listbox"
              aria-label={t("title")}
              className="relative flex h-[290px] snap-y snap-mandatory flex-col items-center gap-5 overflow-y-auto overscroll-contain sm:h-[360px] md:gap-6 lg:h-[480px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {copies.map((_, copy) =>
                list.map((book, i) => {
                  const active = i === index
                  return (
                    <button
                      key={`${copy}-${book.id}`}
                      type="button"
                      ref={(el) => {
                        slideRefs.current[copy * total + i] = el
                      }}
                      onClick={() => go(i)}
                      aria-hidden={copy !== middle}
                      tabIndex={copy === middle ? 0 : -1}
                      aria-label={`${book.title} — ${book.author}`}
                      aria-selected={active}
                      className={`relative h-[210px] w-[140px] shrink-0 snap-center overflow-hidden rounded-[3px] transition-all duration-500 ease-out sm:h-[270px] sm:w-[180px] lg:h-[360px] lg:w-[240px] ${
                        active
                          ? "scale-100 opacity-100 shadow-xl shadow-[#12100E]/15 ring-1 ring-[#12100E]/15"
                          : "scale-[0.82] opacity-30 hover:opacity-60"
                      }`}
                    >
                      <Cover book={book} priority={copy === middle && i === 0} />
                      {/* El lomo: lo que hace que se lea como un libro y no como una foto. */}
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-[7px] bg-gradient-to-r from-black/30 to-transparent"
                      />
                    </button>
                  )
                }),
              )}
            </div>

            {/* La pista se desvanece en cuanto se empuja el reel por primera vez. */}
            <p
              aria-hidden="true"
              className={`pointer-events-none absolute -bottom-6 left-1/2 w-max -translate-x-1/2 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B6560] transition-opacity duration-500 ${
                touched ? "opacity-0" : "opacity-100"
              }`}
            >
              {t("hint")}
            </p>
          </div>
        </div>
      </div>

      {/* ── La tira: el índice de la pila, también sin punta ─────────────── */}
      <div className="mx-auto flex w-full max-w-[1240px] items-center gap-3 px-4 pb-6 pt-4 md:gap-4 md:pb-10 lg:px-8">
        <button
          type="button"
          onClick={() => go(index - 1)}
          aria-label={t("previous")}
          className="hidden size-10 shrink-0 place-items-center rounded-full border border-[#12100E]/15 text-[#57534E] transition-colors duration-200 hover:border-[#12100E]/35 hover:text-[#12100E] sm:grid"
        >
          ↑
        </button>

        <div
          ref={stripRef}
          onScroll={onStripScroll}
          className="flex min-w-0 flex-1 items-end gap-1.5 overflow-x-auto overscroll-x-contain pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {copies.map((_, copy) =>
            list.map((book, i) => {
              const active = i === index
              return (
                <button
                  key={`${copy}-${book.id}`}
                  type="button"
                  ref={(el) => {
                    thumbRefs.current[copy * total + i] = el
                  }}
                  onClick={() => go(i)}
                  aria-hidden={copy !== middle}
                  tabIndex={copy === middle ? 0 : -1}
                  aria-label={`${book.title} — ${book.author}`}
                  aria-current={active}
                  className={`relative h-[40px] w-[28px] shrink-0 overflow-hidden rounded-[2px] transition-all duration-300 sm:h-[46px] sm:w-[32px] md:h-[54px] md:w-[38px] ${
                    active
                      ? "-translate-y-1.5 opacity-100 ring-1 ring-[#B84D1E]"
                      : "opacity-40 hover:opacity-75"
                  }`}
                >
                  <Cover book={book} />
                </button>
              )
            }),
          )}
        </div>

        <span className="shrink-0 font-mono text-[10px] text-[#6B6560] tabular-nums sm:text-[11px]">
          {index + 1} / {total}
        </span>

        <button
          type="button"
          onClick={() => go(index + 1)}
          aria-label={t("next")}
          className="hidden size-10 shrink-0 place-items-center rounded-full border border-[#12100E]/15 text-[#57534E] transition-colors duration-200 hover:border-[#12100E]/35 hover:text-[#12100E] sm:grid"
        >
          ↓
        </button>
      </div>
    </div>
  )
}
