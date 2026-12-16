"use client"

import { motion } from "framer-motion"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { BadgeSection } from "./badge-section"

// Los tres se apoyan en D-05, cerrada por Matias el 2026-12-16: "mi posicionamiento
// es como builder, como emprendedor, creador y escritor". No son valores inventados:
// cada columna cuenta un hecho que el sitio ya publica.
const FOUNDATIONS = [
  { key: "builder", href: "/projects", external: false },
  { key: "founder", href: "https://tegu.ar", external: true },
  { key: "writer", href: "/blog", external: false },
] as const

const columnVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" as const, delay: i * 0.08 },
  }),
}

export function AboutIntro() {
  const t = useTranslations("About")
  // El texto grande es la version larga de la identidad — la misma que sirve
  // Person.description en el JSON-LD. Una sola fuente: Meta.identity.
  const tMeta = useTranslations("Meta")

  return (
    <section className="px-4 lg:px-8 pt-6 pb-16 md:pt-12 md:pb-24 max-w-[1080px] mx-auto w-full">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 font-mono text-caption text-[#A8A29E] border border-[#3D3935]/60 rounded-full px-3 py-1 hover:text-white hover:border-[#57534E] transition-colors duration-200 mb-10 md:mb-16"
      >
        <span className="text-[#A8A29E]">←</span>
        <span>{t("backHome")}</span>
      </Link>

      <div className="grid gap-10 md:grid-cols-[1fr_340px] md:gap-14 md:items-start">
        <div className="flex flex-col gap-12 md:gap-16 md:order-1">
          <div className="flex flex-col gap-5">
            <span className="font-mono text-caption text-[#57534E] uppercase">
              {t("label")}
            </span>
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="font-serif text-[28px] sm:text-[34px] md:text-[42px] font-normal leading-[1.15] tracking-[-0.03em] text-[#FAFAF9] text-balance"
            >
              {tMeta("identity")}
            </motion.h1>
          </div>

          <div className="grid gap-8 sm:grid-cols-3 sm:gap-6">
            {FOUNDATIONS.map((f, i) => (
              <motion.div
                key={f.key}
                custom={i}
                variants={columnVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-60px" }}
                className="flex flex-col gap-2 items-start"
              >
                <h2 className="text-body font-semibold text-[#FAFAF9]">
                  {t(`foundations.${f.key}.title`)}
                </h2>
                <p className="text-body-sm text-[#A8A29E] leading-relaxed">
                  {t(`foundations.${f.key}.description`)}
                </p>
                {f.external ? (
                  <a
                    href={f.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group mt-1 inline-flex items-center gap-1.5 font-mono text-micro uppercase text-[#57534E] hover:text-[#FAFAF9] transition-colors duration-200"
                  >
                    {t(`foundations.${f.key}.link`)}
                    <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
                      →
                    </span>
                  </a>
                ) : (
                  <Link
                    href={f.href}
                    className="group mt-1 inline-flex items-center gap-1.5 font-mono text-micro uppercase text-[#57534E] hover:text-[#FAFAF9] transition-colors duration-200"
                  >
                    {t(`foundations.${f.key}.link`)}
                    <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
                      →
                    </span>
                  </Link>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* La credencial cuelga al costado del texto, anclada arriba del todo. */}
        <div className="md:order-2 md:-mt-10">
          <BadgeSection variant="page" />
        </div>
      </div>
    </section>
  )
}
