import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { format, parseISO } from "date-fns"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbSchema } from "@/lib/schema"
import { getAllReflexionSlugs, getExcerpt, getReflexionBySlug } from "@/lib/reflexiones"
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
      <article className="px-4 lg:px-8 pt-14 pb-24 md:pt-20 mx-auto max-w-[40rem]">
        <Link
          href="/reflexiones"
          className="inline-flex items-center gap-1.5 font-mono text-caption text-[#A8A29E] border border-[#3D3935]/60 rounded-full px-3 py-1 hover:text-white hover:border-[#57534E] transition-colors duration-200 mb-12"
        >
          <span className="text-[#8A857F]">←</span>
          <span>{t("back")}</span>
        </Link>

        <header className="flex flex-col gap-3 mb-10">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#8A857F]">
            {format(parseISO(reflexion.date), "dd.MM.yyyy")}
          </span>
          <h1 className="font-serif text-[28px] md:text-[34px] leading-[1.2] tracking-[-0.02em] text-[#FAFAF9] text-balance">
            {reflexion.title}
          </h1>
        </header>

        <div
          className={[
            "font-serif text-[18px] md:text-[21px] leading-[1.7] text-[#A8A29E]",
            "[&>p]:mb-6 [&>p:last-child]:mb-0",
            "[&_strong]:text-[#FAFAF9] [&_strong]:font-semibold",
            "[&_em]:text-[#D6D3D1]",
            "[&_blockquote]:my-10 [&_blockquote]:first:mt-0",
            "[&_blockquote_p]:font-sans [&_blockquote_p]:font-bold [&_blockquote_p]:text-[#FAFAF9]",
            "[&_blockquote_p]:text-[26px] md:[&_blockquote_p]:text-[34px]",
            "[&_blockquote_p]:leading-[1.15] [&_blockquote_p]:tracking-[-0.03em] [&_blockquote_p]:mb-0",
            "[&_a]:text-[#FAFAF9] [&_a]:underline [&_a]:decoration-[#3D3935] [&_a]:underline-offset-4 hover:[&_a]:decoration-[#FB923C]",
          ].join(" ")}
          dangerouslySetInnerHTML={{ __html: reflexion.html }}
        />

        {/* Firma, estilo carta: cierra la reflexión como si estuviera escrita a mano. */}
        <footer className="mt-16 md:mt-20 flex flex-col items-start">
          <span className="block w-8 h-px bg-[#3D3935]" aria-hidden="true" />
          <span className="font-serif italic text-[30px] md:text-[38px] leading-none text-[#FAFAF9] mt-6 -rotate-[3deg] origin-left">
            Matias Vallejos
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#8A857F] mt-6">
            Córdoba, Argentina · {format(parseISO(reflexion.date), "dd.MM.yyyy")}
          </span>
        </footer>
      </article>

      <Footer />
    </main>
  )
}
