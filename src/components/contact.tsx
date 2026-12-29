"use client"

import { useRef, useState } from "react"
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

// El artículo que respalda el número: la historia de cómo se llegó ahí.
const STORY_SLUG = "quien-me-manda-a-hacer-un-marketplace"

const EMAIL = "mativallej@outlook.com"



/** Una palabra del enunciado grande, que se enciende según el scroll. */
function Word({
  children,
  range,
  progress,
}: {
  children: string
  range: [number, number]
  progress: MotionValue<number>
}) {
  // La sección pasó a claro: el piso de 0.35 estaba calculado contra #080706.
  // Sobre #FAFAF9 con tinta #12100E, 0.45 deja la palabra en reposo por encima
  // de 3:1, que es lo que pide WCAG AA para texto grande.
  const opacity = useTransform(progress, range, [0.45, 1])
  return (
    <motion.span style={{ opacity }} className="inline-block">
      {children}
    </motion.span>
  )
}

export function Contact() {
  const t = useTranslations("Contact")
  const statementRef = useRef<HTMLParagraphElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [draft, setDraft] = useState("")
  const [sent, setSent] = useState<string | null>(null)

  const { scrollYProgress } = useScroll({
    target: statementRef,
    offset: ["start 0.9", "end 0.55"],
  })

  const words = t("statement").split(" ")
  const pillars = t.raw("pillars") as string[]

  // El chat no es una ilustración: lo que se escribe acá viaja al cliente de
  // mail del visitante ya redactado, así que mandar es apretar enviar una vez.
  // Tailwind 3.4 no trae field-sizing, asi que el textarea crece a mano.
  const grow = (el: HTMLTextAreaElement) => {
    el.style.height = "auto"
    el.style.height = `${el.scrollHeight}px`
  }

  const send = () => {
    const message = draft.trim()
    if (!message) return

    const href = `mailto:${EMAIL}?subject=${encodeURIComponent(
      t("mailSubject"),
    )}&body=${encodeURIComponent(message)}`

    setSent(message)
    setDraft("")
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
    }
    window.location.href = href
  }

  return (
    <section
      id="contact"
      data-surface="light"
      className="bg-[#FAFAF9] px-4 pb-24 pt-16 md:pb-32 md:pt-24 lg:px-8"
    >
      <div className="mx-auto max-w-[1080px]">
        {/* Las tres disciplinas, solas, encima de la frase. El embudo dibujado
            no agregaba nada que las palabras no dijeran ya. */}
        <ul className="mb-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#6B6560] md:mb-14">
          {pillars.map((pillar) => (
            <li key={pillar}>{pillar}</li>
          ))}
        </ul>

        {/* Sin etiqueta de sección: la frase es el título. */}
        <p
          ref={statementRef}
          className="mx-auto max-w-[900px] text-balance text-center font-serif text-[28px] font-normal leading-[1.14] tracking-[-0.03em] text-[#12100E] sm:text-[38px] md:text-[48px]"
        >
          {words.map((word, i) => (
            <Word
              key={`${word}-${i}`}
              range={[i / words.length, (i + 1) / words.length]}
              progress={scrollYProgress}
            >
              {word}
            </Word>
          )).flatMap((el, i) => (i === 0 ? [el] : [" ", el]))}
        </p>

        <div className="relative mt-10 md:mt-20">
          <div className="mx-auto w-full max-w-[560px] md:py-14">
            <div className="flex flex-col gap-2">
              {[t("bubble1"), t("bubble2")].map((text, i) => (
                <p
                  key={text}
                  className={`max-w-[88%] bg-[#EFEDEA] px-4 py-3 text-[15px] leading-snug text-[#12100E] ${
                    i === 1 ? "self-end text-right" : ""
                  }`}
                >
                  {text}
                </p>
              ))}
            </div>

            <div className="mt-3 flex items-end gap-3 border-t border-[#12100E]/15 pt-3">
              <textarea
                ref={textareaRef}
                rows={1}
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value)
                  grow(e.target)
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    send()
                  }
                }}
                placeholder={t("placeholder")}
                className="max-h-40 flex-1 resize-none bg-transparent text-[15px] leading-snug text-[#12100E] outline-none placeholder:text-[#A8A29E]"
              />
              <button
                type="button"
                onClick={send}
                disabled={!draft.trim()}
                className="shrink-0 cursor-pointer font-mono text-[11px] uppercase tracking-[0.12em] text-[#12100E] transition-opacity duration-200 hover:opacity-60 disabled:cursor-default disabled:opacity-30"
              >
                {t("send")}
              </button>
            </div>

            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.1em] text-[#6B6560]">
              {sent ? t("sentNote") : t("hint")}
            </p>

            <Link
              href={`/${STORY_SLUG}`}
              className="mt-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#57534E] transition-colors duration-200 hover:text-[#12100E]"
            >
              {t("story")}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
