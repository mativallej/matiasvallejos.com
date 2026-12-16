"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import type { BadgeCopy } from "./badge-texture"

// three + rapier pesan. No se bajan hasta que la seccion esta por entrar en pantalla.
const Lanyard = dynamic(() => import("./lanyard"), { ssr: false })

export function BadgeSection({ variant = "home" }: { variant?: "home" | "page" }) {
  const t = useTranslations("Badge")
  const tAbout = useTranslations("About")
  const tMeta = useTranslations("Meta")
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // Sin IntersectionObserver (o con motion reducido) no se monta: la pagina
    // funciona igual, solo que sin el juguete.
    if (typeof IntersectionObserver === "undefined") return
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          io.disconnect()
        }
      },
      { rootMargin: "200px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const copy: BadgeCopy = useMemo(
    () => ({
      name: t("name"),
      jobTitle: tMeta("jobTitle"),
      place: t("place"),
      nationality: t("nationality"),
      site: t("site"),
      // La tira de abajo: del ano en que empezo a jugar al futbol hasta hoy.
      from: 2008,
      to: new Date().getFullYear(),
      pillars: [
        tAbout("foundations.builder.title"),
        tAbout("foundations.founder.title"),
        tAbout("foundations.writer.title"),
      ],
      photo: "/images/me.webp",
    }),
    [t, tAbout, tMeta],
  )

  const height =
    variant === "home" ? "h-[520px] md:h-[660px]" : "h-[520px] md:h-[680px]"

  return (
    <div ref={ref} className="relative w-full select-none">
      <div className={`relative w-full ${height}`}>
        {visible && <Lanyard copy={copy} />}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <span className="font-mono text-micro uppercase text-[#57534E]">
          {t("hint")}
        </span>
        <a
          href="https://vercel.com/blog/building-an-interactive-3d-event-badge-with-react-three-fiber"
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-micro uppercase text-[#3D3935] hover:text-[#A8A29E] transition-colors"
        >
          {t("credit")}
        </a>
        {variant === "home" && (
          <Link
            href="/about"
            className="group inline-flex items-center gap-1.5 font-mono text-micro uppercase text-[#A8A29E] hover:text-[#FAFAF9] transition-colors"
          >
            {t("cta")}
            <span
              className="transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            >
              →
            </span>
          </Link>
        )}
      </div>
    </div>
  )
}
