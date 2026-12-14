"use client"

import { motion } from "framer-motion"
import { Link } from "@/i18n/navigation"

export type BubbleItem = { slug: string; title: string }

// Tamaños y tintes se eligen por índice, no al azar: el servidor y el cliente
// tienen que renderizar lo mismo o React tira hydration mismatch.
const SIZES = [212, 168, 192, 156, 204, 176]
const TINTS = [
  "bg-[#1C1917] text-[#E7E5E4]",
  "bg-[#12100E] text-[#D6D3D1]",
  "bg-[#211D1A] text-[#E7E5E4]",
  "bg-[#15120F] text-[#D6D3D1]",
]
// Desplazamiento vertical alternado para que no queden en una línea recta.
const OFFSETS = [0, 28, -18, 34, -10, 22]

export function ReflexionBubbles({
  items,
  more,
}: {
  items: BubbleItem[]
  /** Burbuja final, más chica, que lleva al listado completo. */
  more?: { href: string; label: string }
}) {
  if (items.length === 0) return null

  return (
    <ul className="flex flex-wrap items-center gap-y-6 pt-8 pb-10">
      {items.map((item, i) => {
        const size = SIZES[i % SIZES.length]
        const tint = TINTS[i % TINTS.length]
        const offset = OFFSETS[i % OFFSETS.length]

        return (
          <motion.li
            key={item.slug}
            initial={{ opacity: 0, scale: 0.85 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94], delay: i * 0.08 }}
            // El margen negativo es lo que las monta una sobre otra.
            style={{ width: size, height: size, marginLeft: i === 0 ? 0 : -34, marginTop: offset }}
            className="relative shrink-0"
          >
            <Link
              href={`/reflexiones/${item.slug}`}
              style={{ zIndex: items.length - i }}
              className={`group relative flex h-full w-full items-center justify-center rounded-full ${tint} ring-1 ring-[#3D3935]/70 hover:ring-[#FB923C]/70 px-7 text-center shadow-xl shadow-[#080706]/70 transition-all duration-300 hover:z-20 hover:scale-[1.04]`}
            >
              <span className="text-[14px] md:text-[15px] leading-[1.35] tracking-tight line-clamp-5 group-hover:text-white transition-colors">
                {item.title}
              </span>
            </Link>
          </motion.li>
        )
      })}

      {more && (
        <motion.li
          initial={{ opacity: 0, scale: 0.85 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{
            duration: 0.45,
            ease: [0.25, 0.46, 0.45, 0.94],
            delay: items.length * 0.08,
          }}
          style={{ width: 124, height: 124, marginLeft: -22, marginTop: 16, zIndex: 30 }}
          className="relative shrink-0"
        >
          <Link
            href={more.href}
            // Fondo sólido: tapa la burbuja de atrás en vez de transparentarse encima.
            className="group relative flex h-full w-full items-center justify-center gap-1.5 rounded-full bg-[#0C0A09] border border-[#3D3935] hover:border-[#FB923C] text-center transition-all duration-300 hover:scale-[1.06]"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#A8A29E] group-hover:text-[#FAFAF9] transition-colors">
              {more.label}
            </span>
            <span
              className="font-mono text-[11px] text-[#57534E] group-hover:text-[#FB923C] transition-all duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            >
              →
            </span>
          </Link>
        </motion.li>
      )}
    </ul>
  )
}
