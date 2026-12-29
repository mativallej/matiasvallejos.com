"use client"

import { useRef } from "react"
import { motion, useScroll, useSpring } from "framer-motion"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { useActiveOnScroll } from "@/lib/use-active-on-scroll"

export type PlanMilestone = {
  when: string
  title: string
  note?: string
  /** El artículo que cuenta ese hito en largo, cuando existe. */
  href?: string
  linkLabel?: string
}

/**
 * La línea de tiempo. La usan el plan de la home y la historia de `/about`:
 * son la misma pieza —un riel que se enciende con el scroll y un año que crece
 * cuando pasa por el medio de la pantalla— con otro contenido.
 *
 * Sin props extra se comporta como siempre: título "El plan", el rango de años
 * a la derecha y el link a `/plan` abajo.
 */
export function PlanSection({
  milestones,
  id = "plan",
  heading,
  intro,
  caption,
  cta,
}: {
  milestones: PlanMilestone[]
  id?: string
  heading?: string
  /** Una línea de contexto debajo del título. */
  intro?: string
  /** El dato chico de la derecha. `null` lo saca. */
  caption?: string | null
  /** `null` saca el botón del pie. */
  cta?: { href: string; label: string } | null
}) {
  const t = useTranslations("PlanSection")
  const ref = useRef<HTMLDivElement>(null)

  // El hito activo es el que queda en el medio de la pantalla: crece el año y se
  // enciende. El criterio lo comparte con la línea de tiempo de `/plan`.
  const { setItem, isActive } = useActiveOnScroll(milestones.length)

  // La linea arranca a llenarse cuando la lista entra por abajo y termina
  // cuando el ultimo hito pasa por el medio de la pantalla.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.6"],
  })

  // El spring evita que la linea salte con el scroll por rueda.
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 })

  if (milestones.length === 0) return null

  return (
    <section id={id} data-surface="light" className="bg-[#FAFAF9] px-4 pb-12 pt-12 md:pb-16 md:pt-16 lg:px-8">
      <div className="mx-auto max-w-[1080px]">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3 md:mb-7">
        <h2 className="font-serif text-[22px] leading-[1.2] tracking-[-0.02em] text-[#12100E] md:text-[26px]">
          {heading ?? t("label")}
        </h2>
        {caption !== null && (
          <span className="font-mono text-[11px] tabular-nums text-[#6B6560]">
            {caption ?? `${milestones[0]?.when} — ${milestones[milestones.length - 1]?.when}`}
          </span>
        )}
      </div>

      {intro && (
        <p className="mb-9 max-w-[62ch] text-body-sm leading-relaxed text-[#57534E] md:mb-11">
          {intro}
        </p>
      )}

      <div ref={ref} className="relative pl-7 md:pl-10">
        {/* Riel apagado de fondo */}
        <div className="absolute left-[3px] md:left-[7px] top-2 bottom-2 w-px bg-[#12100E]/15" aria-hidden="true" />
        {/* El mismo riel, encendido, escalando con el scroll */}
        <motion.div
          style={{ scaleY: progress, transformOrigin: "top" }}
          className="absolute left-[3px] md:left-[7px] top-2 bottom-2 w-px bg-[#B84D1E]"
          aria-hidden="true"
        />

        <ol className="flex flex-col">
          {milestones.map((m, i) => {
            const active = isActive(i)
            return (
              <motion.li
                key={`${m.when}-${m.title}`}
                ref={setItem(i)}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.45, ease: "easeOut" as const, delay: (i % 4) * 0.05 }}
                className="relative py-4 md:py-5"
              >
                <span
                  className={`absolute -left-7 md:-left-10 top-[24px] md:top-[27px] rounded-full ring-4 ring-[#FAFAF9] transition-all duration-300 ${
                    active
                      ? "h-[11px] w-[11px] -ml-[2px] bg-[#B84D1E]"
                      : "h-[7px] w-[7px] bg-[#57534E]"
                  }`}
                  aria-hidden="true"
                />
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-6 md:gap-8">
                  {/* El año es lo que marca el paso: crece y se enciende cuando es el activo. */}
                  <span
                    className={`font-mono tabular-nums shrink-0 leading-none transition-all duration-300 sm:w-[76px] md:w-[88px] ${
                      active
                        ? "text-[16px] md:text-[19px] text-[#B84D1E]"
                        : "text-[12px] md:text-[13px] text-[#8A857F]"
                    }`}
                  >
                    {m.when}
                  </span>
                  <div className="min-w-0 mt-2 sm:mt-0">
                    <p
                      className={`text-body leading-snug transition-colors duration-300 ${
                        active ? "text-[#12100E]" : "text-[#57534E]"
                      }`}
                    >
                      {m.title}
                    </p>
                    {m.note && (
                      <p
                        className={`mt-1 text-body-sm leading-relaxed transition-colors duration-300 ${
                          active ? "text-[#57534E]" : "text-[#6B6560]"
                        }`}
                      >
                        {m.note}
                      </p>
                    )}
                    {m.href && m.linkLabel && (
                      <Link
                        href={m.href}
                        className="mt-3 inline-block font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6560] transition-colors duration-200 hover:text-[#12100E]"
                      >
                        {m.linkLabel} <span aria-hidden="true">→</span>
                      </Link>
                    )}
                  </div>
                </div>
              </motion.li>
            )
          })}
        </ol>
      </div>

      {cta !== null && (
        <Link
          href={cta?.href ?? "/plan"}
          className="group inline-flex items-center gap-2 mt-10 font-mono text-[12px] uppercase tracking-[0.08em] text-[#57534E] border border-[#12100E]/15 rounded-full px-4 py-2 hover:text-[#12100E] hover:border-[#12100E]/40 transition-colors duration-200"
        >
          {cta?.label ?? t("cta")}
          <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
            →
          </span>
        </Link>
      )}
      </div>
    </section>
  )
}
