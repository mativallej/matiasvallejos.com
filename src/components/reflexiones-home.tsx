"use client"

import { motion } from "framer-motion"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

type Bubble = { slug: string; title: string }

interface ReflexionesHomeProps {
  reflexiones: Bubble[]
}

export function ReflexionesHome({ reflexiones }: ReflexionesHomeProps) {
  const t = useTranslations("Reflexiones")

  // Sin reflexiones publicadas no hay chat que mostrar: la sección no se renderiza
  // en vez de dejar un bloque vacío en la home.
  if (reflexiones.length === 0) return null

  const mantra = t("mantra")

  return (
    <section id="reflexiones" className="px-4 lg:px-8 py-16 md:py-24 max-w-[1080px] mx-auto">
      <div className="md:grid md:grid-cols-[180px_1fr] md:gap-8">
        <span className="block font-mono text-[11px] uppercase tracking-[0.08em] text-[#57534E] mb-6 md:mb-0 md:pt-3">
          {t("label")}
        </span>

        <div className="flex flex-col items-start gap-2 max-w-[560px]">
          {reflexiones.map((reflexion, i) => {
            const isLast = i === reflexiones.length - 1
            return (
              <motion.div
                key={reflexion.slug}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.45, ease: "easeOut", delay: i * 0.12 }}
                className="relative w-full"
              >
                <Link
                  href={`/reflexiones/${reflexion.slug}`}
                  className={`group block bg-[#1C1917] hover:bg-[#262220] transition-colors duration-200 px-5 py-3.5 rounded-[20px] ${
                    isLast ? "rounded-bl-[6px]" : ""
                  }`}
                >
                  <span className="font-sans text-[15px] md:text-[17px] leading-[1.45] text-[#E7E5E4]">
                    {reflexion.title}
                  </span>
                </Link>

                {/* La cola del último globo, como en un hilo de chat. */}
                {isLast && (
                  <svg
                    width="14"
                    height="12"
                    viewBox="0 0 14 12"
                    className="absolute -bottom-[1px] left-0 -translate-x-[7px] text-[#1C1917]"
                    aria-hidden="true"
                  >
                    <path d="M14 0v12C8 12 3 8 0 12V0z" fill="currentColor" />
                  </svg>
                )}
              </motion.div>
            )
          })}

          <Link
            href="/reflexiones"
            className="group inline-flex items-center gap-2 mt-6 font-mono text-[12px] uppercase tracking-[0.08em] text-[#A8A29E] border border-[#3D3935]/60 rounded-full px-4 py-2 hover:text-[#FAFAF9] hover:border-[#57534E] transition-colors duration-200"
          >
            {t("more")}
            <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </div>

      {/* El mantra cierra la sección. Si todavía no está escrito, no se renderiza. */}
      {mantra && (
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="font-serif text-[22px] sm:text-[28px] md:text-[34px] leading-[1.3] tracking-[-0.02em] text-[#57534E] text-balance mt-16 md:mt-24 max-w-[760px]"
        >
          {mantra}
        </motion.p>
      )}
    </section>
  )
}
