"use client"

import { motion, type Variants } from "framer-motion"
import { useTranslations } from "next-intl"
import { cn } from "@/lib/utils"
import { Link } from "@/i18n/navigation"
import { plan } from "@/data/plan"
import { useActiveOnScroll } from "@/lib/use-active-on-scroll"

/**
 * La historia, contada en la misma línea de tiempo que `/plan`: un riel vertical,
 * un nodo por hito y el año que queda en el centro de la pantalla encendido. Las
 * dos páginas comparten el hook `useActiveOnScroll`, así que se mueven igual.
 *
 * Los hechos y su orden salen del archivo narrativo de Matías. Las fechas son las
 * canónicas (fijadas el 2026-11-08): el código arranca en 2020, la credencial del
 * fútbol son 16 años y Tegu nace en marzo de 2026. El empleador no se nombra, y el
 * despido va con la cita suave — nunca como "me echaron".
 */
/**
 * El artículo que cuenta ese capítulo en largo. Sólo los que existen: un capítulo
 * sin pieza escrita no lleva link, no se le inventa uno.
 */
const CHAPTER_LINK: Partial<Record<(typeof CHAPTERS)[number], string>> = {
  futbol: "/todo-es-imposible-hasta-que-salis-y-jugas",
  libre: "/como-cambiar-de-carrera-cuando-sentis-que-ya-es-tarde",
  tegu: "/un-equipo-no-se-busca",
  telegrama: "/quien-me-manda-a-hacer-un-marketplace",
  hoy: "/mi-guia-para-hacer-crecer-un-marketplace-sin-inversion-externa",
}

const CHAPTERS = [
  "futbol",
  "carrera",
  "codigo",
  "libre",
  "dejar",
  "trabajo",
  "commit",
  "tegu",
  "telegrama",
  "hoy",
] as const

const rowVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut", delay: Math.min(i, 8) * 0.05 },
  }),
}

/** El nodo del riel. El último hito es el presente y va en naranja. */
function Node({ present, active }: { present?: boolean; active?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute left-0 top-[7px] size-[9px] rounded-full border-2 -translate-x-1/2 transition-all duration-300",
        present ? "border-[#A3B86C] bg-[#A3B86C]" : "border-[#57534E] bg-[#080706]",
        active && !present && "size-[13px] border-[#FB923C] bg-[#FB923C]",
        active && present && "size-[13px]",
      )}
    />
  )
}

export function AboutTimeline() {
  const t = useTranslations("AboutStory")
  const { setItem, isActive } = useActiveOnScroll(CHAPTERS.length)

  return (
    <section id="historia" className="px-4 lg:px-8 scroll-mt-20 pt-14 pb-20 md:pt-20 md:pb-28 max-w-[1080px] mx-auto w-full">
      <div className="mb-10 max-w-[620px]">
        <h2 className="font-mono text-caption text-[#A8A29E] uppercase tracking-[0.08em]">
          {t("label")}
        </h2>
        <p className="text-body-sm text-[#78716C] leading-relaxed mt-2">
          {t("intro")}
        </p>
      </div>

      {/* El riel es uno solo y lo atraviesa entero, igual que en /plan. */}
      <div className="relative border-l border-[#3D3935]/60 ml-[5px] sm:ml-2 max-w-[720px]">
        <ol className="list-none">
          {CHAPTERS.map((key, i) => {
            const active = isActive(i)
            const present = i === CHAPTERS.length - 1
            return (
              <motion.li
                key={key}
                ref={setItem(i)}
                custom={i}
                variants={rowVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "0px" }}
                className="relative pl-6 sm:pl-8 py-4"
              >
                <Node present={present} active={active} />
                {/* Sin cn() a propósito: `text-caption` es un tamaño propio del theme
                    y tailwind-merge lo confunde con una clase de color. Mismo caso
                    que en plan-timeline.tsx. */}
                <span
                  className={`block font-mono tabular-nums uppercase leading-none transition-all duration-300 ${
                    active
                      ? `text-[15px] md:text-[17px] tracking-[0.03em] ${present ? "text-[#A3B86C]" : "text-[#FB923C]"}`
                      : "text-[12px] tracking-[0.04em] text-[#57534E]"
                  }`}
                >
                  {t(`chapters.${key}.when`)}
                </span>
                <h3 className="text-body text-[#FAFAF9] mt-1.5 leading-snug">
                  {t(`chapters.${key}.title`)}
                </h3>
                <p className="text-body-sm text-[#A8A29E] leading-relaxed mt-1 max-w-[560px]">
                  {t(`chapters.${key}.note`)}
                </p>
                {CHAPTER_LINK[key] && (
                  <Link
                    href={CHAPTER_LINK[key]!}
                    className="group/link mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#A8A29E] border border-[#3D3935]/60 rounded-md px-2 py-1 hover:text-[#FB923C] hover:border-[#57534E] transition-colors duration-200"
                  >
                    {t(`chapters.${key}.link`)}
                    <span
                      className="transition-transform duration-200 group-hover/link:translate-x-0.5"
                      aria-hidden="true"
                    >
                      →
                    </span>
                  </Link>
                )}
              </motion.li>
            )
          })}
        </ol>

        <div className="mt-12 flex flex-wrap items-center gap-3">
          <Link
            href="/plan"
            className="group inline-flex items-center gap-2 rounded-full border border-[#FB923C]/40 bg-[#FB923C]/[0.07] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#FB923C] transition-colors duration-200 hover:border-[#FB923C] hover:bg-[#FB923C]/[0.12]"
          >
            {t("planCta")}
            <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
              →
            </span>
          </Link>
          <Link
            href={plan.article.href}
            className="group inline-flex items-center gap-2 rounded-full border border-[#3D3935]/60 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E] transition-colors duration-200 hover:border-[#57534E] hover:text-white"
          >
            {t("methodCta")}
            <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  )
}
