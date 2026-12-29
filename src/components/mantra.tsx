"use client"

import { motion } from "framer-motion"
import { useTranslations } from "next-intl"

/**
 * El mantra, al pie de la home y a tamaño de titular. Si la clave está vacía
 * no se renderiza nada: la frase la escribe Matías, no el código.
 *
 * En claro, como el resto. El naranja a sangre se probó acá y en la frase de
 * reflexiones: en las dos competía con el disco del hero, que es el único
 * lugar donde ese naranja funciona como campo.
 */
export function Mantra() {
  const t = useTranslations("Reflexiones")
  const mantra = t("mantra").trim()

  if (!mantra) return null

  return (
    <section data-surface="light" className="bg-[#FAFAF9] py-24 md:py-36">
      <div className="mx-auto max-w-[1080px] px-4 lg:px-8">
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="max-w-[940px] text-balance font-serif text-[30px] font-bold leading-[1.02] tracking-[-0.035em] text-[#12100E] sm:text-[44px] md:text-[58px] lg:text-[68px]"
        >
          {mantra}
        </motion.p>
      </div>
    </section>
  )
}
