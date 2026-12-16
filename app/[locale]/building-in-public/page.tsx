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
import { Metric, Block } from "./metric"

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
        {tegu && (
          <Block eyebrow="Tegu" title={t("teguTitle")} live>
            <Metric
              value={tegu.works}
              label={t("works")}
              note={
                tegu.lastWorkAt
                  ? `${isEs ? "el último" : "the last one"} ${fmtDate(tegu.lastWorkAt)}`
                  : undefined
              }
              locale={locale}
            />
            <Metric value={tegu.pros} label={t("pros")} locale={locale} />
            <Metric value={tegu.reviews} label={t("reviews")} locale={locale} />
            <Metric
              value={tegu.withComment}
              label={t("withProof")}
              note={t("withProofNote", { photo: tegu.withPhoto })}
              locale={locale}
            />
          </Block>
        )}

        <Block eyebrow={isEs ? "Alcance" : "Scale"} title={t("scaleTitle")}>
          <Metric
            value={bip.teguRegisteredUsers.value}
            label={t("registered")}
            measuredAt={bip.teguRegisteredUsers.measuredAt}
            locale={locale}
          />
          <Metric
            value={bip.doctaValleyBuilders.value}
            label={t("builders")}
            measuredAt={bip.doctaValleyBuilders.measuredAt}
            locale={locale}
          />
          <Metric
            value={bip.reach.value.impressionsPerFollower}
            label={t("impressionsPerFollower")}
            note={t("reachNote", { followers: bip.reach.value.followers })}
            measuredAt={bip.reach.measuredAt}
            locale={locale}
          />
          <Metric value={github.followers} label={t("ghFollowers")} locale={locale} />
        </Block>

        <Block eyebrow="Open source" title={t("osTitle")} live>
          <Metric value={github.totalStars} label={t("stars")} locale={locale} />
          <Metric value={github.totalForks} label={t("forks")} locale={locale} />
          <Metric value={github.totalRepos} label={t("repos")} locale={locale} />
        </Block>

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

        <section className="mt-14">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#78716C]">
            {isEs ? "Lo último" : "Latest"}
          </span>
          <h2 className="mt-1 font-serif text-[22px] md:text-[26px] text-[#FAFAF9]">
            {t("latestTitle")}
          </h2>
          <ul className="mt-6 divide-y divide-[#292524] border-t border-[#292524]">
            {latest.map((item) => (
              <li key={item.slug}>
                <Link
                  href={item.slug}
                  className="flex items-baseline justify-between gap-6 py-3.5 text-[15px] text-[#D6D3D1] transition-colors hover:text-[#FAFAF9]"
                >
                  <span>{item.title}</span>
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
