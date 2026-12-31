import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { Reading } from "@/components/reading"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbSchema } from "@/lib/schema"
import { getAllReflexionSlugs, getExcerpt, getReflexionBySlug } from "@/lib/reflexiones"
import { buildAlternates, buildBreadcrumbs, shareImage } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"

export async function generateStaticParams() {
  return getAllReflexionSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const reflexion = await getReflexionBySlug(slug)
  if (!reflexion) return {}

  // El primer parrafo tal cual. Sin esto la pagina heredaba la description en ingles
  // de la home, repetida en todas las reflexiones. docs/seo/ANTIPATRONES.md B1.
  const description = getExcerpt(reflexion.content, 150)

  return {
    title: reflexion.title,
    description,
    alternates: buildAlternates(`/reflexiones/${slug}`, locale as Locale, { singleLanguage: true }),
    openGraph: {
      title: reflexion.title,
      description,
      type: "article",
      publishedTime: reflexion.date,
      images: [shareImage("es", reflexion.title)],
    },
  }
}

export default async function ReflexionPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const t = await getTranslations("BlogPage")

  const reflexion = await getReflexionBySlug(slug)
  if (!reflexion) notFound()

  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [
      { key: "reflexiones", path: "/blog" },
      { key: "reflexiones", path: `/reflexiones/${reflexion.slug}`, nameOverride: reflexion.title },
    ]),
  )

  return (
    <main data-surface="light" className="min-h-screen bg-[#FAFAF9] text-[#12100E]">
      <JsonLd data={breadcrumbs} />
      <Navbar />

      <Reading
        back={{ href: "/blog#reflexiones", label: t("navReflexiones") }}
        date={reflexion.date}
        title={reflexion.title}
        html={reflexion.html}
      />
    </main>
  )
}
