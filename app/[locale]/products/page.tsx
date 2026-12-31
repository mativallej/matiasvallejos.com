import type { Metadata, Viewport } from "next"
import { setRequestLocale } from "next-intl/server"
import { Messages } from "@/components/messages"
import { Navbar } from "@/components/navbar"
import { WorkNav } from "@/components/inner-nav"
import { ProjectCard } from "@/components/project-card"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbSchema, projectsItemListSchema } from "@/lib/schema"
import { buildAlternates, buildBreadcrumbs } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"
import { products } from "@/data/products"

export const viewport: Viewport = {
  themeColor: "#efedea",
}

/**
 * Cada card tiene la forma de lo que muestra, y termina donde termina, como en una pared.
 * Tegu es un teléfono: va alta. Docta Valley y el tracker son una foto y un video
 * apaisados: van anchas y del mismo tamaño. En tablet esas dos van una abajo de la otra,
 * al lado de Tegu, y en el teléfono se apilan las tres.
 */
const WIDE = { cell: "", shape: "aspect-[8/5]" }
const LAYOUT = [{ cell: "sm:row-span-2 lg:row-span-1", shape: "aspect-[4/5] sm:aspect-auto lg:aspect-[3/4]" }, WIDE, WIDE]

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const isEs = locale === "es"
  return {
    title: isEs ? "Productos" : "Products",
    description: isEs
      ? "Productos que construyo: Tegu (marketplace AI de servicios para el hogar), Docta Valley (comunidad de +300 builders en Córdoba) y AI Expense Tracker."
      : "Products I build: Tegu (AI marketplace for home services in Argentina), Docta Valley (300+ builder community in Córdoba), and AI Expense Tracker.",
    alternates: buildAlternates("/products", locale as Locale),
  }
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const title = locale === "es" ? "Productos" : "Products"

  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [{ key: "products", path: "/products" }]),
  )

  return (
    <main data-surface="light" className="min-h-screen bg-[#EFEDEA] text-[#12100E]">
      <JsonLd data={breadcrumbs} />
      <JsonLd data={projectsItemListSchema()} />
      <Navbar />
      {/* La grilla no tiene encabezado a la vista, pero la pagina necesita
          su h1: sin el, el trip-wire marca C9 y un lector de pantalla no
          sabe en que pagina esta. */}
      <h1 className="sr-only">{title}</h1>
      <WorkNav current="products" />
      {/* Las cards son hojas sobre la misma mesa que el libro. */}
      <Messages also={["ProjectsPage"]}>
        <ul className="grid grid-cols-1 gap-2 px-2 pb-20 sm:grid-cols-[5fr_6fr] lg:grid-cols-[5fr_6fr_6fr] lg:items-start">
          {products.map((project, i) => (
            <li key={project.id} className={`min-w-0 ${(LAYOUT[i] ?? WIDE).cell}`}>
              <ProjectCard project={project} shape={(LAYOUT[i] ?? WIDE).shape} />
            </li>
          ))}
        </ul>
      </Messages>
    </main>
  )
}
