import type { Metadata, Viewport } from "next"
import { setRequestLocale } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { WorkNav } from "@/components/inner-nav"
import { ROW_LINK, ROW_NAME, Thread } from "@/components/row"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbSchema } from "@/lib/schema"
import { buildAlternates, buildBreadcrumbs } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"
import { openSource } from "@/data/open-source"
import { localized } from "@/data/products"
import { ArrowOut } from "@/components/arrow-out"

export const viewport: Viewport = {
  themeColor: "#fafaf9",
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const title = "Open source"
  const description =
    locale === "es"
      ? "Lo que publico para que cualquiera lo use: templates, herramientas y automatizaciones con licencia MIT, en GitHub."
      : "What I publish for anyone to use: MIT-licensed templates, tools and automations, on GitHub."
  return {
    title,
    description,
    alternates: buildAlternates("/open-source", locale as Locale),
  }
}

/** Lo open source, un renglón por proyecto: el nombre, el hilo y el año. */
export default async function OpenSourcePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)

  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [{ key: "open-source", path: "/open-source" }]),
  )

  return (
    <main data-surface="light" className="min-h-screen bg-[#FAFAF9] text-[#12100E]">
      <JsonLd data={breadcrumbs} />
      <Navbar />
      <h1 className="sr-only">Open source</h1>
      <WorkNav current="open-source" />

      <div className="mx-auto max-w-[760px] px-3 pb-40 pt-4 md:pt-[8vh]">
        {openSource.map(({ title, what, href, date }) => (
          <a key={href} href={href} target="_blank" rel="noopener noreferrer" className={ROW_LINK}>
            <h2 className={ROW_NAME}>
              {title} <ArrowOut />
              {/* Sin mouse no hay dónde pasar por encima: ahí va abajo del nombre. */}
              <span className="mt-1 hidden text-small leading-[1.35] text-[#6B6560] [@media(hover:none)]:block">{localized(what, locale)}</span>
            </h2>
            <Thread date={date} label={date.slice(0, 4)}>
              {localized(what, locale)}
            </Thread>
          </a>
        ))}
      </div>
    </main>
  )
}
