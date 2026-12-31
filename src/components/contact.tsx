"use client"

import { useRef, useState, type CSSProperties } from "react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { EMAIL } from "@/data/links"

// El artículo que respalda el número: la historia de cómo se llegó ahí.
const STORY_SLUG = "quien-me-manda-a-hacer-un-marketplace"

const lag = (n: number) => ({ "--lag": n }) as CSSProperties

/**
 * La hoja de contacto: un chat. Lo que ofrezco son dos mensajes míos y el que falta es el
 * tuyo.
 */
export function Contact() {
  const t = useTranslations("Contact")
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [draft, setDraft] = useState("")
  const [sent, setSent] = useState(false)

  // Tailwind 3.4 no trae field-sizing, asi que el textarea crece a mano.
  const grow = (el: HTMLTextAreaElement) => {
    el.style.height = "auto"
    el.style.height = `${el.scrollHeight}px`
  }

  // El mail se abre solo al tocar la flecha, nunca con Enter: saltar a otra aplicación
  // tiene que ser una decisión. Viaja ya redactado, así que allá queda apretar enviar.
  const mail = `mailto:${EMAIL}?subject=${encodeURIComponent(t("mailSubject"))}`

  return (
    <section id="contact" data-surface="light" className="bk-contact">
      <h2>{t("label")}</h2>
      <div className="bk-chat">
        <p className="bk-bubble bk-enter" style={lag(0.16)}>
          {t.rich("statement", {
            k: (chunks) => chunks,
            m: (chunks) => chunks,
          })}
        </p>
        <p className="bk-bubble bk-enter" style={lag(0.08)}>
          {t("proof")} <Link href={`/${STORY_SLUG}`}>{t("story")}</Link>
        </p>

        <div className="bk-reply bk-enter" data-frame data-clarity-mask="true" style={lag(0)}>
          <textarea
            id="contact-draft"
            ref={textareaRef}
            rows={1}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value)
              setSent(false)
              grow(e.target)
            }}
            aria-label={t("question")}
            aria-describedby="contact-hint"
            placeholder={t("placeholder")}
          />
          <a
            href={mail}
            aria-label={t("send")}
            onClick={(e) => {
              e.preventDefault()
              if (!draft.trim()) return textareaRef.current?.focus()
              // El mensaje se suma recien aca: en el `href` lo leeria quien graba la pagina.
              window.location.href = `${mail}&body=${encodeURIComponent(draft.trim())}`
              setSent(true)
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 19V5M6 11l6-6 6 6" />
            </svg>
          </a>
        </div>
        <small id="contact-hint" aria-live="polite">{sent ? t("sentNote") : t("hint")}</small>
      </div>
    </section>
  )
}
