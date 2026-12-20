import type { Metadata } from "next"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Link } from "@/i18n/navigation"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbSchema } from "@/lib/schema"
import { buildAlternates, buildBreadcrumbs, metaDescription } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"
import { getBipSnapshot } from "@/lib/bip-snapshot"
import { StatCard } from "@/components/bip/stat-card"
import { ShareCard } from "@/components/bip/share-card"
import { CumulativeArea, BarList } from "./charts"
import { Typing } from "@/components/typing"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "BuildingInPublic" })
  const title = t("title")
  const description = metaDescription(t("description"))
  return {
    title,
    description,
    alternates: buildAlternates("/building-in-public", locale as Locale),
    openGraph: { title, description, type: "website" },
  }
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-mono text-[12px] uppercase tracking-[0.08em] text-[#A8A29E]">{children}</h2>
  )
}

/**
 * /building-in-public — Matías construyendo en público, no Tegu.
 *
 * **La primera pantalla es la card**: los cuatro frentes (Tegu, Docta Valley, open
 * source, escritura) con su número y su forma, y el botón para compartirla como
 * imagen. Todo entra en un teléfono sin scrollear.
 *
 * **Abajo, solo gráficos.** El detalle de cada tile — la curva de Tegu, la de lo
 * publicado, los repos — sin párrafos que expliquen lo que el gráfico ya dice.
 */
export default async function BuildingInPublicPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations("BuildingInPublic")
  const isEs = locale === "es"

  const data = await getBipSnapshot()
  const { tegu, github, writing } = data

  const latest = [...writing.all].reverse().slice(0, 3)

  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [
      { key: "blog", path: "/building-in-public", nameOverride: t("label") },
    ]),
  )

  const fmtDate = (iso: string, opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(isEs ? "es-AR" : "en-US", { ...opts, timeZone: "UTC" })
      .format(new Date(iso))
      .replace(".", "")

  return (
    <main className="min-h-screen bg-[#080706]">
      <Navbar />
      <JsonLd data={breadcrumbs} />

      <div className="mx-auto max-w-[1080px] px-4 pb-24 lg:px-8">
        {/* ─── Primera pantalla: la card ─── */}
        {/* Sin título grande: la card ya dice qué es. El h1 es el eyebrow. */}
        <header className="flex items-center justify-between gap-3 pt-5 md:pt-12">
          <h1 className="min-w-0 font-mono text-[12px] uppercase tracking-[0.06em] text-[#A8A29E]">
            {t("label")}
            <span className="whitespace-nowrap text-[#8A857F]"> · {fmtDate(data.asOf, { month: "short", year: "numeric" })}</span>
          </h1>
          <ShareCard
            locale={locale}
            labels={{
              share: t("share"),
              shareTitle: t("shareTitle"),
              story: t("story"),
              post: t("post"),
              download: t("download"),
              close: t("close"),
              preparing: t("preparing"),
              shareError: t("shareError"),
            }}
          />
        </header>

        <div className="mt-4 md:mt-6">
          <StatCard
            data={data}
            locale={locale}
            labels={{
              registered: t("registered"),
              pros: t("pros"),
              requests: t("requests"),
              jobs: t("jobs"),
              builders: t("buildersShort"),
              perDot: t("perDot"),
              stars: t("stars"),
              repos: t("repos"),
              forks: t("forks"),
              followers: t("followers"),
              pieces: t("pieces"),
              words: t("words"),
              books: t("notes"),
              concepts: t("concepts"),
              live: t("live"),
              measured: t("measuredLabel"),
              stale: t("stale"),
              writing: t("writing"),
              thisMonth: t("thisMonth"),
              branchLegend: t("branchLegend"),
            }}
          />
        </div>

        {/* ─── El detalle de cada tile, en gráficos ─── */}
        <div className="mt-16 grid gap-14 md:mt-20 md:grid-cols-2 md:gap-x-10">
          {/* La curva del 0 a hoy. Sale de la API pública: cualquiera la puede rehacer. */}
          {tegu.cumulative.length > 1 && (
            <section id="tegu" className="scroll-mt-20">
              <Eyebrow>Tegu</Eyebrow>
              <CumulativeArea
                data={tegu.cumulative}
                locale={locale}
                label={t("curveLabel")}
                projection
                projectionLabel={t("projectionLabel")}
                measuredLabel={t("measuredLabel")}
                replayLabel={t("replayLabel")}
              />
            </section>
          )}

          {writing.cumulative.length > 1 && (
            <section id="writing" className="scroll-mt-20">
              <Eyebrow>{t("writing")}</Eyebrow>
              {/* Los títulos reales de lo último publicado, tipeándose. El primero sale
                  entero en el HTML: sin JS la frase está igual. */}
              <div className="mt-3">
                <Typing items={[...writing.all].reverse().slice(0, 5).map((p) => ({ title: p.title, href: p.href }))} />
              </div>
              <CumulativeArea
                data={writing.cumulative}
                locale={locale}
                label={t("pieces")}
                pieces={writing.all}
              />
            </section>
          )}

          <section id="open-source" className="scroll-mt-20">
            <div className="flex items-center justify-between gap-4">
              <Eyebrow>Open source · {t("starsByRepo")}</Eyebrow>
              <a
                href="https://github.com/mativallej"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[12px] uppercase tracking-[0.08em] text-[#A8A29E] transition-colors hover:text-[#FB923C]"
              >
                {t("osCta")} →
              </a>
            </div>
            <BarList
              rows={github.byRepo.slice(0, 6).map((r) => ({ label: r.name, value: r.stars }))}
              locale={locale}
            />
          </section>

          <section>
            <div className="flex items-center justify-between gap-4">
              <Eyebrow>{isEs ? "Lo último" : "Latest"}</Eyebrow>
              <Link
                href="/blog"
                className="font-mono text-[12px] uppercase tracking-[0.08em] text-[#A8A29E] transition-colors hover:text-[#FB923C]"
              >
                {isEs ? "ver todo" : "see all"} →
              </Link>
            </div>
            <div className="mt-4 flex flex-col">
              {latest.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group relative flex items-center justify-between gap-4 border-b border-[#292524] py-3"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[15px] text-[#FAFAF9] transition-colors duration-200 group-hover:text-[#FB923C]">
                      {item.title}
                    </span>
                    <span className="font-mono text-[12px] text-[#8A857F]">
                      {fmtDate(item.date, { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                  </span>
                  <span className="flex-shrink-0 text-[#A8A29E] transition-transform duration-200 group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>

      <Footer />
    </main>
  )
}
