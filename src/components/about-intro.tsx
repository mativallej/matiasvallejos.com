"use client"

import Image from "next/image"
import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

/**
 * La cabecera de /about: la misma forma que el hero de la home —saludo, titular,
 * las dos líneas de qué hago, los CTA y las redes— pero con la **versión larga**
 * de la identidad como titular. En la home esa versión vive detrás de un toggle;
 * acá es el encabezado, porque ésta es la página que describe a la persona.
 *
 * Al costado cuelga la credencial, y debajo van las mismas cards del hero.
 */
/** Los tres fundamentos y a dónde manda cada uno. Mismo destino que usaba el
 *  word-pile: construir → proyectos, Tegu → tegu.ar, escribir → el blog. */
const FOUNDATIONS = [
  { key: "builder", href: "/projects", external: false },
  { key: "founder", href: "https://tegu.ar", external: true },
  { key: "writer", href: "/blog", external: false },
] as const

export function AboutIntro() {
  const [longOpen, setLongOpen] = useState(false)
  const t = useTranslations("About")
  const tHero = useTranslations("Hero")
  // El titular es Meta.identity: la misma cadena que sirve Person.description en el
  // JSON-LD. Una sola fuente para el posicionamiento.
  const tMeta = useTranslations("Meta")

  return (
    <section className="px-4 lg:px-8 pt-6 pb-4 md:pt-10 md:pb-8 max-w-[1080px] mx-auto w-full">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 font-mono text-caption text-[#A8A29E] border border-[#3D3935]/60 rounded-full px-3 py-1 hover:text-white hover:border-[#57534E] transition-colors duration-200 mb-10 md:mb-14"
      >
        <span className="text-[#A8A29E]">←</span>
        <span>{t("backHome")}</span>
      </Link>

      <div className="flex flex-col gap-7 md:gap-9 max-w-[720px]">
          {/* Saludo: igual que en la home — avatar y nombre a la izquierda, estado
              a la derecha. */}
          <div className="flex items-center justify-between gap-4 max-w-[640px]">
            <div className="flex items-center gap-3">
              <span className="relative h-11 w-11 md:h-12 md:w-12 rounded-full overflow-hidden border border-[#3D3935]/60 shrink-0">
                <Image
                  src="/images/me.webp"
                  alt="Matias Vallejos"
                  fill
                  priority
                  sizes="48px"
                  className="object-cover object-center scale-125"
                />
              </span>
              <p className="font-mono text-[13px] md:text-[14px] text-[#A8A29E]">
                {tHero("greeting")}{" "}
                <span className="text-[#FAFAF9] font-semibold">Mati</span>
              </p>
            </div>

            <span className="inline-flex items-center gap-2 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.08em] text-[#99938D]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A3B86C]" aria-hidden="true" />
              {tHero("status")}
            </span>
          </div>

          {/* Igual que el hero: la frase corta es el titular y la larga vive detrás
              del toggle. La versión larga igual viaja en Person.description del
              JSON-LD, así que una máquina la lee sin tener que hacer clic. */}
          <div className="flex flex-col gap-4">
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" as const }}
              className="font-serif text-[28px] sm:text-[36px] md:text-[44px] font-normal leading-[1.14] tracking-[-0.03em] text-balance"
            >
              <span className="text-[#FAFAF9]">{tHero("identityShort")}</span>{" "}
              <span className="text-[#8A857F]">{tHero("identityShortTail")}</span>
            </motion.h1>

            <div>
              <button
                type="button"
                onClick={() => setLongOpen((v) => !v)}
                aria-expanded={longOpen}
                aria-controls="about-identity-long"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E] hover:text-[#FAFAF9] transition-colors cursor-pointer"
              >
                {longOpen ? tHero("ctaLongExpanded") : tHero("ctaLong")}
                <motion.span
                  animate={{ rotate: longOpen ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="inline-block"
                  aria-hidden="true"
                >
                  ↓
                </motion.span>
              </button>

              <AnimatePresence initial={false}>
                {longOpen && (
                  <motion.div
                    id="about-identity-long"
                    key="about-identity-long"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                    className="overflow-hidden"
                  >
                    <p className="pt-4 text-[15px] md:text-[17px] leading-[1.6] text-[#A8A29E] border-l border-[#3D3935] pl-4">
                      {tMeta("identity")}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <p className="text-[15px] md:text-[17px] leading-[1.6] text-[#A8A29E]">
              {tHero.rich("tagline", {
                tegu: (chunks) => (
                  <a
                    href="https://tegu.ar"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#FAFAF9] underline underline-offset-4 decoration-1 decoration-[#8A857F] hover:text-[#FB923C] hover:decoration-[#FB923C] transition-colors"
                  >
                    {chunks}
                  </a>
                ),
                // `Hero.tagline` suma <docta> ademas de <tegu>. Sin este handler
                // next-intl tira FORMATTING_ERROR y el parrafo entero no renderiza.
                docta: (chunks) => (
                  <a
                    href="https://www.doctavalley.com.ar"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#FAFAF9] underline underline-offset-4 decoration-1 decoration-[#8A857F] hover:text-[#FB923C] hover:decoration-[#FB923C] transition-colors"
                  >
                    {chunks}
                  </a>
                ),
              })}
            </p>
            <p className="text-[15px] md:text-[17px] leading-[1.6] text-[#A8A29E]">
              {tHero.rich("taglineWriting", {
                blog: (chunks) => (
                  <Link
                    href="/blog"
                    className="text-[#FAFAF9] underline underline-offset-4 decoration-1 decoration-[#8A857F] hover:text-[#FB923C] hover:decoration-[#FB923C] transition-colors"
                  >
                    {chunks}
                  </Link>
                ),
              })}
            </p>
            {/* La tesis de las dos marcas y para quien es esto: las dos preguntas
                que la pagina contestaba recien abajo, en el bloque de contacto. */}
            <p className="text-[15px] md:text-[17px] leading-[1.6] text-[#A8A29E]">
              {t("brands")}
            </p>
            <p className="text-[15px] md:text-[17px] leading-[1.6] text-[#FAFAF9]">
              {t("forWho")}
            </p>
          </div>

          {/* Los tres fundamentos. La copy existía desde el word-pile de la
              credencial, que sólo usaba los títulos: las descripciones nunca
              habían llegado a la página. */}
          <div className="grid gap-6 sm:grid-cols-3 sm:gap-7 pt-2">
            {FOUNDATIONS.map(({ key, href, external }) => (
              <div key={key} className="flex flex-col gap-2">
                <span className="font-mono text-caption uppercase tracking-[0.08em] text-[#FB923C]">
                  {t(`foundations.${key}.title`)}
                </span>
                <p className="text-[14px] md:text-[15px] leading-[1.6] text-[#A8A29E]">
                  {t(`foundations.${key}.description`)}
                </p>
                {external ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 font-mono text-caption uppercase tracking-[0.04em] text-[#A8A29E] hover:text-[#FAFAF9] transition-colors"
                  >
                    {t(`foundations.${key}.link`)}
                    <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
                      →
                    </span>
                  </a>
                ) : (
                  <Link
                    href={href}
                    className="group inline-flex items-center gap-1.5 font-mono text-caption uppercase tracking-[0.04em] text-[#A8A29E] hover:text-[#FAFAF9] transition-colors"
                  >
                    {t(`foundations.${key}.link`)}
                    <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
                      →
                    </span>
                  </Link>
                )}
              </div>
            ))}
          </div>

      </div>
    </section>
  )
}
