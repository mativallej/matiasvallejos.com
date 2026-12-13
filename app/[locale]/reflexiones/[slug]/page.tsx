import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { format, parseISO } from "date-fns"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbSchema } from "@/lib/schema"
import { getAllReflexionSlugs, getReflexionBySlug } from "@/lib/reflexiones"
import { buildAlternates, buildBreadcrumbs } from "@/lib/seo"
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

  return {
    title: reflexion.title,
    alternates: buildAlternates(`/reflexiones/${slug}`, locale as Locale),
    openGraph: {
      title: reflexion.title,
      type: "article",
      publishedTime: reflexion.date,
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
  const t = await getTranslations("ReflexionesPage")

  const reflexion = await getReflexionBySlug(slug)
  if (!reflexion) notFound()

  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [
      { key: "reflexiones", path: "/reflexiones" },
      { key: "reflexiones", path: `/reflexiones/${reflexion.slug}`, nameOverride: reflexion.title },
    ]),
  )

  return (
    <main className="min-h-screen bg-[#080706]">
      <JsonLd data={breadcrumbs} />
      <Navbar />

      {/* Columna angosta: ~65 caracteres de ancho, centrada, sin nada al costado. */}
      <article className="px-4 lg:px-8 pt-14 pb-24 md:pt-20 mx-auto max-w-[34rem]">
        <Link
          href="/reflexiones"
          className="inline-flex items-center gap-1.5 font-mono text-caption text-[#A8A29E] border border-[#3D3935]/60 rounded-full px-3 py-1 hover:text-white hover:border-[#57534E] transition-colors duration-200 mb-12"
        >
          <span className="text-[#57534E]">←</span>
          <span>{t("back")}</span>
        </Link>

        <header className="flex flex-col gap-3 mb-10">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
            {format(parseISO(reflexion.date), "dd.MM.yyyy")}
          </span>
          <h1 className="font-serif text-[28px] md:text-[34px] leading-[1.2] tracking-[-0.02em] text-[#FAFAF9] text-balance">
            {reflexion.title}
          </h1>
        </header>

        <div
          className="font-serif text-[17px] md:text-[19px] leading-[1.75] text-[#D6D3D1] [&>p]:mb-6 [&>p:last-child]:mb-0 [&>blockquote]:border-l [&>blockquote]:border-[#3D3935] [&>blockquote]:pl-5 [&>blockquote]:text-[#A8A29E] [&>blockquote]:my-8 [&>em]:text-[#A8A29E] [&_a]:text-[#FAFAF9] [&_a]:underline [&_a]:decoration-[#3D3935] [&_a]:underline-offset-4 hover:[&_a]:decoration-[#FB923C]"
          dangerouslySetInnerHTML={{ __html: reflexion.html }}
        />
      </article>

      <Footer />
    </main>
  )
}
