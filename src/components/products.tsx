"use client"

import Image from "next/image"
import type { CSSProperties } from "react"
import { useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { products, moreProjects } from "@/data/products"

/**
 * Una sola grilla a sangre, sin título y sin cromo de card.
 *
 * Antes eran dos bloques: "lo que lancé" (bento de 3 cards con borde, fila de
 * logo + texto y un botón EXPLORAR aparte) y "también lancé" (lista de lomos).
 * La media quedaba en la mitad de cada card. Acá la media *es* el tile.
 *
 * De los seis proyectos sólo tres tienen imagen. Los otros tres entran como
 * tiles de texto, que es como Paisanos mete sus notas entre los casos: el tile
 * de texto es par del tile con foto, no un listado aparte.
 */

/** Sólo Docta Valley tiene fotografía real; el resto son mockups y screencasts
 *  que recortados se vuelven ilegibles, así que van contenidos sobre el panel. */
const COVER_IDS = new Set(["docta-valley"])

/** Los acentos de marca, los mismos que usaba la lista de "también lancé". */
const SPINE_COLORS = ["#A3B86C", "#E8742A", "#7CA5C4", "#D4A76A"]

/** Apoyados como libros de verdad: ninguno perfectamente a plomo. El giro usa
 *  la propiedad `rotate` y no `transform`, para que el `translate` del hover
 *  componga encima en vez de pisarlo. */
const SPINE_TILT = [-5, 2, -2.5]

function GithubMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0" fill="currentColor">
      <path d="M12 2C6.5 2 2 6.6 2 12.3c0 4.5 2.9 8.3 6.8 9.7.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.4-3.4-1.4-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.2-4.6-5.1 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.7 1 .8-.2 1.6-.3 2.5-.3s1.7.1 2.5.3c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.3 4.8-4.6 5.1.4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5 3.9-1.4 6.8-5.2 6.8-9.7C22 6.6 17.5 2 12 2z" />
    </svg>
  )
}

/**
 * Los proyectos sin imagen no entran como tiles vacíos: van de lomo, como en el
 * estante de `library.tsx`. Mismo `writing-mode: vertical-rl` que usa el estante
 * de libros, para no abrir un segundo idioma dentro del mismo sitio.
 */
function Shelf() {
  return (
    <div className={`${TILE} aspect-[4/3] lg:aspect-auto`}>
      <div className="absolute inset-0 flex flex-col items-center justify-end px-5 pb-6 pt-8">
        <ul className="flex items-end gap-2">
          {moreProjects.map((p, i) => (
            <li key={p.title}>
              <a
                href={p.link}
                target="_blank"
                rel="noopener noreferrer"
                title={p.subtitle}
                style={
                  {
                    background: SPINE_COLORS[i % SPINE_COLORS.length],
                    rotate: `${SPINE_TILT[i % SPINE_TILT.length]}deg`,
                    transformOrigin: "bottom center",
                  } as CSSProperties
                }
                className="flex h-[168px] w-[52px] flex-col items-center justify-between rounded-[3px] py-3 text-[#12100E] shadow-sm transition-transform duration-300 hover:-translate-y-1.5 md:h-[196px] md:w-[58px]"
              >
                <span
                  className="overflow-hidden text-ellipsis whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.04em] md:text-[10px]"
                  style={{ writingMode: "vertical-rl", maxHeight: 150 }}
                >
                  {p.title}
                </span>
                <GithubMark />
              </a>
            </li>
          ))}

        </ul>
        {/* La repisa, igual que en el estante de libros */}
        <div className="mt-3 h-px w-full bg-[#12100E]/15" aria-hidden="true" />
      </div>
    </div>
  )
}

function TileVideo({ src, fit }: { src: string; fit: string }) {
  const ref = useRef<HTMLVideoElement | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setInView(true)
            io.disconnect()
            break
          }
        }
      },
      { rootMargin: "200px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <video
      ref={ref}
      src={inView ? src : undefined}
      className={`h-full w-full ${fit} transition-transform duration-700 group-hover:scale-[1.03]`}
      autoPlay
      loop
      muted
      playsInline
      preload="none"
    />
  )
}

/**
 * Los proyectos con varias fotos las rotan con un crossfade. Sin flechas ni
 * puntos: la media es el tile y cualquier control le agregaría cromo.
 *
 * Sólo corre en pantalla y respeta `prefers-reduced-motion`. El arranque va
 * desfasado al azar porque con el mismo intervalo todas las tiles cambiaban
 * en el mismo instante.
 */
