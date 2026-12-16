import type { Metadata } from "next"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { PageHeader } from "@/components/page-header"
import { Link } from "@/i18n/navigation"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbSchema } from "@/lib/schema"
import { buildAlternates, buildBreadcrumbs, metaDescription } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"
import { getAllPosts, getBlogStats } from "@/lib/blog"
import { getAllReflexiones } from "@/lib/reflexiones"
import { getAllNotes, getAllConceptParams } from "@/lib/notes"
import { getGitHubStats } from "@/lib/github"
import { getTeguMetrics } from "@/lib/tegu"
import { bip } from "@/data/bip"
import { repos } from "@/data/opensource"
import { Metric, Block } from "./metric"
import { CumulativeArea } from "./charts"
import { GitHubStatsBlock } from "@/components/github-card"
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

export default async function BuildingInPublicPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations("BuildingInPublic")
  const isEs = locale === "es"

  // Derivado: el repo, la API de Tegu y la de GitHub. Nadie los edita a mano.
  const [tegu, github] = await Promise.all([getTeguMetrics(), getGitHubStats()])
  const blog = getBlogStats()
  const reflexiones = getAllReflexiones()
  const notes = getAllNotes()
  const concepts = getAllConceptParams()

  // Lo último que escribí, derivado. No hay curaduría: si la pieza es nueva, está.
  const allPieces = [
    ...getAllPosts().map((p) => ({ date: p.date, title: p.title, href: `/${p.slug}` })),
    ...reflexiones.map((r) => ({
      date: r.date,
      title: r.title,
      href: `/reflexiones/${r.slug}`,
    })),
  ].sort((a, b) => (a.date < b.date ? -1 : 1))

  const latest = [
    ...getAllPosts().map((p) => ({ slug: `/${p.slug}`, title: p.title, date: p.date })),
    ...reflexiones.map((r) => ({
      slug: `/reflexiones/${r.slug}`,
      title: r.title,
      date: r.date,
    })),
  ]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 5)

  // Lo publicado por mes, derivado de las fechas del repo. Nada escrito a mano.
  const byMonth = new Map<string, number>()
  for (const d of [...getAllPosts(), ...reflexiones]) {
    const key = d.date.slice(0, 7)
    byMonth.set(key, (byMonth.get(key) ?? 0) + 1)
  }
  let running = 0
  const writingSeries = [...byMonth.entries()]
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([month, added]) => {
      running += added
      return { month, total: running, added }
    })

  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [
      { key: "blog", path: "/building-in-public", nameOverride: t("label") },
    ]),
  )

  const fmtDate = (iso: string) =>
    new Intl.DateTimeFormat(isEs ? "es-AR" : "en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso))

  return (
    <main className="min-h-screen bg-[#080706]">
      <Navbar />
      <JsonLd data={breadcrumbs} />

      <PageHeader
        label={t("label")}
        title={t("title")}
        description={t("description")}
      />

      <div className="mx-auto max-w-[1080px] px-4 pb-24 lg:px-8">
        <Block eyebrow="Tegu">
          <Metric
            value={bip.teguProfessionals.value}
            label={t("pros")}
            measuredAt={bip.teguProfessionals.measuredAt}
            locale={locale}
          />
          <Metric
            value={bip.teguRequests.value}
            label={t("requests")}
            measuredAt={bip.teguRequests.measuredAt}
            locale={locale}
          />
          <Metric
            value={bip.teguRegisteredUsers.value}
            label={t("registered")}
            measuredAt={bip.teguRegisteredUsers.measuredAt}
            locale={locale}
          />
        </Block>

        {/* La curva del 0 a hoy. Es el unico grafico que prueba el arco entero, y
            sale de la API publica: cualquiera lo puede rehacer. */}
        {tegu && tegu.cumulative.length > 1 && (
          <CumulativeArea
            data={tegu.cumulative}
            locale={locale}
            label={t("curveLabel")}
            projection
            projectionLabel={t("projectionLabel")}
            projectionNote={t("projectionNote")}
            measuredLabel={t("measuredLabel")}
            replayLabel={t("replayLabel")}
          />
        )}

        {/* Open source no es otra seccion: es un proyecto mas, full width, con sus
            numeros, sus repos y el CTA. */}
        <GitHubStatsBlock
          card
          eyebrow="Open source"
          blurb={t("osBlurb")}
          stars={github.totalStars}
          forks={github.totalForks}
          repos={github.totalRepos}
          followers={github.followers}
          locale={locale}
          labels={{
            stars: t("stars"),
            forks: t("forks"),
            repos: t("repos"),
            followers: t("ghFollowers"),
          }}
          items={[...repos]
            .sort((a, b) => b.stars - a.stars)
            .map((r) => ({ name: r.name, url: r.url, stars: r.stars }))}
          cta={t("osCta")}
          ctaHref="https://github.com/mativallej"
        />

        <section className="mt-14">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#78716C]">
            {isEs ? "Escritura" : "Writing"}
          </span>
          {/* Los titulos reales de lo ultimo publicado, tipeandose. El primero sale
              entero en el HTML: sin JS la frase esta igual. */}
          <div className="mt-3">
            <Typing
              items={latest.map((l) => ({ title: l.title, href: l.slug }))}
              prefix={t("typingPrefix")}
            />
          </div>

          {/* La curva propia de esta seccion. Antes vivia suelta mas abajo y la
              seccion repetia la grilla de Open source, que es lo que la hacia plana. */}
          {writingSeries.length > 1 && (
            <div className="mt-8">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#78716C]">
                {t("writingSeriesTitle")}
              </h3>
              <CumulativeArea
                data={writingSeries}
                locale={locale}
                label={t("writingCurveLabel")}
                pieces={allPieces}
              />
              <p className="mt-3 text-[12px] leading-relaxed text-[#57534E]">
                {t("writingSeriesNote")}
              </p>
            </div>
          )}


          {/* Los numeros en una linea, no en la grilla de cuatro: la grilla ya es
              el lenguaje de Open source y repetirla era lo que aplanaba la pagina. */}
          <ul className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#292524] pt-4">
            {[
              { v: blog.posts, l: t("posts") },
              { v: blog.words, l: t("words") },
              { v: notes.length, l: t("notes") },
              { v: concepts.length, l: t("concepts") },
            ].map((it) => (
              <li key={it.l} className="flex items-baseline gap-2">
                <span className="font-serif text-[22px] leading-none tabular-nums text-[#FAFAF9]">
                  {new Intl.NumberFormat(isEs ? "es-AR" : "en-US").format(it.v)}
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E]">
                  {it.l}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-16">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E]">
              {isEs ? "Lo último" : "Latest"}
            </h2>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#3D3935]/60 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E] transition-colors duration-200 hover:border-[#57534E] hover:text-white"
            >
              {isEs ? "ver todo" : "see all"} →
            </Link>
          </div>

          <div className="flex flex-col">
            {latest.map((item) => (
              <Link
                key={item.slug}
                href={item.slug}
                className="group relative flex cursor-pointer items-center justify-between gap-4 border-b border-[#3D3935] py-4"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute -bottom-px left-0 h-px w-full origin-left scale-x-0 bg-[#FB923C] transition-transform duration-300 ease-out group-hover:scale-x-100"
                />
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="truncate font-semibold text-white transition-colors duration-200 group-hover:text-[#FB923C]">
                    {item.title}
                  </span>
                  <span className="font-mono text-[11px] text-[#A8A29E]">
                    {fmtDate(item.date)}
                  </span>
                </div>
                <span className="ml-4 flex-shrink-0 text-[#A8A29E] transition-transform duration-200 group-hover:translate-x-1">
                  →
                </span>
              </Link>
            ))}
          </div>
        </section>


      </div>

      <Footer />
    </main>
  )
}
