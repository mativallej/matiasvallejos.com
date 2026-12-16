"use client"

import { useRef, useState } from "react"
import { motion, AnimatePresence, useScroll, useTransform, type MotionValue } from "framer-motion"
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
  // 0.35 es el piso de opacidad que deja el texto en 3:1 sobre #080706, que es
  // lo que pide WCAG AA para texto grande. Abajo de eso el enunciado en reposo
  // es ilegible, y es la frase que mas pesa de la pagina.
  const opacity = useTransform(progress, range, [0.35, 1])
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
      className="px-4 lg:px-8 pt-16 pb-32 md:pt-24 md:pb-40 max-w-[1080px] mx-auto"
    >
      <span className="block font-mono text-[11px] uppercase tracking-[0.08em] text-[#8A857F] mb-8 md:mb-10">
        {t("label")}
      </span>

      {/* Primero la propuesta de valor, en grande */}
      <p
        ref={statementRef}
        className="font-sans font-bold text-[30px] sm:text-[42px] md:text-[56px] leading-[1.12] tracking-[-0.03em] text-[#FAFAF9] max-w-[900px] flex flex-wrap gap-x-[0.26em] gap-y-1"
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

      {/* Y después el chat, que sí funciona */}
      <div className="mt-14 md:mt-20 max-w-[620px] flex flex-col gap-2">
        {[t("bubble1"), t("bubble2")].map((text, i) => (
          <motion.div
            key={text}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.45, ease: "easeOut" as const, delay: i * 0.14 }}
            className="relative self-start max-w-[92%]"
          >
            <div className={`bg-[#1C1917] px-5 py-3.5 rounded-[20px] ${i === 1 ? "rounded-bl-[6px]" : ""}`}>
              <span className="text-[15px] md:text-[17px] leading-[1.45] text-[#E7E5E4]">{text}</span>
            </div>
            {i === 1 && (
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
        ))}

        {/* La respuesta del visitante, una vez que mandó */}
        <AnimatePresence>
          {sent && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" as const }}
              className="relative self-end max-w-[92%] mt-2"
            >
              <div className="bg-[#FB923C] px-5 py-3.5 rounded-[20px] rounded-br-[6px]">
                <span className="text-[15px] md:text-[17px] leading-[1.45] text-[#080706] whitespace-pre-wrap">
                  {sent}
                </span>
              </div>
              <svg
                width="14"
                height="12"
                viewBox="0 0 14 12"
                className="absolute -bottom-[1px] right-0 translate-x-[7px] scale-x-[-1] text-[#FB923C]"
                aria-hidden="true"
              >
                <path d="M14 0v12C8 12 3 8 0 12V0z" fill="currentColor" />
              </svg>
            </motion.div>
          )}
        </AnimatePresence>

        {/* El composer */}
        <div className="mt-6 flex items-end gap-2 rounded-[20px] border border-[#3D3935] bg-[#0C0A09] p-2 pl-5 focus-within:border-[#57534E] transition-colors">
          <label htmlFor="contact-message" className="sr-only">
            {t("placeholder")}
          </label>
          <textarea
            id="contact-message"
            rows={1}
            value={draft}
            ref={textareaRef}
            onChange={(e) => {
              setDraft(e.target.value)
              grow(e.currentTarget)
            }}
            onKeyDown={(e) => {
              // Enter manda, Shift+Enter hace salto de línea.
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                send()
              }
            }}
            placeholder={t("placeholder")}
            className="flex-1 bg-transparent resize-none py-2.5 text-[15px] md:text-[17px] leading-[1.45] text-[#E7E5E4] placeholder:text-[#8A857F] outline-none max-h-40 overflow-y-auto"
          />
          <button
            type="button"
            onClick={send}
            disabled={!draft.trim()}
            className="group shrink-0 inline-flex items-center gap-2 font-mono text-[12px] font-semibold uppercase tracking-[0.04em] bg-[#FB923C] text-[#080706] px-4 py-2.5 rounded-[14px] hover:bg-[#E8742A] disabled:bg-[#1C1917] disabled:text-[#8A857F] disabled:cursor-not-allowed transition-colors duration-200"
          >
            {t("send")}
            <span
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-disabled:translate-x-0"
              aria-hidden="true"
            >
              →
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 mt-3 px-1">
          <p className="font-mono text-[11px] text-[#8A857F] leading-relaxed">
            {sent ? t("sentNote") : t("hint")}
          </p>
          <Link
            href={`/${STORY_SLUG}`}
            className="group inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.04em] text-[#A8A29E] hover:text-[#FAFAF9] transition-colors shrink-0"
          >
            {t("story")}
            <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  )
}
