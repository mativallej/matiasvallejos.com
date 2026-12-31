"use client"

import type { CSSProperties } from "react"
import { useTranslations } from "next-intl"
import { Link, usePathname } from "@/i18n/navigation"
import { SHEETS, type SheetId } from "@/components/book/sheets"
import { LocaleSwitcher } from "@/components/locale-switcher"
import "@/components/book/map.css"

/** De qué hoja es cada página, por el primer tramo de la URL, si no es la de una
 *  hoja. Los artículos del blog
 *  cuelgan de la raíz (`/mi-articulo`), así que lo que no está acá es del blog. */
const SHEET_BY_PATH: Record<string, SheetId> = {
  about: "who",
  products: "products",
  "case-study": "products",
  plan: "plan",
  reading: "notes",
  notes: "notes",
}

/**
 * La barra de las páginas de adentro: el mismo mapa de la home, corrido para que la
 * página en la que estás quede en el medio.
 *
 * Una hojita lleva a la página; una raya, a su hoja en la home. `nowhere` es para la
 * que no pertenece a ninguna (el 404): el mapa queda centrado y sin marcar.
 */
export function Navbar({ nowhere = false }: { nowhere?: boolean }) {
  const t = useTranslations("Navbar")
  const tBook = useTranslations("Book")
  const tSheet = useTranslations()
  const pathname = usePathname()
  const here = nowhere ? null : (SHEETS.find((s) => "href" in s && s.href === pathname)?.id ?? SHEET_BY_PATH[pathname.split("/")[1]] ?? "writing")
  const i = SHEETS.findIndex((s) => s.id === here)
  const at = i === -1 ? (SHEETS.length - 1) / 2 : i

  return (
    <header className="bk-top bk-in" style={{ "--at": at, "--of": SHEETS.length - 1 } as CSSProperties}>
      {/* Monograma en STIX, no el memoji: el favicon y el manifest siguen con la foto. */}
      <Link href="/" className="bk-home">
        MV
        <span className="sr-only"> — Matias Vallejos, {t("home")}</span>
      </Link>
      <div className="bk-lang">
        <LocaleSwitcher />
      </div>
      <nav className="bk-map" aria-label={tBook("contents")}>
        {SHEETS.map((s, n) => {
          const name = "nav" in s ? t(s.nav) : tSheet(s.title)
          // Adentro de una sección (un caso, una nota) la marca sigue siendo un link:
          // es la vuelta al listado.
          const current = s.id !== here ? undefined : "href" in s && pathname === s.href ? "page" : "true"
          return (
            <Link
              key={s.id}
              href={"href" in s ? s.href : s.id === "cover" ? "/" : `/#${s.id}`}
              style={{ "--i": n } as CSSProperties}
              aria-label={name}
              aria-current={current}
              data-page={"href" in s ? "" : undefined}
            >
              <i />
              <span aria-hidden="true">{name}</span>
            </Link>
          )
        })}
      </nav>
    </header>
  )
}
