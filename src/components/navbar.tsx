"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useTranslations } from "next-intl"
import { Link, usePathname, useRouter } from "@/i18n/navigation"
import { LocaleSwitcher } from "@/components/locale-switcher"

const navLinks = [
  { key: "about", href: "/about", scroll: false },
  { key: "products", href: "/crafts", scroll: false },
  { key: "blog", href: "/blog", scroll: false },
  { key: "reading", href: "/reading", scroll: false },
  { key: "plan", href: "/plan", scroll: false },
] as const

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const t = useTranslations("Navbar")
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  // La página alterna fondos claros y oscuros. Sobre el hero el navbar se
  // retira del todo —esa tarjeta lleva sus propios links—; sobre cualquier otra
  // superficie clara vuelve, pero invertido: en oscuro sería ilegible.
  const [onHeroCard, setOnHeroCard] = useState(false)
  const [onLight, setOnLight] = useState(false)

  // Inner pages always show the border. Home only shows it after scroll.
  const isInnerPage = pathname !== "/" && pathname !== ""
  const showBorder = isInnerPage || scrolled || menuOpen
  // Retirado sólo sobre el hero; invertido mientras siga habiendo fondo claro.
  const hidden = onHeroCard && !menuOpen
  const light = onLight && !menuOpen
  const linkTone = light
    ? "text-[#57534E] hover:text-[#12100E]"
    : "text-[#A8A29E] hover:text-white"

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8)
      const hero = document.getElementById("about")
      setOnHeroCard(
        hero !== null && window.scrollY < hero.offsetTop + hero.offsetHeight - 96,
      )
      // Qué hay justo debajo de la barra. Cada sección clara se marca con
      // `data-surface="light"`, así sumar una nueva no toca este archivo.
      const middle = 24
      setOnLight(
        Array.from(document.querySelectorAll('[data-surface="light"]')).some((el) => {
          const r = el.getBoundingClientRect()
          return r.top <= middle && r.bottom >= middle
        }),
      )
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [pathname])

  // Lock body scroll when mobile menu open
  useEffect(() => {
    if (!menuOpen) return
    const original = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = original }
  }, [menuOpen])

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  // Close on Esc
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [menuOpen])

  const handleScrollLink = (e: React.MouseEvent, href: string) => {
    e.preventDefault()
    if (pathname === "/") {
      document.querySelector(href)?.scrollIntoView({ behavior: "smooth" })
    } else {
      router.push("/" + href)
    }
    setMenuOpen(false)
  }

  return (
    <>
      <nav
        className={`${isInnerPage ? "sticky" : "fixed inset-x-0"} top-0 z-50 backdrop-blur-[6px] transition-all duration-200 ${hidden ? "pointer-events-none -translate-y-full opacity-0" : "translate-y-0 opacity-100"} ${showBorder ? (light ? "border-b border-[#12100E]/10" : "border-b border-[#3D3935]/60") : "border-b border-transparent"}`}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="flex items-center justify-between h-12 px-4 lg:px-8 max-w-[1080px] mx-auto">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault()
              if (pathname === "/") {
                window.scrollTo({ top: 0, behavior: "smooth" })
              } else {
                router.push("/")
              }
            }}
            className="hover:opacity-80 transition-opacity cursor-pointer"
          >
            {/* Monograma en STIX, no el memoji: hereda el tono del navbar y no
                compite con nada. El favicon y el manifest siguen con la foto. */}
            <span
              className={`font-serif text-[18px] font-semibold leading-none tracking-[-0.04em] ${
                light ? "text-[#12100E]" : "text-[#FAFAF9]"
              }`}
            >
              MV
              <span className="sr-only"> — Matias Vallejos, inicio</span>
            </span>
          </a>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-5">
            {navLinks.map((link) =>
              link.scroll ? (
                <a
                  key={link.key}
                  href={link.href}
                  onClick={(e) => handleScrollLink(e, link.href)}
                  className={`font-mono text-[13px] lowercase leading-none transition-colors duration-200 cursor-pointer px-2 py-3 ${linkTone}`}
                >
                  {t(link.key)}
                </a>
              ) : (
                <Link
                  key={link.key}
                  href={link.href}
                  className={`font-mono text-[13px] lowercase leading-none transition-colors duration-200 px-2 py-3 ${linkTone}`}
                >
                  {t(link.key)}
                </Link>
              )
            )}
            <LocaleSwitcher light={light} />
          </div>

          {/* Mobile menu trigger — text-only, on-brand */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className={`md:hidden font-mono text-[13px] lowercase leading-none transition-colors duration-200 cursor-pointer px-2 py-3 ${linkTone}`}
          >
            {menuOpen ? "close" : "menu"}
          </button>
        </div>
      </nav>

      {/* Mobile menu overlay — minimalist, design-system-aligned */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" as const }}
            className="md:hidden fixed inset-0 top-12 z-40 bg-[#080706]/95 backdrop-blur-md flex flex-col"
            onClick={() => setMenuOpen(false)}
          >
            <motion.div
              initial={{ y: -6, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -6, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" as const, delay: 0.04 }}
              className="flex flex-col px-4 pt-6"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Section label — same pattern as section headers across the site */}
              <span className="font-mono text-caption text-[#A8A29E] uppercase tracking-[0.08em] mb-4">
                Navigate
              </span>

              {/* Nav list — consistent with desktop nav typography (mono lowercase) */}
              <div className="flex flex-col">
                {navLinks.map((link) => {
                  const active = pathname === link.href
                  return link.scroll ? (
                    <a
                      key={link.key}
                      href={link.href}
                      onClick={(e) => handleScrollLink(e, link.href)}
                      className="group flex items-center justify-between py-4 border-b border-[#3D3935]/60 cursor-pointer"
                    >
                      <span
                        className={`font-mono text-[16px] lowercase leading-none transition-colors duration-200 ${active ? "text-[#FB923C]" : "text-[#A8A29E] group-hover:text-white"}`}
                      >
                        {t(link.key)}
                      </span>
                      <span
                        className={`text-body transition-all duration-200 ${active ? "text-[#FB923C]" : "text-[#8A857F] group-hover:text-[#A8A29E] group-hover:translate-x-0.5"}`}
                      >
                        →
                      </span>
                    </a>
                  ) : (
                    <Link
                      key={link.key}
                      href={link.href}
                      className="group flex items-center justify-between py-4 border-b border-[#3D3935]/60"
                    >
                      <span
                        className={`font-mono text-[16px] lowercase leading-none transition-colors duration-200 ${active ? "text-[#FB923C]" : "text-[#A8A29E] group-hover:text-white"}`}
                      >
                        {t(link.key)}
                      </span>
                      <span
                        className={`text-body transition-all duration-200 ${active ? "text-[#FB923C]" : "text-[#8A857F] group-hover:text-[#A8A29E] group-hover:translate-x-0.5"}`}
                      >
                        →
                      </span>
                    </Link>
                  )
                })}
              </div>

              {/* Language switcher — also follows the section pattern */}
              <span className="font-mono text-caption text-[#A8A29E] uppercase tracking-[0.08em] mt-8 mb-4">
                Language
              </span>
              <div className="py-2">
                <LocaleSwitcher light={light} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
