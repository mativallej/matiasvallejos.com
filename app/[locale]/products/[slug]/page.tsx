import type { Metadata } from "next"
import Image from "next/image"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { notFound } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { FootLink, Reading } from "@/components/reading"
import { Row, Rows } from "@/components/row"
import { JsonLd } from "@/components/json-ld"
import { localized, products } from "@/data/products"
import { breadcrumbSchema, creativeWorkSchema } from "@/lib/schema"
import { buildAlternates, buildBreadcrumbs, metaDescription } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const project = products.find((p) => p.slug === slug)
  if (!project) return { title: "Project Not Found" }
  return {
    title: project.title,
    description: metaDescription(localized(project.description, locale)),
    alternates: buildAlternates(`/products/${slug}`, locale as Locale),
  }
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const t = await getTranslations("ProjectCaseStudy")
  const tNav = await getTranslations("Navbar")
  const project = products.find((p) => p.slug === slug)
  if (!project) notFound()

  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [
      { key: "products", path: "/products" },
      { key: "products", path: `/products/${slug}`, nameOverride: project.title },
    ]),
  )

  return (
    <main data-surface="light" className="min-h-screen bg-[#FAFAF9] text-[#12100E]">
      <JsonLd data={creativeWorkSchema(project)} />
      <JsonLd data={breadcrumbs} />
      <Navbar />

      <Reading
        back={{ href: "/products", label: tNav("products") }}
        meta={project.date}
        title={project.title}
        intro={localized(project.description, locale)}
        line={project.tags.join(" · ")}
        foot={
          <>
            <FootLink href={project.link}>{t("visitProject")}</FootLink>
            {project.github && <FootLink href={project.github}>GitHub</FootLink>}
          </>
        }
      >
        {project.metrics && (
          <Rows>
            {project.metrics.map((m) => (
              <Row key={m.label.en} as="span" name={localized(m.label, locale)} value={m.value} />
            ))}
          </Rows>
        )}
        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          {project.video && (
            <video src={project.video} controls playsInline preload="metadata" className="w-full rounded-md bg-[#EFEDEA] sm:col-span-2" />
          )}
          {project.images?.map((src) => (
            <Image key={src} src={src} alt="" width={1280} height={960} sizes="(max-width: 640px) 100vw, 314px" className="h-auto w-full rounded-md" />
          ))}
        </div>
      </Reading>
    </main>
  )
}
