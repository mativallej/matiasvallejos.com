import type { Metadata } from "next"
import { format, parseISO } from "date-fns"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"
import { Footer } from "@/components/footer"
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
    alternates: buildAlternates("/reflexiones", locale as Locale),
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
          <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[#57534E] py-6 border-t border-[#3D3935]/60">
            {t("empty")}
          </p>
        ) : (
          <ol className="flex flex-col">
            {reflexiones.map((reflexion) => (
              <li key={reflexion.slug}>
                <Link
                  href={`/reflexiones/${reflexion.slug}`}
                  className="group flex items-baseline justify-between gap-6 py-5 border-b border-[#3D3935]/60"
                >
                  <span className="font-serif text-[17px] md:text-[20px] leading-snug text-[#FAFAF9] group-hover:text-[#FB923C] transition-colors duration-200">
                    {reflexion.title}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#57534E] tabular-nums shrink-0">
                    {format(parseISO(reflexion.date), "dd.MM.yy")}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>

      <Footer />
    </main>
  )
}
