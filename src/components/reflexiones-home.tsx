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
    <section
      id="reflexiones"
      data-surface="light"
      className="bg-[#FAFAF9] px-4 pb-20 pt-2 md:pb-28 lg:px-8"
    >
      {/* Sin etiqueta de sección: el árbol de arriba ya dice qué viene. */}
      <ReflexionBubbles items={reflexiones} more={{ href: "/blog#reflexiones", label: t("more") }} />

    </section>
  )
}
