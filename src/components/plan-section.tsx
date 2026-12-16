"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useScroll, useSpring } from "framer-motion"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

export type PlanMilestone = {
  when: string
  title: string
  note?: string
}

export function PlanSection({ milestones }: { milestones: PlanMilestone[] }) {
  const t = useTranslations("PlanSection")
  const ref = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLLIElement | null)[]>([])

  // El hito activo: el que está más cerca del centro de la pantalla. Cambia de a
  // uno mientras se baja, y es lo que agranda y enciende el año.
  const [active, setActive] = useState(0)

  // La linea arranca a llenarse cuando la lista entra por abajo y termina
  // cuando el ultimo hito pasa por el medio de la pantalla.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.6"],
  })

  // El spring evita que la linea salte con el scroll por rueda.
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 })

  useEffect(() => {
    if (milestones.length === 0) return

    let frame = 0
    const pick = () => {
      frame = 0
      const mid = window.innerHeight / 2
      let best = 0
      let bestDistance = Infinity
      itemRefs.current.forEach((el, i) => {
        if (!el) return
        const rect = el.getBoundingClientRect()
        const distance = Math.abs(rect.top + rect.height / 2 - mid)
        if (distance < bestDistance) {
          bestDistance = distance
          best = i
        }
      })
      setActive(best)
    }

    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(pick)
    }

    pick()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [milestones.length])

  if (milestones.length === 0) return null

  return (
    <section id="plan" className="px-4 lg:px-8 py-16 md:py-24 max-w-[1080px] mx-auto">
      <div className="flex items-baseline justify-between gap-4 mb-10 md:mb-14">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
          {t("label")}
        </span>
        <span className="font-mono text-[11px] text-[#57534E] tabular-nums">
          {milestones[0]?.when} — {milestones[milestones.length - 1]?.when}
        </span>
      </div>

      <div ref={ref} className="relative pl-7 md:pl-10">
        {/* Riel apagado de fondo */}
        <div className="absolute left-[3px] md:left-[7px] top-2 bottom-2 w-px bg-[#3D3935]/60" aria-hidden="true" />
        {/* El mismo riel, encendido, escalando con el scroll */}
        <motion.div
          style={{ scaleY: progress, transformOrigin: "top" }}
          className="absolute left-[3px] md:left-[7px] top-2 bottom-2 w-px bg-[#FB923C]"
          aria-hidden="true"
        />

        <ol className="flex flex-col">
          {milestones.map((m, i) => {
            const isActive = i === active
            return (
              <motion.li
                key={`${m.when}-${m.title}`}
                ref={(el) => {
                  itemRefs.current[i] = el
                }}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.45, ease: "easeOut", delay: (i % 4) * 0.05 }}
                className="relative py-4 md:py-5"
              >
                <span
                  className={`absolute -left-7 md:-left-10 top-[24px] md:top-[27px] rounded-full ring-4 ring-[#080706] transition-all duration-300 ${
                    isActive
                      ? "h-[11px] w-[11px] -ml-[2px] bg-[#FB923C]"
                      : "h-[7px] w-[7px] bg-[#57534E]"
                  }`}
                  aria-hidden="true"
                />
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-6 md:gap-8">
                  {/* El año es lo que marca el paso: crece y se enciende cuando es el activo. */}
                  <span
                    className={`font-mono tabular-nums shrink-0 leading-none transition-all duration-300 sm:w-[76px] md:w-[88px] ${
                      isActive
                        ? "text-[16px] md:text-[19px] text-[#FB923C]"
                        : "text-[12px] md:text-[13px] text-[#57534E]"
                    }`}
                  >
                    {m.when}
                  </span>
                  <div className="min-w-0 mt-2 sm:mt-0">
                    <p
                      className={`text-body leading-snug transition-colors duration-300 ${
                        isActive ? "text-[#FAFAF9]" : "text-[#A8A29E]"
                      }`}
                    >
                      {m.title}
                    </p>
                    {m.note && (
                      <p
                        className={`mt-1 text-body-sm leading-relaxed transition-colors duration-300 ${
                          isActive ? "text-[#A8A29E]" : "text-[#78716C]"
                        }`}
                      >
                        {m.note}
                      </p>
                    )}
                  </div>
                </div>
              </motion.li>
            )
          })}
        </ol>
      </div>

      <Link
        href="/plan"
        className="group inline-flex items-center gap-2 mt-10 font-mono text-[12px] uppercase tracking-[0.08em] text-[#A8A29E] border border-[#3D3935]/60 rounded-full px-4 py-2 hover:text-[#FAFAF9] hover:border-[#57534E] transition-colors duration-200"
      >
        {t("cta")}
        <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
          →
        </span>
      </Link>
    </section>
  )
}
