"use client"

import Image from "next/image"
import { useEffect, useRef, useState, type ReactNode } from "react"
import useEmblaCarousel from "embla-carousel-react"
import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { localized, type Product } from "@/data/products"
import { ArrowOut } from "@/components/arrow-out"

const SIZES = "(max-width: 640px) 100vw, (max-width: 1024px) 55vw, 36vw"
// Un teléfono va entero adentro de la card, con aire a los costados: se ve a la mitad del ancho.
const SIZES_CONTAIN = "(max-width: 640px) 52vw, (max-width: 1024px) 42vw, 17vw"

function Video({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        setInView(true)
        io.disconnect()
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
      className="absolute inset-0 h-full w-full object-cover"
      autoPlay
      loop
      muted
      playsInline
      preload="none"
    />
  )
}

function ImageCarousel({ project, eager }: { project: Product; eager: boolean }) {
  const images = project.images ?? []
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true })

  useEffect(() => {
    if (!emblaApi || images.length <= 1) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    // Offset inicial aleatorio: evita que todas las carousels avancen en el
    // mismo instante (Tegu y Docta Valley se veian sincronizadas).
    let interval: ReturnType<typeof setInterval> | undefined
    const timeout = setTimeout(() => {
      interval = setInterval(() => emblaApi.scrollNext(), 4000)
    }, Math.random() * 4000)
    return () => {
      clearTimeout(timeout)
      if (interval) clearInterval(interval)
    }
  }, [emblaApi, images.length])

  return (
    <div ref={emblaRef} className="absolute inset-0 overflow-hidden">
      <div className="flex h-full">
        {images.map((src, i) => (
          <div key={src} className="relative h-full min-w-0 shrink-0 grow-0 basis-full">
            <Image
              src={src}
              alt={`${project.title} — ${i + 1}`}
              fill
              sizes={project.imagesFit === "contain" ? SIZES_CONTAIN : SIZES}
              // La primera de cada card se ve al abrir la página; el resto espera su turno.
              // Solo Tegu se precarga: en el teléfono es la única que entra en pantalla, y las otras no le tienen que competir.
              {...(i > 0 ? {} : eager ? { priority: true } : { loading: "eager" as const, fetchPriority: "low" as const })}
              className={project.imagesFit === "contain" ? "object-contain py-6" : "object-cover"}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

/** Uno de los botones del pie. Si hay varios, se reparten el ancho. */
export const BUTTON =
  "flex h-10 flex-auto items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#EFEDEA] font-mono text-label lowercase text-[#12100E] transition-colors duration-200 hover:bg-[#E3E0DB]"

/** La hoja sobre la mesa. */
export function Card({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-full flex-col gap-2 rounded-2xl border border-[#12100E]/10 bg-[#FAFAF9] p-2">
      {children}
    </div>
  )
}

/**
 * La card de un proyecto: la imagen arriba, debajo el logo con el nombre y el año, y al
 * pie los botones. Es la de antes del rediseño, en claro.
 *
 * `shape` es la proporción de la imagen: cada proyecto tiene la suya, porque un teléfono
 * es alto y una foto de grupo es ancha.
 */
export function ProjectCard({ project, shape = "" }: { project: Product; shape?: string }) {
  const t = useTranslations("ProjectsPage")
  const { title, logo, emoji, logoBg, slug, link, github, video, caseStudy, date } = project
  const href = caseStudy ?? `/products/${slug}`

  return (
    <Card>
      <Link
        href={href}
        // Lleva al mismo lugar que el nombre: con el teclado alcanza con uno de los dos.
        tabIndex={-1}
        aria-hidden="true"
        className={`relative block w-full flex-1 overflow-hidden rounded-lg bg-[#EFEDEA] ${shape}`}
      >
        {video ? <Video src={video} /> : <ImageCarousel project={project} eager={project.id === 1} />}
      </Link>
      <div className="flex min-w-0 flex-col gap-2">
        <Link href={href} className="flex items-center gap-3 px-2 py-1.5">
          <span
            className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-[15px]"
            style={{ backgroundColor: logoBg }}
          >
            {logo ? <Image src={logo} alt="" width={36} height={36} className="h-full w-full object-cover" /> : emoji}
          </span>
          <div className="min-w-0 flex-1 sm:[&>*]:truncate">
            <h2 className="font-serif text-body leading-tight tracking-[-0.01em]">{title}</h2>
            <p className="font-mono text-label leading-[1.35] text-[#57534E]">{localized(project.subtitle, useLocale())}</p>
          </div>
          <span className="self-start pt-1 font-mono text-label tabular-nums text-[#57534E]">{date}</span>
        </Link>
        <div className="flex gap-1">
          {caseStudy ? (
            <Link href={caseStudy} className={BUTTON}>
              {t("caso")}
            </Link>
          ) : null}
          <a href={link} target="_blank" rel="noopener noreferrer" className={BUTTON}>
            {t("site")} <ArrowOut />
          </a>
          {github ? (
            <a href={github} target="_blank" rel="noopener noreferrer" className={BUTTON}>
              {t("code")} <ArrowOut />
            </a>
          ) : null}
        </div>
      </div>
    </Card>
  )
}
