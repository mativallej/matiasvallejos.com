"use client"

import { useRef } from "react"
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

// El artículo que respalda el número: la historia de cómo se llegó ahí.
const STORY_SLUG = "quien-me-manda-a-hacer-un-marketplace"

const EMAIL = "mailto:mativallej@outlook.com"

/**
 * Una palabra del enunciado grande. Arranca apagada y se enciende a blanco
 * según la posición del scroll, para que el párrafo se vaya revelando.
 */
function Word({
  children,
  range,
  progress,
}: {
  children: string
  range: [number, number]
  progress: MotionValue<number>
}) {
  const opacity = useTransform(progress, range, [0.16, 1])
  return (
    <motion.span style={{ opacity }} className="inline-block">
      {children}
    </motion.span>
  )
}

export function Contact() {
  const t = useTranslations("Contact")
  const statementRef = useRef<HTMLParagraphElement>(null)

  // El rango arranca cuando el párrafo entra por abajo y termina cuando llegó
  // a la mitad de la pantalla: para entonces ya está todo en blanco.
  const { scrollYProgress } = useScroll({
    target: statementRef,
    offset: ["start 0.9", "end 0.55"],
  })

  const words = t("statement").split(" ")
  const bubbles = [t("bubble1"), t("bubble2")]

  return (
    <section
      id="contact"
      className="px-4 lg:px-8 pt-16 pb-32 md:pt-24 md:pb-40 max-w-[1080px] mx-auto"
    >
      {/* Chat: etiqueta a la izquierda, globos a la derecha */}
      <div className="md:grid md:grid-cols-[180px_1fr] md:gap-8">
        <span className="block font-mono text-[11px] uppercase tracking-[0.08em] text-[#57534E] mb-6 md:mb-0 md:pt-3">
          {t("label")}
        </span>

        <div className="flex flex-col items-start gap-2 max-w-[560px]">
          {bubbles.map((text, i) => {
            const isLast = i === bubbles.length - 1
            return (
              <motion.div
                key={text}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.45, ease: "easeOut", delay: i * 0.14 }}
                className="relative"
              >
                <div
                  className={`bg-[#1C1917] px-5 py-3.5 rounded-[20px] ${
                    isLast ? "rounded-bl-[6px]" : ""
                  }`}
                >
                  <span className="text-[15px] md:text-[17px] leading-[1.45] text-[#E7E5E4]">
                    {text}
                  </span>
                </div>

                {/* Cola del último globo */}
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
        </div>
      </div>

      {/* La propuesta de valor, en grande, revelándose con el scroll */}
      <p
        ref={statementRef}
        className="font-sans font-bold text-[30px] sm:text-[42px] md:text-[56px] leading-[1.12] tracking-[-0.03em] text-[#FAFAF9] mt-14 md:mt-20 max-w-[900px] flex flex-wrap gap-x-[0.26em] gap-y-1"
      >
        {words.map((word, i) => (
          <Word
            key={`${word}-${i}`}
            progress={scrollYProgress}
            range={[i / words.length, (i + 1) / words.length]}
          >
            {word}
          </Word>
        ))}
      </p>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-10 md:mt-14">
        <a
          href={EMAIL}
          className="group inline-flex items-center gap-2 font-mono text-[13px] font-semibold uppercase tracking-[0.04em] bg-[#FB923C] text-[#080706] px-5 py-3 rounded-md hover:bg-[#E8742A] transition-colors duration-200"
        >
          {t("cta")}
          <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
            →
          </span>
        </a>

        <Link
          href={`/${STORY_SLUG}`}
          className="group inline-flex items-center gap-2 font-mono text-[13px] uppercase tracking-[0.04em] text-[#A8A29E] hover:text-[#FAFAF9] transition-colors"
        >
          {t("story")}
          <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
            →
          </span>
        </Link>
      </div>
    </section>
  )
}
