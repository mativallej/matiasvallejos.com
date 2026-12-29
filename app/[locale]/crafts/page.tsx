import type { Metadata } from "next"
import { setRequestLocale } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { CraftsClient } from "./crafts-client"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbSchema, projectsItemListSchema } from "@/lib/schema"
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
    title: isEs ? "Proyectos" : "Projects",
    description: isEs
      ? "Productos que construyo: Tegu (marketplace AI de servicios para el hogar), Docta Valley (comunidad de +300 builders en Córdoba) y AI Expense Tracker."
      : "Products I build: Tegu (AI marketplace for home services in Argentina), Docta Valley (300+ builder community in Córdoba), and AI Expense Tracker.",
    alternates: buildAlternates("/crafts", locale as Locale),
  }
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const title = locale === "es" ? "Proyectos" : "Projects"

  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [{ key: "crafts", path: "/crafts" }]),
  )

  return (
    <main data-surface="light" className="h-[100svh] overflow-hidden bg-[#FAFAF9] text-[#12100E]">
      <JsonLd data={breadcrumbs} />
      <JsonLd data={projectsItemListSchema()} />
      <Navbar />
      {/* El riel no tiene encabezado a la vista, pero la pagina necesita
          su h1: sin el, el trip-wire marca C9 y un lector de pantalla no
          sabe en que pagina esta. */}
      <h1 className="sr-only">{title}</h1>
      <CraftsClient />
    </main>
  )
}
