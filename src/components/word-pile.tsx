"use client"

import { useMemo } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { products, moreProjects } from "@/data/products"
import { repos, githubUrl } from "@/data/opensource"
import { press } from "@/data/press"

/**
 * La pared de ladrillos que rodea la credencial.
 *
 * **Ninguna palabra se escribe acá.** Todas salen de lo que el sitio ya publica —los
 * productos y sus tags, los repos y sus lenguajes, los medios que lo cubrieron, los
 * fundamentos y los cuatro oficios—, así que cuando se suma un proyecto o sale una
 * nota, la pared se actualiza sola. Una lista escrita a mano acá sería un quinto
 * lugar donde el mismo hecho puede quedar viejo, que es justo lo que este repo evita.
 *
 * **Y cada ladrillo lleva a su fuente.** Si una palabra está acá es porque hay algo
 * detrás: el repo, la nota, el proyecto. Un muro de palabras que no se puede tocar es
 * decoración; éste es un índice.
 */

type Brick = { word: string; href: string }

/** Hash chico y estable: mismo tamaño en el servidor y en el cliente. */
function hash(word: string): number {
  let h = 0
  for (let i = 0; i < word.length; i++) h = (h * 31 + word.charCodeAt(i)) | 0
  return Math.abs(h)
}

/**
 * Lo que tarda un ladrillo en llegar después del anterior.
 *
 * 70ms es lo que hace que la pared se lea **ladrillo por ladrillo** y no como un
 * bloque que aparece entero: cada uno alcanza a apoyarse antes de que caiga el que
 * sigue. Con 21 ladrillos por lado, la pared tarda un segundo y medio en levantarse.
 */
const STEP = 0.07

export function WordPile({
  half,
  limit,
  className = "",
}: {
  /** Parte de la pared: en desktop va una mitad de cada lado de la credencial. */
  half?: "left" | "right"
  /** Corta la lista. En el teléfono la pared va entera abajo y conviene acotarla. */
  limit?: number
  className?: string
}) {
  const tAbout = useTranslations("About")
  const tWhat = useTranslations("WhatIDo")
  const reduced = useReducedMotion()

  const bricks = useMemo(() => {
    // Los cuatro oficios van a donde va su tarjeta en "Lo que hago": misma palabra,
    // mismo destino, para que el sitio no mande el mismo término a dos lados.
    const crafts: Record<string, string> = {
      product: "/projects",
      code: githubUrl,
      writing: "/blog",
      community: "https://doctavalley.com.ar",
    }

    const all: Brick[] = [
      ...Object.entries(crafts).map(([k, href]) => ({
        word: tWhat(`cards.${k}.title`),
        href,
      })),
      // Los fundamentos cuentan quién es: van a la historia.
      ...(["builder", "founder", "writer"] as const).map((k) => ({
        word: tAbout(`foundations.${k}.title`),
        href: "/about",
      })),
      // Cada producto a donde esté contado en largo, y si no, a donde vive.
      ...products.flatMap((p) => [
        { word: p.title, href: p.caseStudy ?? p.link },
        ...p.tags.map((tag) => ({ word: tag, href: "/projects" })),
      ]),
      ...moreProjects.map((p) => ({ word: p.title, href: p.link })),
      // El open source: el repo a su repo, el lenguaje al perfil.
      ...repos.flatMap((r) => [
        { word: r.name, href: r.url },
        { word: r.language, href: githubUrl },
      ]),
      // Los medios, al listado de prensa.
      ...press.map((p) => ({ word: p.outlet, href: "/press" })),
    ]

    const seen = new Set<string>()
    const clean = all.filter(({ word }) => {
      const k = word.toLowerCase()
      if (!word || word.length > 24 || seen.has(k)) return false
      seen.add(k)
      return true
    })

    // Las mitades se arman intercalando, no partiendo al medio: así los dos lados
    // tienen la misma mezcla de palabras cortas y largas y pesan parecido.
    const picked = half
      ? clean.filter((_, i) => (half === "left" ? i % 2 === 0 : i % 2 === 1))
      : clean
    return limit ? picked.slice(0, limit) : picked
  }, [half, limit, tAbout, tWhat])

  return (
    /* `flex-wrap-reverse` + `content-start` apoyan la pared en el piso del contenedor
       y la hacen crecer hacia arriba. De paso dan el orden que hace falta para la
       animación: el primer elemento del DOM cae en la fila de abajo, así que el
       stagger por índice construye de abajo hacia arriba.

       `pointer-events-none` en la lista y `auto` en cada ladrillo: la pared está por
       encima del canvas, que ocupa el ancho entero, así que sin esto le robaría el
       drag a la credencial en todo el hueco entre ladrillo y ladrillo. */
    <ul
      className={`pointer-events-none z-10 flex flex-wrap-reverse content-start justify-center gap-[3px] ${className}`}
    >
      {bricks.map(({ word, href }, i) => {
        const external = !href.startsWith("/")
        const style = `pointer-events-auto flex h-7 items-center rounded-[3px] border border-[#3D3935]/60 bg-[#0C0A09] px-2.5 font-mono leading-none text-[#8A857F] transition-colors duration-200 hover:border-[#57534E] hover:bg-[#12100E] hover:text-[#FAFAF9] ${
          hash(word) % 5 === 0 ? "text-[12px]" : "text-[11px]"
        }`
        return (
          <motion.li
            key={word}
            // Cada ladrillo se apoya: baja unos pixeles y frena. Sin rotación y sin
            // rebote — un ladrillo que llega girando no parece un ladrillo.
            initial={reduced ? false : { opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{
              type: "spring",
              stiffness: 620,
              damping: 30,
              // El lado derecho entra corrido medio paso, asi los ladrillos caen
              // alternando izquierda y derecha en vez de de a dos a la vez: se lee
              // como una sola pared levantandose, no como dos.
              delay: i * STEP + (half === "right" ? STEP / 2 : 0),
            }}
          >
            {external ? (
              <a href={href} target="_blank" rel="noopener noreferrer" className={style}>
                {word}
              </a>
            ) : (
              <Link href={href} className={style}>
                {word}
              </Link>
            )}
          </motion.li>
        )
      })}
    </ul>
  )
}
