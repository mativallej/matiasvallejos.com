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
import { getAllNotes, getAllConceptParams, getConceptsForNote } from "@/lib/notes"
import { getGitHubStats } from "@/lib/github"
import { getTeguMetrics } from "@/lib/tegu"
import { bip } from "@/data/bip"
import { repos } from "@/data/opensource"
import { Metric, Block } from "./metric"
import { CumulativeArea, OrderedBar, BarList } from "./charts"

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
        {/* El bloque que abre es el que se puede verificar desde afuera. */}
        <Block eyebrow="Tegu" title={t("teguTitle")}>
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
        <div className="mt-10">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#78716C]">
            {t("reachSeriesTitle")}
          </h3>
          {/* Una sola unidad en el eje: personas. Las impresiones por seguidor
              quedan arriba como número suelto porque son otra cosa. */}
          <BarList
            locale={locale}
            note={t("reachSeriesNote")}
            rows={[
              { label: t("reachTegu"), value: bip.teguRegisteredUsers.value },
              { label: t("reachX"), value: bip.reach.value.followers },
              { label: t("reachDocta"), value: bip.doctaValleyBuilders.value },
              { label: t("reachGithub"), value: github.followers },
            ].sort((a, b) => b.value - a.value)}
          />
        </div>

        <Block eyebrow="Open source" title={t("osTitle")} live>
          <Metric value={github.totalStars} label={t("stars")} locale={locale} />
          <Metric value={github.totalForks} label={t("forks")} locale={locale} />
          <Metric value={github.totalRepos} label={t("repos")} locale={locale} />
        </Block>

        <div className="mt-10">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#78716C]">
            {t("osSeriesTitle")}
          </h3>
          <OrderedBar
            locale={locale}
            segments={Object.entries(
              repos.reduce<Record<string, number>>((acc, r) => {
                acc[r.language] = (acc[r.language] ?? 0) + 1
                return acc
              }, {}),
            )
              .sort((a, b) => b[1] - a[1])
              .map(([label, value]) => ({ label, value }))}
          />
          <p className="mt-3 text-[12px] leading-relaxed text-[#57534E]">
            {t("osSeriesNote")}
          </p>
        </div>

        <Block eyebrow={isEs ? "Escritura" : "Writing"} title={t("writingTitle")} live>
          <Metric value={blog.posts} label={t("posts")} locale={locale} />
          <Metric value={blog.words} label={t("words")} locale={locale} />
          <Metric value={notes.length} label={t("notes")} locale={locale} />
          <Metric value={concepts.length} label={t("concepts")} locale={locale} />
        </Block>

        {/* El sitio midiéndose a sí mismo. Son números chicos y van igual: la página
            pierde el sentido si sólo muestra los que quedan bien. */}
        <Block eyebrow={isEs ? "Este sitio" : "This site"} title={t("searchTitle")}>
          <Metric
            value={bip.search.value.clicks}
            label={t("clicks")}
            measuredAt={bip.search.measuredAt}
            locale={locale}
          />
          <Metric
            value={bip.search.value.impressions}
            label={t("impressions")}
            measuredAt={bip.search.measuredAt}
            locale={locale}
          />
          <Metric
            value={bip.search.value.namePosition.toLocaleString(isEs ? "es-AR" : "en-US")}
            label={t("namePosition")}
            note={t("namePositionNote")}
            measuredAt={bip.search.measuredAt}
            locale={locale}
          />
        </Block>

        {writingSeries.length > 1 && (
          <div className="mt-10">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#78716C]">
              {t("writingSeriesTitle")}
            </h3>
            <CumulativeArea
              data={writingSeries}
              locale={locale}
              label={t("writingCurveLabel")}
            />
            <p className="mt-3 text-[12px] leading-relaxed text-[#57534E]">
              {t("writingSeriesNote")}
            </p>
          </div>
        )}

        <div className="mt-10">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#78716C]">
            {t("searchSeriesTitle")}
          </h3>
          <BarList
            locale={locale}
            note={t("searchSeriesNote")}
            rows={bip.searchSeries.value.map((m) => ({
              label: new Intl.DateTimeFormat(isEs ? "es-AR" : "en-US", {
                month: "long",
              }).format(new Date(Number(m.month.slice(0, 4)), Number(m.month.slice(5)) - 1)),
              value: m.impressions,
              sub: m.partial ? (isEs ? "· parcial" : "· partial") : undefined,
            }))}
          />
        </div>

        <div className="mt-10">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#78716C]">
            {t("conceptsTitle")}
          </h3>
          <BarList
            locale={locale}
            note={t("conceptsNote")}
            rows={notes
              .map((n) => ({ label: n.title, value: getConceptsForNote(n.slug).length }))
              .filter((r) => r.value > 0)
              .sort((a, b) => b.value - a.value)
              .slice(0, 8)}
          />
        </div>

        <section className="mt-14">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#78716C]">
            {isEs ? "Lo último" : "Latest"}
          </span>
          <ul className="mt-4 divide-y divide-[#292524] border-t border-[#292524]">
            {latest.map((item) => (
              <li key={item.slug}>
                <Link
                  href={item.slug}
                  className="group flex items-baseline justify-between gap-6 py-3.5"
                >
                  <span className="text-[15px] text-[#FAFAF9] transition-colors group-hover:text-[#FB923C]">
                    {item.title}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
                    {fmtDate(item.date)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-14 border-t border-[#292524] pt-5 text-[13px] leading-relaxed text-[#78716C]">
          {t("method")}
        </p>
      </div>

      <Footer />
    </main>
  )
}
