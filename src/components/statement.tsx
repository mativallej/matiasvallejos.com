"use client"

import { useState, type CSSProperties, type MouseEvent } from "react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

/**
 * Quién soy, después de Tegu y Docta Valley, como un libro abierto en un Kindle.
 *
 * La frase corta es la primera página y la versión larga la segunda. Las dos están
 * siempre en el HTML. Se pasa con las flechas del aparato o tocando la pantalla, como en
 * el de verdad: a la derecha avanza, a la izquierda vuelve.
 *
 * Es la única hoja con aspecto de Kindle: el resto del libro sólo le toma la forma.
 */
export function Statement() {
  const t = useTranslations("Hero")
  const tMeta = useTranslations("Meta")
  const tNav = useTranslations("Navbar")
  const tReader = useTranslations("Reader")
  const [page, setPage] = useState(0)
  // La primera página no parpadea al cargar: sólo cuando alguien pasó alguna.
  const [turned, setTurned] = useState(false)

  const total = 2
  const turn = (to: number) => {
    if (to < 0 || to >= total || to === page) return
    setTurned(true)
    setPage(to)
  }
  const onTap = (e: MouseEvent<HTMLElement>) => {
    if ((e.target as Element).closest("a, button")) return
    const box = e.currentTarget.getBoundingClientRect()
    turn(e.clientX - box.left > box.width / 3 ? page + 1 : page - 1)
  }
  const chapter = <Link href="/about">{tNav("about")}</Link>

  return (
    <section data-surface="light" className="relative flex h-full items-center justify-center [container-type:size]">
      <div className="bk-kindle" data-piece="all" data-turned={turned || undefined}>
        <div>
          <header>
            <a href="#notes">
              <span aria-hidden="true">←</span>&ensp;{tReader("library")}
            </a>
          </header>
          <strong>Matias Vallejos</strong>

          <article hidden={page !== 0} onClick={onTap}>
            {chapter}
            <p>
              {t("identityShort")} {t("identityShortTail")}
            </p>
            <button type="button" onClick={() => turn(1)}>
              {t("ctaLong")}
            </button>
          </article>
          <article hidden={page !== 1} onClick={onTap}>
            {chapter}
            <p data-long>{tMeta("identity")}</p>
          </article>

          <footer>
            <button type="button" aria-label={tReader("prev")} disabled={page === 0} onClick={() => turn(page - 1)}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M3 3h2v14H3zM17 3v14L6 10z" />
              </svg>
            </button>
            <p aria-live="polite">{tReader("page", { page: page + 1, total })}</p>
            <button type="button" aria-label={tReader("next")} disabled={page === total - 1} onClick={() => turn(page + 1)}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M15 3h2v14h-2zM3 3v14l11-7z" />
              </svg>
            </button>
            <i aria-hidden="true" style={{ "--at": page / (total - 1) } as CSSProperties} />
          </footer>
        </div>
      </div>
    </section>
  )
}
