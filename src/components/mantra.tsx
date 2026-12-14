"use client"

import { motion } from "framer-motion"
import { useTranslations } from "next-intl"

/**
 * El mantra, al pie de la home y a tamaño de titular. Si la clave está vacía
 * no se renderiza nada: la frase la escribe Matías, no el código.
 */
export function Mantra() {
  const t = useTranslations("Reflexiones")
  const mantra = t("mantra").trim()

  if (!mantra) return null

  return (
    <section className="px-4 lg:px-8 pt-20 md:pt-32 pb-4 max-w-[1080px] mx-auto">
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="font-serif font-bold text-[30px] sm:text-[44px] md:text-[58px] lg:text-[68px] leading-[1.02] tracking-[-0.035em] text-[#FAFAF9] text-balance max-w-[940px]"
      >
        {mantra}
      </motion.p>
    </section>
  )
}
