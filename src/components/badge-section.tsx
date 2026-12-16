"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import dynamic from "next/dynamic"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { SocialLinks } from "./social-links"
import { WordPile } from "./word-pile"
import type { BadgeCopy } from "./badge-texture"

// three + rapier pesan. No se bajan hasta que la seccion esta por entrar en pantalla.
const Lanyard = dynamic(() => import("./lanyard"), { ssr: false })

const PHOTO = "/images/me.webp"
const FROM = 2008

/** La misma credencial, en HTML plano: sin WebGL y sin movimiento. */
function BadgeStatic({ copy }: { copy: BadgeCopy }) {
  const years = copy.to - copy.from + 1
  return (
    <div className="mx-auto w-[240px] rounded-2xl border border-[#3D3935] bg-[#0C0A09] p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between font-mono text-micro uppercase">
        <span className="text-[#8A857F]">{copy.site}</span>
        <span className="text-[#E8742A]">{copy.nationality}</span>
      </div>
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-[#3D3935]/60 bg-[#12100E]">
        <Image src={PHOTO} alt={copy.name} fill sizes="240px" className="object-cover" />
      </div>
      <div>
        <p className="font-serif text-[20px] leading-tight text-[#FAFAF9]">{copy.name}</p>
        <p className="font-mono text-micro text-[#A8A29E] mt-1">{copy.jobTitle}</p>
      </div>
      <div className="border-t border-[#3D3935]/60 pt-3">
        <p className="font-mono text-micro uppercase text-[#8A857F]">{copy.place}</p>
        <div className="mt-2 flex items-end gap-[3px]" aria-hidden="true">
          {Array.from({ length: years }).map((_, i) => (
            <span
              key={i}
              className={
                i === years - 1
                  ? "w-[2px] h-3 bg-[#E8742A]"
                  : "w-[2px] h-1.5 bg-[#44403C]"
              }
            />
          ))}
        </div>
        <div className="flex justify-between font-mono text-[10px] mt-1">
          <span className="text-[#8A857F]">{copy.from}</span>
          <span className="text-[#E8742A]">{copy.to}</span>
        </div>
      </div>
    </div>
  )
}

export function BadgeSection({ variant = "home" }: { variant?: "home" | "page" }) {
  const t = useTranslations("Badge")
  const tAbout = useTranslations("About")
  const tMeta = useTranslations("Meta")
  const ref = useRef<HTMLDivElement>(null)
  // "idle" hasta decidir; "3d" monta el canvas; "static" es el fallback en HTML.
  const [mode, setMode] = useState<"idle" | "3d" | "static">("idle")
  // El canvas solo renderiza cuando esta en pantalla: fuera de vista se congela
  // el loop y deja de ocupar GPU mientras se lee el resto de la pagina.
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    const hasWebGL = (() => {
      try {
        const c = document.createElement("canvas")
        return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"))
      } catch {
        return false
      }
    })()
    if (reduced || !hasWebGL || typeof IntersectionObserver === "undefined") {
      setMode("static")
      return
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setMode("3d")
        setInView(entry.isIntersecting)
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
      pillars: [
        tAbout("foundations.builder.title"),
        tAbout("foundations.founder.title"),
        tAbout("foundations.writer.title"),
      ],
      photo: PHOTO,
      // La tira de abajo: del año en que empezó a jugar al fútbol hasta hoy.
      from: FROM,
      to: new Date().getFullYear(),
    }),
    [t, tAbout, tMeta],
  )

  const height =
    variant === "home" ? "h-[480px] md:h-[620px]" : "h-[480px] md:h-[640px]"

  return (
    <div ref={ref} className="relative w-full select-none">
      {mode === "static" ? (
        <div className="py-8">
          <BadgeStatic copy={copy} />
        </div>
      ) : (
        <div className={`relative w-full ${height}`}>
          {/* La pared de ladrillos, apoyada en el piso a los dos lados de la
              credencial: sin esto la credencial cuelga sola en una franja vacia de
              620px.

              Va por encima del canvas para que se pueda hacer clic —cada ladrillo
              lleva a su fuente—, y el hueco entre ladrillo y ladrillo deja pasar el
              puntero, asi la credencial se sigue pudiendo arrastrar.

              Desde `md` nada mas: abajo de eso no hay costados que llenar, y la
              pared entera va debajo del canvas. */}
          {variant === "home" && (
            <>
              <WordPile
                half="left"
                className="absolute bottom-0 left-0 hidden w-[34%] md:flex"
              />
              <WordPile
                half="right"
                className="absolute bottom-0 right-0 hidden w-[34%] md:flex"
              />
            </>
          )}
          {mode === "3d" && <Lanyard copy={copy} active={inView} />}
        </div>
      )}

      {/* En el telefono el muro va abajo, acotado: a 343px de ancho la lista entera
          son diez filas de pildoras y se come la pantalla. */}
      {variant === "home" && (
        <WordPile limit={24} className="mb-5 px-2 md:hidden" />
      )}

      {/* La pista y el credito quedan pegados al canvas: hablan de el. */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        {mode !== "static" && (
          <span className="font-mono text-micro uppercase text-[#8A857F]">
            {t("hint")}
          </span>
        )}
        <a
          href="https://vercel.com/blog/building-an-interactive-3d-event-badge-with-react-three-fiber"
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-micro uppercase text-[#8A857F] hover:text-[#A8A29E] transition-colors"
        >
          {t("credit")}
        </a>
      </div>

      {/* Las dos salidas y las redes, con la misma forma que el par de /about: la
          historia es la principal y el contacto la otra.

          Solo en la home. En /about la credencial cuelga al lado de una cabecera que
          ya tiene sus dos CTA y sus redes, y "mi historia" ahi seria un link a la
          pagina en la que ya estas. */}
      {variant === "home" && (
        <div className="mt-6 flex flex-col items-center gap-5">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/about"
              className="group inline-flex items-center gap-2 rounded-full border border-[#FB923C]/40 bg-[#FB923C]/[0.07] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#FB923C] transition-colors duration-200 hover:border-[#FB923C] hover:bg-[#FB923C]/[0.12]"
            >
              {t("cta")}
              <span
                className="transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              >
                →
              </span>
            </Link>
            <a
              href="#contact"
              className="group inline-flex items-center gap-2 rounded-full border border-[#3D3935]/60 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E] transition-colors duration-200 hover:border-[#57534E] hover:text-white"
            >
              {t("ctaContact")}
              <span
                className="transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              >
                →
              </span>
            </a>
          </div>
          <SocialLinks delay={0} />
        </div>
      )}
    </div>
  )
}
