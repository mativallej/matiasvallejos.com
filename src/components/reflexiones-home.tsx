"use client"

import { motion } from "framer-motion"
import { useTranslations } from "next-intl"
import { ReflexionBubbles } from "./reflexion-bubbles"

type Item = { slug: string; title: string }

interface ReflexionesHomeProps {
  reflexiones: Item[]
}

export function ReflexionesHome({ reflexiones }: ReflexionesHomeProps) {
  const t = useTranslations("Reflexiones")

  // Sin reflexiones publicadas la sección no se renderiza.
  if (reflexiones.length === 0) return null

  const mantra = t("mantra")

  return (
    <section id="reflexiones" className="px-4 lg:px-8 py-16 md:py-24 max-w-[1080px] mx-auto">
      <span className="block font-mono text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
        {t("label")}
      </span>

      <ReflexionBubbles items={reflexiones} more={{ href: "/reflexiones", label: t("more") }} />

      {mantra && (
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="font-serif text-[22px] sm:text-[28px] md:text-[34px] leading-[1.3] tracking-[-0.02em] text-[#57534E] text-balance mt-16 md:mt-24 max-w-[760px]"
        >
          {mantra}
        </motion.p>
      )}
    </section>
  )
}
