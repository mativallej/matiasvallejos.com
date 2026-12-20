"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { SHIPS } from "@/data/ships"

/** Cuánto queda cada card arriba del mazo cuando nadie lo toca. */
const EVERY = 3600

/**
 * Lo que lancé, como un mazo: la card de arriba es un link, y se pasa arrastrándola,
 * con las flechas o con los puntos.
 *
 * Vive dentro de una historia de `/building-in-public`, y eso pide tres cuidados:
 *   - **Cada card es un `<a>` de verdad.** El mazo de historias ignora los toques sobre
 *     links y botones, así que tocar la card la abre en vez de saltar de historia.
 *   - **El arrastre es solo horizontal y es del mazo** (`touch-pan-y`): sobre la card,
 *     deslizar pasa de lanzamiento, no de historia.
 *   - **Rota sola mientras se ve** y deja de hacerlo apenas alguien lo toca.
 */
export function ShipStack() {
  const t = useTranslations("Ship")
  const locale = useLocale()
  const [index, setIndex] = useState(0)
  const [dir, setDir] = useState(1)
  const [touched, setTouched] = useState(false)
  const [visible, setVisible] = useState(false)
  // La fecha relativa depende del reloj de quien mira: se calcula después de montar.
  const [now, setNow] = useState<number | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const dragged = useRef(false)

  useEffect(() => setNow(Date.now()), [])

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.6 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!visible || touched) return
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return
    const id = window.setInterval(() => {
      setDir(1)
      setIndex((i) => (i + 1) % SHIPS.length)
    }, EVERY)
    return () => window.clearInterval(id)
  }, [visible, touched])

  const go = useCallback((to: number, d: number) => {
    setTouched(true)
    setDir(d)
    setIndex((to + SHIPS.length) % SHIPS.length)
  }, [])

  const ship = SHIPS[index]
  const target = t(`ships.${ship.id}.target` as const)
  const description = t(`ships.${ship.id}.description` as const)
  const bullets = ship.hasBullets ? (t.raw(`ships.${ship.id}.bullets`) as string[]) : undefined
  const ago = now === null ? "" : relative(ship.shippedAt, now, locale)
  const external = ship.link.startsWith("http")

  const body = (
    <>
      {ship.tagKey && (
        <span className="mb-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[#FB923C]">
          {t(ship.tagKey)}
        </span>
      )}
      <span className="mb-3 font-serif text-[21px] leading-[1.2] tracking-tight text-white">{target}</span>
      {bullets?.length ? (
        <span className="flex flex-col gap-1">
          {bullets.map((b, i) => (
            <span key={i} className="flex items-baseline gap-2 font-mono text-[11px] leading-snug text-[#A8A29E]">
              <span className="flex-shrink-0">→</span>
              <span>{b}</span>
            </span>
          ))}
        </span>
      ) : (
        <span className="line-clamp-5 font-mono text-[11px] leading-relaxed text-[#A8A29E]">{description}</span>
      )}
      <span className="mt-auto flex items-center justify-between gap-3 pt-3 font-mono text-[11px] tracking-tight">
        <span>
          <span className="text-[#A8A29E]">{t("shipped")}</span> <span className="text-white">{ago}</span>
        </span>
        <span className="text-[#E8742A]">
          {t("open")} {external ? "↗" : "→"}
        </span>
      </span>
    </>
  )

  const cardClass =
    "absolute inset-0 flex flex-col overflow-hidden rounded-3xl border-2 border-[#A3B86C]/45 bg-gradient-to-br from-[#1C1917] via-[#0C0A09] to-[#080706] p-6 shadow-2xl shadow-[#080706]/80 transition-colors duration-300 hover:border-[#A3B86C]/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A3B86C]/60"
  // Un arrastre termina en un click: ese no abre la card.
  const guard = (e: React.MouseEvent) => {
    if (dragged.current) e.preventDefault()
  }

  return (
    <div ref={rootRef} className="flex w-full flex-col items-center gap-5">
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={t("deck")}
        className="relative aspect-square w-[min(320px,78vw)] md:w-[340px]"
      >
        {/* La que sigue, asomando atrás. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-3xl border border-[#3D3935] bg-[#12100E] shadow-xl"
          style={{ transform: "translate(12px, 12px) rotate(4deg)" }}
        />
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div
            key={ship.id}
            custom={dir}
            variants={{
              enter: (d: number) => ({ opacity: 0, scale: 0.94, x: 30 * d, rotate: 3 * d }),
              center: { opacity: 1, scale: 1, x: 0, rotate: 0 },
              exit: (d: number) => ({ opacity: 0, scale: 0.92, x: -40 * d, rotate: -3 * d }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.35}
            onDragStart={() => {
              dragged.current = true
            }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60 || info.velocity.x < -300) go(index + 1, 1)
              else if (info.offset.x > 60 || info.velocity.x > 300) go(index - 1, -1)
              window.setTimeout(() => {
                dragged.current = false
              }, 60)
            }}
            whileDrag={{ scale: 0.98 }}
            className="absolute inset-0 touch-pan-y select-none"
          >
            {external ? (
              <a
                href={ship.link}
                target="_blank"
                rel="noopener noreferrer"
                draggable={false}
                onClick={guard}
                className={cardClass}
              >
                {body}
              </a>
            ) : (
              <Link href={ship.link} draggable={false} onClick={guard} className={cardClass}>
                {body}
              </Link>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-3">
        <Arrow label={t("prev")} onClick={() => go(index - 1, -1)} flip />
        <div className="flex items-center">
          {SHIPS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => go(i, i >= index ? 1 : -1)}
              aria-label={`${i + 1} / ${SHIPS.length}`}
              aria-current={i === index}
              className="group flex h-6 w-5 items-center justify-center"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-300 ${
                  i === index ? "w-4 bg-[#A3B86C]" : "w-1.5 bg-[#57534E] group-hover:bg-[#A8A29E]"
                }`}
              />
            </button>
          ))}
        </div>
        <Arrow label={t("next")} onClick={() => go(index + 1, 1)} />
      </div>
    </div>
  )
}

function Arrow({ label, onClick, flip }: { label: string; onClick: () => void; flip?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-[#3D3935] text-[#A8A29E] transition-colors hover:border-[#57534E] hover:text-white"
    >
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden className={flip ? "rotate-180" : ""}>
        <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}

/** "hace 3 meses" / "3 months ago", con el formato del idioma de la página. */
function relative(iso: string, now: number, locale: string): string {
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" })
  const s = Math.round((new Date(iso).getTime() - now) / 1000)
  const abs = Math.abs(s)
  if (abs < 3600) return rtf.format(Math.round(s / 60), "minute")
  if (abs < 86_400 * 2) return rtf.format(Math.round(s / 3600), "hour")
  if (abs < 86_400 * 30) return rtf.format(Math.round(s / 86_400), "day")
  if (abs < 86_400 * 365) return rtf.format(Math.round(s / (86_400 * 30)), "month")
  return rtf.format(Math.round(s / (86_400 * 365)), "year")
}
