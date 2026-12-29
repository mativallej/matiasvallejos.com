"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { products, moreProjects, type Product } from "@/data/products"

/** Cada cuánto cambia la imagen en los proyectos que traen varias. */
const ROTATE_MS = 3400

/** Cuánta rueda hace falta para pasar de panel, y cuánto se ignora después. */
const WHEEL_STEP = 90
const COOLDOWN_MS = 480

/**
 * El ancho de un panel, repetido en el padding del riel: con ese padding igual a
 * la mitad del aire que sobra, el primero y el último pueden quedar centrados
 * como cualquiera del medio.
 */
const PANEL = "min(92vw,1080px)"

function Media({ project }: { project: Product }) {
  const images = project.images ?? (project.image ? [project.image] : [])
  const [i, setI] = useState(0)

  useEffect(() => {
    if (images.length < 2) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const id = window.setInterval(() => setI((v) => (v + 1) % images.length), ROTATE_MS)
    return () => window.clearInterval(id)
  }, [images.length])

  if (project.video) {
    return (
      <video
        src={project.video}
        autoPlay
        muted
        loop
        playsInline
        className={`h-full w-full ${project.videoFit === "contain" ? "object-contain" : "object-cover"}`}
      />
    )
  }

  if (images.length === 0) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <span className="font-serif text-[64px] leading-none text-[#12100E]/20">
          {project.emoji ?? project.title.slice(0, 1)}
        </span>
      </div>
    )
  }

  return (
    <>
      {images.map((src, n) => (
        <Image
          key={src}
          src={src}
          alt={project.title}
          fill
          sizes="(max-width: 1080px) 92vw, 1080px"
          priority={n === 0 && project.id === 1}
          className={`${project.imagesFit === "contain" ? "object-contain" : "object-cover"} transition-opacity duration-700 ease-out ${
            n === i ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
    </>
  )
}

/**
 * Los proyectos en un riel horizontal: el scroll vertical lo corre de costado y
 * cada panel se engancha en el centro.
 *
 * Antes era un bento de tres cards debajo de un encabezado con etiqueta, titular,
 * bajada y un link de vuelta al inicio. Todo eso se fue: la página es el riel.
 */
export function CraftsClient() {
  const t = useTranslations("ProjectsPage")
  const railRef = useRef<HTMLDivElement>(null)
  const panelRefs = useRef<(HTMLElement | null)[]>([])
  const [index, setIndex] = useState(0)
  const [touched, setTouched] = useState(false)

  // El último panel es la lista de lo chico, así que hay uno más que productos.
  const total = products.length + 1

  const scrollToPanel = useCallback((target: number) => {
    const el = panelRefs.current[target]
    const rail = railRef.current
    if (!el || !rail) return
    rail.scrollTo({
      left: el.offsetLeft - rail.clientWidth / 2 + el.clientWidth / 2,
      behavior: "smooth",
    })
  }, [])

  const go = useCallback(
    (next: number) => {
      const target = Math.max(0, Math.min(total - 1, next))
      setTouched(true)
      setIndex(target)
      scrollToPanel(target)
    },
    [total, scrollToPanel],
  )

  /**
   * La rueda mueve el riel: bajar es ir al siguiente.
   *
   * De a píxeles no funciona. Con `snap-mandatory` los puntos de enganche están
   * a un panel de distancia (1109px acá), así que un `scrollLeft += 260` vuelve
   * solo al punto más cercano y el riel se queda clavado en 0 — medido. Por eso
   * la rueda se acumula y recién al pasar el umbral salta un panel entero, que
   * además es el movimiento que la página quiere: de proyecto en proyecto.
   */
  const accum = useRef(0)
  const cooling = useRef(false)
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      if (!delta) return
      e.preventDefault()
      setTouched(true)
      if (cooling.current) return
      accum.current += delta
      if (Math.abs(accum.current) < WHEEL_STEP) return
      const dir = accum.current > 0 ? 1 : -1
      accum.current = 0
      cooling.current = true
      window.setTimeout(() => {
        cooling.current = false
      }, COOLDOWN_MS)
      setIndex((current) => {
        const next = Math.max(0, Math.min(total - 1, current + dir))
        scrollToPanel(next)
        return next
      })
    }
    window.addEventListener("wheel", onWheel, { passive: false })
    return () => window.removeEventListener("wheel", onWheel)
  }, [total])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") go(index + 1)
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") go(index - 1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [index, go])

  /** El panel activo es el que queda más cerca del centro. */
  const frame = useRef(0)
  const onScroll = useCallback(() => {
    if (frame.current) return
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      const rail = railRef.current
      if (!rail) return
      const mid = rail.scrollLeft + rail.clientWidth / 2
      let best = 0
      let bestDistance = Infinity
      panelRefs.current.forEach((el, i) => {
        if (!el) return
        const d = Math.abs(el.offsetLeft + el.clientWidth / 2 - mid)
        if (d < bestDistance) {
          bestDistance = d
          best = i
        }
      })
      setIndex(best)
    })
  }, [])

  const LINK =
    "font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6560] transition-colors duration-200 hover:text-[#12100E]"

  return (
    <div className="flex h-[calc(100svh-49px)] flex-col">
      {/* El índice, arriba y al medio: un trazo por panel y el de adelante
          ensanchado. Es la única cosa fija de la página. */}
      <div className="flex shrink-0 items-center justify-center gap-[3px] pb-5 pt-4">
        {Array.from({ length: total }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => go(i)}
            aria-label={`${i + 1} / ${total}`}
            aria-current={i === index}
            className={`h-[11px] rounded-full transition-all duration-300 ${
              i === index ? "w-7 bg-[#12100E]" : "w-px bg-[#12100E]/30 hover:bg-[#12100E]/60"
            }`}
          />
        ))}
      </div>

      <div
        ref={railRef}
        onScroll={onScroll}
        onPointerDown={() => setTouched(true)}
        className="flex flex-1 snap-x snap-mandatory gap-[2vw] overflow-x-auto overscroll-x-contain pb-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ paddingInline: `calc((100vw - ${PANEL}) / 2)` }}
      >
        {products.map((project, i) => (
          <article
            key={project.id}
            ref={(el) => {
              panelRefs.current[i] = el
            }}
            className="flex h-full shrink-0 snap-center flex-col"
            style={{ width: PANEL }}
          >
            <div className="relative min-h-0 flex-1 overflow-hidden bg-[#EFEDEA]">
              <Media project={project} />
            </div>

            <div className="flex shrink-0 flex-wrap items-baseline justify-between gap-x-10 gap-y-3 pt-5">
              <div className="min-w-0">
                <h2 className="font-serif text-[26px] leading-none tracking-[-0.025em] text-[#12100E] md:text-[34px]">
                  {project.title}
                </h2>
                <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6560]">
                  {project.subtitle}
                  {project.metrics && project.metrics.length > 0 && (
                    <>
                      <span aria-hidden="true" className="px-2 text-[#A8A29E]">
                        ·
                      </span>
                      {project.metrics.map((m) => `${m.value} ${m.label}`).join("  ·  ")}
                    </>
                  )}
                </p>
              </div>

              <p className="flex flex-wrap gap-x-6 gap-y-2">
                {project.caseStudy && (
                  <Link href={project.caseStudy} className={LINK}>
                    {t("caso")} <span aria-hidden="true">→</span>
                  </Link>
                )}
                <a href={project.link} target="_blank" rel="noopener noreferrer" className={LINK}>
                  {t("site")} <span aria-hidden="true">↗</span>
                </a>
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={LINK}
                  >
                    {t("code")} <span aria-hidden="true">↗</span>
                  </a>
                )}
              </p>
            </div>
          </article>
        ))}

        {/* El último panel: lo chico, que no da para una ficha entera. */}
        <article
          ref={(el) => {
            panelRefs.current[products.length] = el
          }}
          className="flex h-full shrink-0 snap-center flex-col justify-center"
          style={{ width: PANEL }}
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6560]">
            {t("more")}
          </p>
          <ul className="mt-8">
            {moreProjects.map((p) => (
              <li key={p.link} className="border-t border-[#12100E]/10 last:border-b">
                <a
                  href={p.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-wrap items-baseline gap-x-6 gap-y-1 py-6"
                >
                  <span className="font-serif text-[22px] leading-none tracking-[-0.02em] text-[#12100E] transition-transform duration-300 ease-out group-hover:translate-x-1 md:text-[28px]">
                    {p.title}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6560]">
                    {p.subtitle}
                  </span>
                  <span
                    aria-hidden="true"
                    className="ml-auto font-mono text-[13px] text-[#6B6560] transition-colors duration-200 group-hover:text-[#12100E]"
                  >
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </article>
      </div>

      {/* La pista se apaga apenas tocás el riel. */}
      <p
        aria-hidden="true"
        className={`pointer-events-none shrink-0 pb-5 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B6560] transition-opacity duration-500 ${
          touched ? "opacity-0" : "opacity-100"
        }`}
      >
        {t("hint")}
      </p>
    </div>
  )
}
