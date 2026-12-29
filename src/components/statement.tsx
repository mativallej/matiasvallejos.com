"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

/**
 * La frase, a sangre y a tamaño de titular, justo después del hero.
 *
 * Es el manifiesto corto que antes vivía apretado dentro del hero con un
 * toggle minúsculo. Acá ocupa su propia pantalla.
 *
 * Va en claro y no en naranja: el hero ya tiene el disco de #FB923C justo
 * arriba, y dos campos del mismo acento seguidos lo gastan. El peso lo hace
 * el tamaño, no el color.
 */
export function Statement() {
  const t = useTranslations("Hero")
  const tMeta = useTranslations("Meta")
  const tNav = useTranslations("Navbar")
  const [open, setOpen] = useState(false)

  return (
    <section
      data-surface="light"
      className="bg-[#FAFAF9] px-6 py-24 sm:px-9 md:px-[clamp(40px,5vw,72px)] md:py-36"
    >
      <div className="mx-auto max-w-[1080px]">
        <p className="max-w-[900px] text-balance font-serif text-[30px] font-normal leading-[1.1] tracking-[-0.03em] text-[#12100E] sm:text-[42px] md:text-[56px]">
          {t("identityShort")}{" "}
          <span className="text-[#6B6560]">{t("identityShortTail")}</span>
        </p>

        {/* La etiqueta del link sale del navbar: no hay copy nueva que mantener. */}
        <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-3 font-mono text-[11px] uppercase tracking-[0.12em] md:mt-12">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="identity-long"
            className="inline-flex cursor-pointer items-center gap-2 border-b border-[#12100E]/25 pb-1 text-[#12100E] transition-colors duration-200 hover:border-[#12100E]"
          >
            {open ? t("ctaLongExpanded") : t("ctaLong")}
            <span aria-hidden="true">{open ? "↑" : "↓"}</span>
          </button>

          <Link
            href="/about"
            className="inline-flex items-center gap-2 pb-1 text-[#57534E] transition-colors duration-200 hover:text-[#12100E]"
          >
            {tNav("about")}
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {open ? (
          <p
            id="identity-long"
            className="mt-8 max-w-[620px] text-[17px] leading-[1.75] text-[#44403C]"
          >
            {tMeta("identity")}
          </p>
        ) : null}
      </div>
    </section>
  )
}
