"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { STARSHIP_BODY, STARSHIP_FLAME } from "@/components/bip/starship"

/** Hasta dónde se puede bajar antes de que se vaya: el hero, y nada más. */
const HERO_ONLY = 48

/**
 * La puerta a `/building-in-public`, en la esquina de la home: la misma pila de cards
 * que antes era "Shipped" (eso ahora es una historia de esa página), con una Starship.
 *
 * Solo en la home y solo en el hero: apenas se scrollea, se va, y vuelve si se sube
 * hasta arriba. En el teléfono es más chica para no tapar los botones del hero.
 */
export function BipLauncher() {
  const t = useTranslations("Ship")
  const [top, setTop] = useState(true)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    const onScroll = () => setTop(window.scrollY < HERO_ONLY)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <motion.div
      initial={false}
      animate={{ opacity: top ? 1 : 0, y: top ? 0 : 24 }}
      transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={`fixed bottom-5 right-5 z-30 md:bottom-6 md:right-6 ${top ? "" : "pointer-events-none"}`}
      aria-hidden={!top}
    >
      <Link
        href="/building-in-public"
        aria-label={t("launcherAria")}
        tabIndex={top ? undefined : -1}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        className="relative block h-[76px] w-[76px] md:h-[112px] md:w-[112px]"
      >
        <motion.span
          aria-hidden
          className="absolute inset-0 block"
          animate={{ rotate: hovered ? -3 : 0, scale: hovered ? 1.06 : 1 }}
          transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {/* Las dos de atrás */}
          <span className="absolute inset-0 -rotate-[8deg] translate-x-1.5 translate-y-1.5 rounded-2xl border border-[#3D3935] bg-[#3D3935]/60 shadow-xl" />
          <span className="absolute inset-0 -rotate-[4deg] translate-x-0.5 translate-y-0.5 rounded-2xl border border-[#3D3935] bg-[#12100E] shadow-xl" />

          {/* La de adelante */}
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 overflow-hidden rounded-2xl border-2 border-[#A3B86C]/70 bg-gradient-to-br from-[#1C1917] via-[#0C0A09] to-[#080706] p-2 shadow-2xl shadow-[#080706]/80 transition-colors duration-200 hover:border-[#A3B86C]">
            <motion.svg
              viewBox="0 0 16 16"
              className="h-8 w-8 md:h-12 md:w-12"
              animate={{ y: hovered ? -4 : [0, -2, 0] }}
              transition={
                hovered
                  ? { duration: 0.35 }
                  : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
              }
            >
              <path d={STARSHIP_BODY} fill="#E7E5E4" />
              <motion.path
                d={STARSHIP_FLAME}
                fill="#FB923C"
                style={{ transformOrigin: "8px 13.3px" }}
                animate={{ scaleY: hovered ? 1.6 : [1, 1.25, 1] }}
                transition={hovered ? { duration: 0.2 } : { duration: 0.6, repeat: Infinity }}
              />
            </motion.svg>
            <span className="hidden text-center font-mono text-[9px] uppercase leading-tight tracking-[0.08em] text-[#FB923C] md:block">
              {t("launcher")}
            </span>
          </span>

          {/* El punto que late */}
          <span className="absolute -left-1 -top-1 z-10 flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#A3B86C] opacity-70" />
            <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-[#080706] bg-[#A3B86C]" />
          </span>
        </motion.span>
      </Link>
    </motion.div>
  )
}