function TileImages({ images, alt, fit }: { images: string[]; alt: string; fit: string }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [index, setIndex] = useState(0)
  const [onScreen, setOnScreen] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) setOnScreen(e.isIntersecting)
      },
      { rootMargin: "100px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!onScreen) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let interval: ReturnType<typeof setInterval> | undefined
    const start = setTimeout(() => {
      interval = setInterval(() => setIndex((v) => (v + 1) % images.length), 4200)
    }, Math.random() * 2000)
    return () => {
      clearTimeout(start)
      if (interval) clearInterval(interval)
    }
  }, [onScreen, images.length])

  return (
    <div ref={ref} className="absolute inset-0">
      {images.map((src, i) => (
        <Image
          key={src}
          src={src}
          alt={i === 0 ? alt : ""}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 60vw"
          className={`${fit} transition-opacity duration-700 group-hover:scale-[1.03] ${
            i === index ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
    </div>
  )
}

function Caption({ title, subtitle, onMedia }: { title: string; subtitle?: string; onMedia: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 p-4 md:p-5">
      <div className="flex flex-col gap-1">
        <span
          className={`font-serif text-[17px] leading-tight md:text-[19px] ${
            onMedia ? "text-[#FAFAF9]" : "text-[#12100E]"
          }`}
        >
          {title}
        </span>
        {subtitle ? (
          <span
            className={`font-mono text-[10px] uppercase leading-tight tracking-[0.1em] ${
              onMedia ? "text-[#E7E5E4]" : "text-[#57534E]"
            }`}
          >
            {subtitle}
          </span>
        ) : null}
      </div>
      <span
        aria-hidden="true"
        className={`shrink-0 font-mono text-[13px] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 ${
          onMedia
            ? "text-[#E7E5E4] group-hover:text-[#FAFAF9]"
            : "text-[#6B6560] group-hover:text-[#12100E]"
        }`}
      >
        ↗
      </span>
    </div>
  )
}

const TILE =
  "group relative flex overflow-hidden bg-[#EFEDEA] transition-colors duration-300 hover:bg-[#E7E4E0]"

export function Products() {
  const t = useTranslations("Products")
  // El string compartido ya trae la flecha; acá va suelta en la línea de abajo.
  const viewAll = t("viewAll").replace("→", "").trim()

  return (
    <section id="products" data-surface="light" className="bg-[#FAFAF9] px-2 pb-12 pt-2 md:px-3 md:pb-16 md:pt-3">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:gap-3 lg:auto-rows-[300px] lg:grid-cols-[1.2fr_1fr_1fr_240px]">
        {products.map((p, i) => {
          const cover = COVER_IDS.has(p.slug)
          const fit = cover ? "object-cover" : "object-contain"
          const media = p.video ?? p.image ?? p.images?.[0]
          // Tegu abre la grilla en vertical: sus mockups son 760x1498, así que
          // un tile alto los deja casi a sangre en vez de dejar franjas al lado.
          // Al ocupar dos filas, el estante y el "ver todos" quedan juntos abajo.
          const tall = i === 0
          const wide = i === 1

          return (
            <Link
              key={p.slug}
              href={p.caseStudy ?? `/crafts/${p.slug}`}
              className={`${TILE} ${
                tall
                  ? "aspect-[3/4] lg:row-span-2 lg:aspect-auto"
                  : "aspect-[4/3] lg:aspect-auto"
              } ${wide ? "lg:col-span-3" : ""}`}
            >
              {/* La media contenida se achica para dejar libre la franja del
                  caption. Van `inset` y no `padding`: un hijo absoluto con
                  `inset:0` se resuelve contra la caja de padding, así que el
                  padding no lo achicaba y el texto le caía encima al mockup. */}
              <div
                className={
                  cover
                    ? "absolute inset-0"
                    : "absolute inset-x-4 bottom-16 top-4 md:inset-x-6 md:bottom-20 md:top-6"
                }
              >
                {p.video ? (
                  <TileVideo src={p.video} fit={fit} />
                ) : p.images && p.images.length > 1 ? (
                  <TileImages images={p.images} alt={p.title} fit={fit} />
                ) : media ? (
                  <Image
                    src={media}
                    alt={p.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className={`${fit} transition-transform duration-700 group-hover:scale-[1.03]`}
                  />
                ) : null}
              </div>
              {cover ? (
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#080706]/85 to-transparent"
                />
              ) : null}
              <Caption title={p.title} subtitle={p.subtitle} onMedia={cover} />
            </Link>
          )
        })}

        <Shelf />

        {/* Fila de abajo, última columna: Docta Valley se lleva toda la de arriba.
            Va con col/row explícitos porque en orden de DOM viene última y el
            auto-placement la mandaría al final de la grilla. */}
        <Link
          href="/crafts"
          className={`${TILE} h-44 w-full flex-col justify-end p-5 md:p-6 lg:col-start-4 lg:row-start-2 lg:h-full`}
        >
          <span className="font-serif text-[19px] leading-tight text-[#12100E] md:text-[22px]">
            {viewAll}
          </span>
          <span className="mt-2 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#57534E] transition-colors duration-200 group-hover:text-[#12100E]">
            {t("more")}
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            >
              →
            </span>
          </span>
        </Link>
      </div>
    </section>
  )
}
