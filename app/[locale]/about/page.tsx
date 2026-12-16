import type { Metadata } from "next"
import { setRequestLocale } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Mantra } from "@/components/mantra"
import { AboutIntro } from "@/components/about-intro"
import { AboutTimeline } from "@/components/about-timeline"
import { WhatIDo } from "@/components/what-i-do"
import { Contact } from "@/components/contact"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbSchema } from "@/lib/schema"
import { buildAlternates, buildBreadcrumbs } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const isEs = locale === "es"
  return {
    title: isEs ? "Sobre mí" : "About",
    description: isEs
      ? "Matías Vallejos — Emprendedor, founder de Tegu. Builder, emprendedor y escritor desde Córdoba, Argentina."
      : "Matias Vallejos — Entrepreneur, founder of Tegu. Builder, entrepreneur and writer from Córdoba, Argentina.",
    alternates: buildAlternates("/about", locale as Locale),
  }
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [{ key: "about", path: "/about" }]),
  )

  // Sin `flex` en el <main>: en un contenedor flex, una <section> con `mx-auto` deja
  // de estirarse y se achica al ancho de su contenido — las secciones quedaban de
  // anchos distintos y como centradas. Cada una se centra sola con su max-width.
  return (
    <main className="min-h-screen bg-[#080706]">
      <JsonLd data={breadcrumbs} />
      <Navbar />
      <AboutIntro />
      <WhatIDo />
      <AboutTimeline />
      <Contact />
      <Mantra />
      <Footer />
    </main>
  )
}
