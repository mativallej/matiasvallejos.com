"use client"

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


  return (
    <section id="reflexiones" className="px-4 lg:px-8 py-16 md:py-24 max-w-[1080px] mx-auto">
      <span className="block font-mono text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
        {t("label")}
      </span>

      <ReflexionBubbles items={reflexiones} more={{ href: "/reflexiones", label: t("more") }} />

    </section>
  )
}
