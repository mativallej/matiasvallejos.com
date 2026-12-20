import type { Metadata } from "next"
import Image from "next/image"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Link } from "@/i18n/navigation"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbSchema } from "@/lib/schema"
import { buildAlternates, buildBreadcrumbs, metaDescription } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"
import { getBipSnapshot } from "@/lib/bip-snapshot"
import {
  Glyph,
  LineKey,
  Logo,
  Num,
  StaleMark,
  StatCard,
  type CardLabels,
} from "@/components/bip/stat-card"
import { ShareCard, type ShareLabels } from "@/components/bip/share-card"
import { Stories } from "@/components/bip/stories"
import {
  CountUp,
  LiveAuditorium,
  LiveBook,
  LiveFollowers,
  LiveReach,
  LiveRepoSky,
  LiveSparkline,
  PlayButton,
} from "@/components/bip/live"
import { project } from "@/lib/projection"
import { ICON_PATHS } from "@/components/bip/viz"
import type { StageData } from "@/components/bip/stage3d"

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

/* ─────────────────────────────── piezas de una historia ─────────────────────────────── */

/**
 * Una historia en el teléfono; en desktop, una sección de la página con el texto de un
 * lado y la escena del otro (`flip` los invierte, para que la página alterne).
 */
function Story({
  id,
  label,
  flip,
  cover,
  children,
}: {
  id: string
  label: string
  flip?: boolean
  /** La portada: sin columnas, y ella misma es el escenario del fondo. */
  cover?: boolean
  children: React.ReactNode
}) {
  const desk = cover
    ? "md:pb-16 md:pt-10"
    : `md:min-h-[480px] md:justify-center md:border-t md:border-[#292524] md:py-16 ${flip ? "md:pl-[54%]" : "md:pr-[54%]"}`
  return (
    <section
      id={id}
      role="group"
      aria-roledescription="slide"
      aria-label={label}
      {...(cover ? { "data-stage": "", "data-scene": "dust" } : {})}
      className={`relative flex h-full w-full flex-[0_0_100%] snap-start snap-always scroll-mt-12 flex-col px-5 pb-5 pt-9 md:h-auto md:px-0 ${desk}`}
    >
      {children}
    </section>
  )
}

function Head({ icon, name, aside }: { icon: React.ReactNode; name: string; aside?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <h2 className="font-mono text-[12px] uppercase tracking-[0.1em] text-[#D6D3D1]">{name}</h2>
      {aside && <span className="ml-auto">{aside}</span>}
    </div>
  )
}

function Big({
  children,
  label,
  action,
}: {
  children: React.ReactNode
  label: string
  /** Al lado del número: el play que repite la historia. */
  action?: React.ReactNode
}) {
  return (
    <>
      <div className="mt-6 flex items-center gap-4 md:mt-10">
        <div className="font-serif text-[80px] leading-[0.85] tabular-nums text-[#FAFAF9] md:text-[104px]">
          {children}
        </div>
        {action}
      </div>
      <p className="mt-3 font-mono text-[12px] uppercase tracking-[0.08em] text-[#A8A29E]">{label}</p>
    </>
  )
}

/**
 * El hueco donde se dibuja la escena 3D (ver `stage3d.ts`). Sin 3D, muestra el gráfico
 * SVG. En el teléfono va entre el número y los datos; en desktop, al costado.
 */
function Stage({ scene, flip, children }: { scene: string; flip?: boolean; children: React.ReactNode }) {
  return (
    <div
      data-stage
      data-scene={scene}
      className={`relative my-4 flex min-h-0 flex-1 items-center justify-center md:absolute md:inset-y-6 md:my-0 md:w-1/2 ${flip ? "md:left-0" : "md:right-0"}`}
    >
      <div className="story-svg w-full">{children}</div>
    </div>
  )
}

function Facts({ children }: { children: React.ReactNode }) {
  return <ul className="space-y-1 font-mono text-[13px] leading-snug text-[#A8A29E] md:mt-6">{children}</ul>
}

