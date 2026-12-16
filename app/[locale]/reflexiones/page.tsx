import type { Metadata } from "next"
import { format, parseISO } from "date-fns"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"
import { Footer } from "@/components/footer"
import { ReflexionBubbles } from "@/components/reflexion-bubbles"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbSchema } from "@/lib/schema"
import { getAllReflexiones } from "@/lib/reflexiones"
import { buildAlternates, buildBreadcrumbs } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "ReflexionesPage" })
  const title = t("title")
  const description = t("description")

  return {
    title,
    description,
    alternates: buildAlternates("/reflexiones", locale as Locale, { singleLanguage: true }),
    openGraph: { title, description, type: "website" },
  }
}

export default async function ReflexionesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations("ReflexionesPage")

  const reflexiones = getAllReflexiones()

  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [{ key: "reflexiones", path: "/reflexiones" }]),
  )

  return (
    <main className="min-h-screen bg-[#080706]">
      <JsonLd data={breadcrumbs} />
      <Navbar />
      <PageHeader
        label={t("label")}
        title={t("title")}
        description={t("description")}
      />

      {/* Sin filtros, sin tags, sin tiempo de lectura: título y fecha. */}
      <section className="px-4 lg:px-8 pb-24 max-w-[1080px] mx-auto">
        {reflexiones.length === 0 ? (
          <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[#8A857F] py-6 border-t border-[#3D3935]/60">
            {t("empty")}
          </p>
        ) : (
          <ReflexionBubbles items={reflexiones} />
        )}
      </section>

      <Footer />
    </main>
  )
}
