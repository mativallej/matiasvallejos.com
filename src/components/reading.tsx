import type { ReactNode } from "react"
import { format, parseISO } from "date-fns"
import { es as esLocale } from "date-fns/locale"
import { getLocale, getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { ArrowOut } from "@/components/arrow-out"

const META = "font-mono text-label lowercase text-[#57534E]"
const BACK = "-my-3 py-3 transition-colors duration-200 hover:text-[#12100E]"

/** Un link de después de la firma. */
export function FootLink({ href, download, children }: { href: string; download?: boolean; children: ReactNode }) {
  return (
    <a href={href} className={BACK} {...(download ? { download: true } : { target: "_blank", rel: "noopener noreferrer" })}>
      {children} {download ? <span aria-hidden="true">↓</span> : <ArrowOut />}
    </a>
  )
}

/**
 * Una página para leer: un artículo, una reflexión, una nota o un caso. Arriba va el mismo
 * renglón que en `/blog` —de dónde venís, el hilo y la fecha—, y al final la firma, que es
 * el link a quién escribe. Nada más lleva caja ni etiqueta.
 *
 * El texto entra como `html` (Markdown) o como `body`. `line` es un dato corto debajo de la
 * bajada; `children`, lo que va entre el título y el texto; `after`, lo que sigue al texto;
 * `aside`, el margen izquierdo; `foot`, los links de después de la firma.
 */
export async function Reading({
  back,
  date,
  meta,
  title,
  intro,
  line,
  html,
  body,
  children,
  after,
  aside,
  foot,
}: {
  back: { href: string; label: string }
  date?: string
  meta?: string
  title: string
  intro?: string
  line?: string
  html?: string
  body?: ReactNode
  children?: ReactNode
  after?: ReactNode
  aside?: ReactNode
  foot?: ReactNode
}) {
  const locale = await getLocale()
  const t = await getTranslations("Reflexiones")
  const day = date && format(parseISO(date), "d MMM yyyy", locale === "es" ? { locale: esLocale } : undefined)
  const backLink = (
    <Link href={back.href} className={BACK}>
      <span aria-hidden="true">← </span>
      {back.label}
    </Link>
  )
  const text = "prose mt-8 max-w-none text-body"

  return (
    <article className="relative mx-auto max-w-[664px] px-6 md:px-3 pb-40 pt-8 md:pt-[14vh]">
      {aside}
      <header>
        <p className={`flex items-center gap-3 ${META}`}>
          {backLink}
          <i aria-hidden="true" className="h-px min-w-4 flex-1 bg-[#12100E]/10" />
          {day ? (
            <time dateTime={date} className="tabular-nums">
              {day}
            </time>
          ) : null}
          {meta ? <span className="tabular-nums">{meta}</span> : null}
        </p>
        <h1 className="mt-10 text-balance font-serif text-title font-normal tracking-[-0.025em]">
          {title}
        </h1>
        {intro ? <p className="mt-4 text-body text-[#6B6560]">{intro}</p> : null}
        {line ? <p className={`mt-4 leading-[1.7] ${META}`}>{line}</p> : null}
      </header>

      {children}

      {body ? <div className={text}>{body}</div> : null}
      {html ? <div className={text} dangerouslySetInnerHTML={{ __html: html }} /> : null}

      {after}

      <footer className="mt-20">
        <Link
          href="/about"
          rel="author"
          className="inline-block origin-left -rotate-[4deg] text-sign font-semibold transition-colors duration-200 [font-family:var(--font-hand),cursive] hover:text-[#B84D1E]"
        >
          {t("signature")}
        </Link>
        <p className={`mt-12 flex flex-wrap gap-x-6 gap-y-3 ${META}`}>
          {backLink}
          {foot}
        </p>
      </footer>
    </article>
  )
}
