"use client"

import { useTranslations } from "next-intl"
import { LocaleSwitcher } from "@/components/locale-switcher"

/** El mismo que ya usa la sección de contacto. */
const EMAIL = "mativallej@outlook.com"

/** Sin íconos: en una columna de texto el logo de cada red es ruido. */
const socialLinks = [
  { label: "X", href: "https://x.com/mativallej_" },
  { label: "GitHub", href: "https://github.com/mativallej" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/mativallej/" },
  { label: "Instagram", href: "https://instagram.com/mativallej_" },
]

/**
 * Una sola columna de texto chico, alineada a la izquierda, sobre claro.
 *
 * Sin animación de entrada: el fade vivía en el mismo elemento que lleva el
 * fondo claro, así que mientras estaba en `opacity: 0` se veía el #080706 del
 * `<main>` por detrás — una banda negra al scrollear.
 *
 * Antes era una fila con los sociales en pastillas con borde —y un `animate`
 * que las hacía latir en loop— frente a una línea de créditos. Acá cada bloque
 * es una lista y nada tiene caja.
 */
export function Footer() {
  const t = useTranslations("Footer")

  return (
    <footer data-surface="light" className="bg-[#FAFAF9] pb-16 pt-24 md:pt-32">
      <div className="mx-auto flex max-w-[1080px] flex-col gap-7 px-4 font-mono text-[12px] leading-relaxed lg:px-8">
        <a
          href={`mailto:${EMAIL}`}
          className="inline-flex min-h-[28px] w-fit items-center text-[#12100E] transition-opacity duration-200 hover:opacity-60"
        >
          {EMAIL}
        </a>

        <ul className="flex flex-col">
          {socialLinks.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t("followOn", { label: link.label })}
                className="inline-flex min-h-[28px] min-w-[28px] items-center text-[#12100E] transition-opacity duration-200 hover:opacity-60"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-1 text-[#57534E]">
          <span>
            © {t("credit")}, {new Date().getFullYear()}
          </span>
          <span className="flex items-center gap-2">
            <a
              href="https://github.com/mativallej/matiasvallejos.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[28px] items-center transition-colors duration-200 hover:text-[#12100E]"
            >
              {t("source")}
            </a>
            <span aria-hidden="true" className="text-[#A8A29E]">
              ·
            </span>
            <a
              href="https://cafecito.app/mativallej"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[28px] items-center transition-colors duration-200 hover:text-[#12100E]"
            >
              {t("cafecito")}
            </a>
          </span>
        </div>

        <LocaleSwitcher light />
      </div>
    </footer>
  )
}