const moreClass =
  "mt-4 md:mt-8 inline-flex items-center gap-1.5 self-start rounded-full border border-[#3D3935] px-3.5 py-2 font-mono text-[12px] uppercase tracking-[0.08em] text-[#D6D3D1] transition-colors hover:border-[#FB923C] hover:text-[#FB923C]"

/**
 * /building-in-public — Matías construyendo en público, no Tegu: stories en el
 * teléfono, una página en desktop.
 *
 * La portada es la card: los cuatro frentes con su número, que es también lo que se
 * comparte como imagen. Después, un frente por historia (o por sección), con su escena
 * 3D y sus números en vivo; y al final, la card para compartir.
 *
 * Todo el texto está en el HTML que manda el servidor, con los números finales: las
 * stories y el 3D son presentación.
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
  const nf = new Intl.NumberFormat(isEs ? "es-AR" : "en-US")

  const data = await getBipSnapshot()
  const { tegu, docta, github, writing, x } = data
  const thisMonth = writing.monthly.at(-1)?.added ?? 0
  const repos = github.byRepo.slice(0, 6)

  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [
      { key: "blog", path: "/building-in-public", nameOverride: t("label") },
    ]),
  )

  const cardLabels: CardLabels = {
    registered: t("registered"),
    jobs: t("jobs"),
    builders: t("buildersShort"),
    stars: t("stars"),
    repos: t("repos"),
    pieces: t("pieces"),
    thisMonth: t("thisMonth"),
    stale: t("stale"),
    writing: t("writing"),
    views: t("views"),
    followers: t("xFollowers"),
  }
  const shareLabels: ShareLabels = {
    share: t("share"),
    shareTitle: t("shareTitle"),
    story: t("story"),
    post: t("post"),
    download: t("download"),
    close: t("close"),
    preparing: t("preparing"),
    shareError: t("shareError"),
  }

  const ym = data.asOf.slice(0, 7)
  // El play de Tegu: la curva sigue al ritmo de los últimos tres meses cerrados.
  const ahead = project(tegu.cumulative, 6)
  const aheadEnd = ahead.at(-1)
  const aheadLabel = aheadEnd
    ? t("aheadLabel", {
        n: nf.format(aheadEnd.total),
        month: new Intl.DateTimeFormat(isEs ? "es-AR" : "en-US", { month: "short", year: "numeric", timeZone: "UTC" })
          .format(new Date(`${aheadEnd.month}-01T00:00:00Z`))
          .replace(".", ""),
      })
    : ""
  const stage: StageData = {
    tegu: tegu.cumulative.length > 1 ? tegu.cumulative.map((p) => p.total) : tegu.spark,
    builders: docta.builders,
    repos: github.repos,
    starred: github.byRepo.map((r) => r.stars),
    names: repos.slice(0, 4).map((r) => r.name),
    pages: writing.all.map((p) => ({ title: p.title, fresh: p.date.slice(0, 7) === ym })),
    card: `/api/bip-card/${locale}/story`,
    ahead: ahead.map((p) => p.total),
    aheadLabel,
    views: x.views,
    topPost: x.topPost,
    followers: x.followers,
    face: "/images/me-face.webp",
  }

  const TOTAL = 8
  const slide = (n: number) => t("slideOf", { n, total: TOTAL })
  const box = { width: 320, height: 190, fluid: true } as const

  return (
    <main className="min-h-screen bg-[#080706]">
      <Navbar />
      <JsonLd data={breadcrumbs} />

      <Stories
        durations={[9000, 11000, 10000, 10000, 11000, 9000, 9000, 0]}
        stage={stage}
        labels={{ region: t("region"), pause: t("pause"), play: t("play") }}
      >
        {/* 1 · La card: todo en una pantalla. Cada tile abre su historia. */}
        <Story id="card" cover label={slide(1)}>
          <header className="flex items-center gap-3">
            <Image src="/images/me-face.webp" alt="" width={36} height={36} className="rounded-full" />
            <div className="min-w-0 flex-1">
              <p className="font-serif text-[18px] leading-tight text-[#FAFAF9]">Matias Vallejos</p>
              <h1 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E]">
                {t("label")}
              </h1>
            </div>
            <ShareCard locale={locale} labels={shareLabels} />
          </header>
          <div className="mt-4 flex min-h-0 flex-1 flex-col justify-center">
            <StatCard data={data} locale={locale} labels={cardLabels} />
          </div>
        </Story>

        {/* 2 · Tegu */}
        <Story id="tegu" label={slide(2)}>
          <Head
            icon={<Logo src="/images/projects/tegu/logo-green.webp" />}
            name="Tegu"
            aside={<StaleMark stamp={tegu.stamp} labels={cardLabels} />}
          />
          <Big
            label={t("registered")}
            action={ahead.length ? <PlayButton id="tegu" label={t("project")} /> : null}
          >
            <CountUp value={tegu.users} locale={locale} />
          </Big>
          <Stage scene="tegu">
            {tegu.spark.length > 1 && (
              <LiveSparkline
                values={tegu.spark}
                ahead={ahead.map((p) => p.total)}
                label={`${t("curveLabel")}: ${tegu.jobs ?? ""}`}
                replay="tegu"
                {...box}
              />
            )}
          </Stage>
          <Facts>
            {tegu.jobs !== null && (
              <li className="flex items-center gap-2">
                <LineKey />
                <span>
                  <Num>{nf.format(tegu.jobs)}</Num> {t("jobs")}
                </span>
              </li>
            )}
            <li>
              <Num>{nf.format(tegu.pros)}</Num> {t("pros")} · <Num>{nf.format(tegu.requests)}</Num>{" "}
              {t("requests")}
            </li>
          </Facts>
          <Link href="/case-study/tegu" className={moreClass}>
            {t("caseCta")} →
          </Link>
        </Story>

        {/* 3 · Docta Valley: el auditorio. */}
        <Story id="docta-valley" flip label={slide(3)}>
          <Head
            icon={<Logo src="/images/projects/docta-valley/logo.jpg" />}
            name="Docta Valley"
            aside={<StaleMark stamp={docta.stamp} labels={cardLabels} />}
          />
          <Big label={t("buildersShort")}>
            <CountUp value={docta.builders} locale={locale} />
          </Big>
          <Stage scene="docta" flip>
            <LiveAuditorium
              count={docta.builders}
              per={10}
              label={`${nf.format(docta.builders)} ${t("buildersShort")}`}
              {...box}
            />
          </Stage>
          <Link href="/case-study/docta-valley" className={moreClass}>
            {t("caseCta")} →
          </Link>
        </Story>

        {/* 4 · Open source: mi GitHub como un cielo, una estrella por repo. */}
        <Story id="open-source" label={slide(4)}>
          <Head icon={<Glyph d={ICON_PATHS.github} />} name="Open source" />
          <Big label={t("stars")}>
            <CountUp value={github.stars} locale={locale} />
          </Big>
          <Stage scene="sky">
            <LiveRepoSky
              total={github.repos}
              starred={github.byRepo.map((r) => r.stars)}
              names={repos.slice(0, 4).map((r) => r.name)}
              titles={repos.map((r) => `${r.name} · ${r.stars} ★`)}
              label={`${nf.format(github.repos)} ${t("repos")}: ${repos.map((r) => `${r.name} ${r.stars} ★`).join(", ")}`}
              {...box}
            />
          </Stage>
          <Facts>
            <li>
              <Num>{nf.format(github.repos)}</Num> {t("repos")} · <Num>{nf.format(github.forks)}</Num>{" "}
              {t("forks")} · <Num>{nf.format(github.followers)}</Num> {t("followers")}
            </li>
          </Facts>
          <a href="https://github.com/mativallej" target="_blank" rel="noopener noreferrer" className={moreClass}>
            {t("osCta")} ↗
          </a>
        </Story>

        {/* 5 · Escritura: el libro, una página por pieza. */}
        <Story id="writing" flip label={slide(5)}>
          <Head icon={<Glyph d={ICON_PATHS.pen} />} name={t("writing")} />
          <Big label={t("pieces")}>
            <CountUp value={writing.pieces} locale={locale} />
          </Big>
          <Stage scene="book" flip>
            <LiveBook
              count={writing.pieces}
              highlight={thisMonth}
              titles={writing.all.map((p) => p.title)}
              label={`${nf.format(writing.pieces)} ${t("pieces")}, ${thisMonth} ${t("thisMonth")}`}
              {...box}
            />
          </Stage>
          <Facts>
            <li className="flex items-center gap-2">
              <LineKey />
              <span>
                <Num>{nf.format(thisMonth)}</Num> {t("thisMonth")}
              </span>
            </li>
            <li>
              <Num>{nf.format(writing.words)}</Num> {t("words")}
            </li>
            <li>
              <Num>{nf.format(writing.books)}</Num> {t("notes")} · <Num>{nf.format(writing.concepts)}</Num>{" "}
              {t("concepts")}
            </li>
          </Facts>
          <Link href="/blog" className={moreClass}>
            {t("readCta")} →
          </Link>
        </Story>

        {/* 6 · X: las visualizaciones. Un punto cada 50.000; los naranjas, el post récord. */}
        <Story id="views" label={slide(6)}>
          <Head icon={<Glyph d={ICON_PATHS.x} />} name="@mativallej_" aside={<StaleMark stamp={x.stamp} labels={cardLabels} />} />
          <Big label={t("views")}>
            <CountUp value={x.views} locale={locale} compact prefix="+" />
          </Big>
          <Stage scene="views">
            <LiveReach
              views={x.views}
              top={x.topPost}
              label={`+${nf.format(x.views)} ${t("views")}`}
              {...box}
            />
          </Stage>
          <Facts>
            <li className="flex items-center gap-2">
              <LineKey />
              <span>
                <Num>{nf.format(x.topPost)}</Num> {t("topPost")}
              </span>
            </li>
          </Facts>
          <a href="https://x.com/mativallej_" target="_blank" rel="noopener noreferrer" className={moreClass}>
            {t("xCta")} ↗
          </a>
        </Story>

        {/* 7 · X: los seguidores, en órbita alrededor de la cara. Un punto cada 50. */}
        <Story id="followers" flip label={slide(7)}>
          <Head icon={<Glyph d={ICON_PATHS.x} />} name="@mativallej_" aside={<StaleMark stamp={x.stamp} labels={cardLabels} />} />
          <Big label={t("xFollowers")}>
            <CountUp value={x.followers} locale={locale} />
          </Big>
          <Stage scene="followers" flip>
            <LiveFollowers
              count={x.followers}
              face="/images/me-face.webp"
              label={`${nf.format(x.followers)} ${t("xFollowers")}`}
              {...box}
            />
          </Stage>
          <a href="https://x.com/mativallej_" target="_blank" rel="noopener noreferrer" className={moreClass}>
            {t("xCta")} ↗
          </a>
        </Story>

        {/* 8 · El cierre: la card como imagen. */}
        <Story id="share" label={slide(8)}>
          <Head
            icon={<Image src="/images/me-face.webp" alt="" width={16} height={16} className="rounded-full" />}
            name="Matias Vallejos"
          />
          <Stage scene="card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/bip-card/${locale}/story`}
              alt={t("shareTitle")}
              loading="lazy"
              width={1080}
              height={1920}
              className="mx-auto h-auto max-h-[48svh] w-auto rounded-xl border border-[#3D3935]/60"
            />
          </Stage>
          <ShareCard locale={locale} labels={shareLabels} variant="cta" />
        </Story>
      </Stories>

      <Footer />
    </main>
  )
}
