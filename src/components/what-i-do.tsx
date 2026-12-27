"use client"

import { motion } from "framer-motion"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

/**
 * "Lo que hago": cuatro columnas, cada una con una pieza chica que se dibuja sola
 * cuando entra en pantalla. La forma es la de las tarjetas del sitio —rounded-2xl,
 * borde #3D3935, fondo #0C0A09, título serif— y cada una tiene su acento, el mismo
 * juego que los lomos de /projects y la biblioteca.
 *
 * El texto es corto a propósito: la pieza de abajo es la que cuenta el oficio.
 * Nada acá es una lista de servicios inventada — producto y código son Tegu, la
 * escritura es el blog y las notas, y la comunidad es Docta Valley.
 */

const inView = { once: true, margin: "-60px" } as const

/** Problema → producto → venta: la curva se dibuja sola. */
function Curve({ from, to }: { from: string; to: string }) {
  return (
    <div className="w-full">
      <svg viewBox="0 0 200 56" className="w-full h-[56px]" aria-hidden="true">
        <line x1="0" y1="54" x2="200" y2="54" stroke="#292524" strokeWidth="1" />
        <motion.path
          d="M2 52 C 56 52, 64 10, 128 7 C 160 6, 180 5, 198 4"
          fill="none"
          stroke="#A3B86C"
          strokeWidth="1.5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={inView}
          transition={{ duration: 1.1, ease: "easeInOut" as const }}
        />
        <motion.circle
          cx="198"
          cy="4"
          r="3"
          fill="#A3B86C"
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={inView}
          transition={{ duration: 0.3, delay: 1 }}
        />
      </svg>
      <div className="flex justify-between font-mono text-[10px] text-[#8A857F] mt-2">
        <span>{from}</span>
        <span>{to}</span>
      </div>
    </div>
  )
}

/** El deploy, línea por línea. */
function Terminal() {
  const lines = [
    <>
      <span className="text-[#8A857F]">$</span> git push
    </>,
    <>
      <span className="text-[#E8742A]">✓</span> tegu.ar{" "}
      <span className="text-[#8A857F]">online</span>
    </>,
  ]
  return (
    <div className="font-mono text-[11px] leading-[1.9] text-[#A8A29E]">
      {lines.map((line, i) => (
        <motion.p
          key={i}
          initial={{ opacity: 0, x: -6 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={inView}
          transition={{ duration: 0.3, delay: 0.25 + i * 0.5 }}
        >
          {line}
        </motion.p>
      ))}
      <p className="text-[#8A857F] flex items-center gap-1">
        $
        <motion.span
          animate={{ opacity: [1, 1, 0, 0] }}
          transition={{ duration: 1.1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
          className="inline-block w-[7px] h-[13px] bg-[#57534E]"
        />
      </p>
    </div>
  )
}

/** El espécimen: la voz es la tipografía del sitio. */
function Specimen() {
  return (
    <div className="flex items-end justify-between gap-3">
      <motion.span
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={inView}
        transition={{ duration: 0.45, ease: "easeOut" as const }}
        className="font-serif text-[46px] leading-[0.8] text-[#FAFAF9]"
      >
        Aa
      </motion.span>
      <div className="flex gap-1.5 pb-1">
        {["#7CA5C4", "#A3B86C", "#E8742A", "#D4A76A"].map((c, i) => (
          <motion.span
            key={c}
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={inView}
            transition={{ duration: 0.3, delay: 0.2 + i * 0.08 }}
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: c }}
            aria-hidden="true"
          />
        ))}
      </div>
    </div>
  )
}

/** Un punto por builder: los que se encienden entran de a uno. */
function Dots() {
  const TOTAL = 150
  let lit = -1
  return (
    <div>
      <div
        className="grid grid-cols-[repeat(25,1fr)] lg:grid-cols-[repeat(15,1fr)] gap-[3px]"
        aria-hidden="true"
      >
        {Array.from({ length: TOTAL }).map((_, i) => {
          const isLit = i % 13 === 0
          if (isLit) lit += 1
          return isLit ? (
            <motion.span
              key={i}
              initial={{ backgroundColor: "#3D3935" }}
              whileInView={{ backgroundColor: "#D4A76A" }}
              viewport={inView}
              transition={{ duration: 0.25, delay: 0.2 + lit * 0.07 }}
              className="aspect-square rounded-full"
            />
          ) : (
            <span key={i} className="aspect-square rounded-full bg-[#3D3935]" />
          )
        })}
      </div>
      <p className="font-mono text-[10px] text-[#8A857F] mt-2">+300</p>
    </div>
  )
}

const CARDS = [
  { key: "product", accent: "#A3B86C", href: "/projects", external: false, visual: null },
  { key: "code", accent: "#E8742A", href: "https://github.com/mativallej", external: true, visual: <Terminal /> },
  { key: "writing", accent: "#7CA5C4", href: "/blog", external: false, visual: <Specimen /> },
  { key: "community", accent: "#D4A76A", href: "https://www.doctavalley.com.ar", external: true, visual: <Dots /> },
] as const

export function WhatIDo() {
  const t = useTranslations("WhatIDo")
  // La curva es la unica pieza con texto propio, y va traducida como el resto.
  const curve = <Curve from={t("curve.from")} to={t("curve.to")} />

  return (
    <section className="px-4 lg:px-8 py-20 max-w-[1080px] mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6, ease: "easeOut" as const }}
      >
        <div className="flex items-center justify-between gap-4 mb-6">
          <h2 className="font-mono text-caption text-[#A8A29E] uppercase tracking-[0.08em]">
            {t("label")}
          </h2>
          <Link
            href="/projects"
            className="flex-shrink-0 inline-flex items-center gap-1.5 font-mono text-caption text-[#A8A29E] border border-[#3D3935]/60 rounded-full px-3 py-1 hover:text-white hover:border-[#57534E] transition-colors duration-200"
          >
            {t("viewAll")}
          </Link>
        </div>
      </motion.div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {CARDS.map((card, i) => {
          const inner = (
            <>
              <div className="flex flex-col gap-2.5">
                <span
                  className="h-1 w-8 rounded-full transition-all duration-300 group-hover:w-12"
                  style={{ backgroundColor: card.accent }}
                  aria-hidden="true"
                />
                <h3 className="font-serif text-[20px] leading-[1.15] text-[#FAFAF9] flex items-center gap-2">
                  {t(`cards.${card.key}.title`)}
                  <span
                    className="font-mono text-[12px] text-[#8A857F] group-hover:text-[#A8A29E] group-hover:translate-x-0.5 transition-all duration-200"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </h3>
                <p className="text-body-sm text-[#A8A29E] leading-relaxed">
                  {t(`cards.${card.key}.text`)}
                </p>
              </div>
              <div className="mt-auto pt-6">{card.visual ?? curve}</div>
            </>
          )
          const className =
            "group flex flex-col justify-between gap-5 rounded-2xl border border-[#3D3935]/60 bg-[#0C0A09] p-5 min-h-[270px] hover:border-[#57534E] hover:bg-[#12100E] transition-colors duration-200 h-full"

          return (
            <motion.div
              key={card.key}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, ease: "easeOut" as const, delay: i * 0.07 }}
            >
              {card.external ? (
                <a href={card.href} target="_blank" rel="noopener noreferrer" className={className}>
                  {inner}
                </a>
              ) : (
                <Link href={card.href} className={className}>
                  {inner}
                </Link>
              )}
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
