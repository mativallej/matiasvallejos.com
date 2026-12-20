import Image from "next/image"
import { Link } from "@/i18n/navigation"
import { type BipSnapshot, type Stamp } from "@/lib/bip-snapshot"
import { ICON_PATHS, VIZ } from "./viz"
import { CountUp, LiveAuditorium, LiveBook, LiveFollowers, LiveReach, LiveRepoSky, LiveSparkline } from "./live"

/**
 * La portada de las stories de /building-in-public: todo lo que hago, en seis
 * tiles. Cada tile abre su historia.
 *
 * **Matías, no Tegu.** Tegu es un producto entre otros: los seis tiles pesan lo
 * mismo — dos productos, el código abierto, la escritura y X (visualizaciones y
 * seguidores) — y cada uno lleva su número y su forma. Nada más: el detalle está en
 * su historia. Entra entero en un teléfono sin scrollear.
 *
 * Es también lo que se comparte: la imagen de `/api/bip-card` dibuja estos mismos
 * seis tiles, con los mismos gráficos (`./viz`), a partir del mismo snapshot.
 */

export type CardLabels = {
  registered: string
  jobs: string
  builders: string
  stars: string
  repos: string
  pieces: string
  thisMonth: string
  stale: string
  writing: string
  views: string
  followers: string
}

const nfFor = (locale: string) => new Intl.NumberFormat(locale === "es" ? "es-AR" : "en-US")

/**
 * Un número cargado a mano que pasó los 45 días sin medirse se marca: no se muestra
 * como si fuera de hoy. Mientras está al día no dice nada (la fecha está en
 * `src/data/bip.ts`).
 */
export function StaleMark({ stamp, labels }: { stamp?: Stamp; labels: Pick<CardLabels, "stale"> }) {
  if (!stamp?.stale) return null
  return <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#B45309]">{labels.stale}</span>
}

function Tile({
  name,
  icon,
  href,
  value,
  label,
  viz,
  stamp,
  labels,
  delay,
}: {
  name: string
  icon: React.ReactNode
  href: string
  value: React.ReactNode
  label: string
  viz: React.ReactNode
  stamp?: Stamp
  labels: CardLabels
  delay: number
}) {
  const internal = href.startsWith("/")
  const className =
    "gh-stat group flex min-w-0 flex-col rounded-2xl border border-[#3D3935]/60 bg-[#0C0A09] p-3 transition-colors duration-200 hover:border-[#57534E] md:p-4"
  const body = (
    <>
      <div className="flex items-center gap-1.5">
        {icon}
        <span className="truncate font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E]">
          {name}
        </span>
        <span
          aria-hidden
          className="ml-auto text-[12px] leading-none text-[#57534E] transition-colors group-hover:text-[#FB923C]"
        >
          {internal ? "↗" : "→"}
        </span>
      </div>
      <div className="mt-2 font-serif text-[30px] leading-none tabular-nums text-[#FAFAF9] md:text-[40px]">
        {value}
      </div>
      <div className="mt-1.5 font-mono text-[11px] uppercase leading-tight tracking-[0.06em] text-[#A8A29E]">
        {label}
      </div>
      <div className="mt-2.5 flex flex-1 items-end">{viz}</div>
      <StaleMark stamp={stamp} labels={labels} />
    </>
  )
  const style = { animationDelay: `${delay}ms` }
  return internal ? (
    <Link href={href} className={className} style={style}>
      {body}
    </Link>
  ) : (
    <a href={href} className={className} style={style}>
      {body}
    </a>
  )
}

export function Num({ children }: { children: React.ReactNode }) {
  return <span className="tabular-nums text-[#FAFAF9]">{children}</span>
}

export function Glyph({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden className="flex-shrink-0 fill-[#A8A29E]">
      <path d={d} />
    </svg>
  )
}

export function Logo({ src }: { src: string }) {
  return (
    <Image src={src} alt="" width={14} height={14} className="h-3.5 w-3.5 flex-shrink-0 rounded-[3px]" />
  )
}

/** La clave de línea (—) que une un renglón de texto con la marca naranja del gráfico. */
export function LineKey() {
  return (
    <svg width="10" height="2" aria-hidden className="flex-shrink-0">
      <line x1="0" y1="1" x2="10" y2="1" stroke={VIZ.accent} strokeWidth="2" />
    </svg>
  )
}

export function StatCard({ data, locale, labels }: { data: BipSnapshot; locale: string; labels: CardLabels }) {
  const nf = nfFor(locale)
  const { tegu, docta, github, writing, x } = data
  const vizBox = { width: 160, height: 46, fluid: true } as const
  const repos = github.byRepo.slice(0, 6)
  const thisMonth = writing.monthly.at(-1)?.added ?? 0

  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3">
      <Tile
        name="Tegu"
        icon={<Logo src="/images/projects/tegu/logo-green.webp" />}
        href="#tegu"
        value={<CountUp value={tegu.users} locale={locale} />}
        label={labels.registered}
        viz={
          tegu.spark.length > 1 ? (
            <LiveSparkline values={tegu.spark} label={`${labels.jobs}: ${tegu.jobs ?? ""}`} {...vizBox} />
          ) : null
        }
        stamp={tegu.stamp}
        labels={labels}
        delay={0}
      />
      <Tile
        name="Docta Valley"
        icon={<Logo src="/images/projects/docta-valley/logo.jpg" />}
        href="#docta-valley"
        value={<CountUp value={docta.builders} locale={locale} delay={70} />}
        label={labels.builders}
        viz={
          <LiveAuditorium
            count={docta.builders}
            per={10}
            label={`${nf.format(docta.builders)} ${labels.builders}`}
            {...vizBox}
          />
        }
        stamp={docta.stamp}
        labels={labels}
        delay={70}
      />
      <Tile
        name="Open source"
        icon={<Glyph d={ICON_PATHS.github} />}
        href="#open-source"
        value={<CountUp value={github.stars} locale={locale} delay={140} />}
        label={labels.stars}
        viz={
          <LiveRepoSky
            total={github.repos}
            starred={github.byRepo.map((r) => r.stars)}
            titles={repos.map((r) => `${r.name} · ${r.stars} ★`)}
            label={`${nf.format(github.repos)} ${labels.repos}: ${repos.map((r) => `${r.name} ${r.stars} ★`).join(", ")}`}
            {...vizBox}
          />
        }
        labels={labels}
        delay={140}
      />
      <Tile
        name={labels.writing}
        icon={<Glyph d={ICON_PATHS.pen} />}
        href="#writing"
        value={<CountUp value={writing.pieces} locale={locale} delay={210} />}
        label={labels.pieces}
        viz={
          <LiveBook
            count={writing.pieces}
            highlight={thisMonth}
            titles={writing.all.map((p) => p.title)}
            label={`${nf.format(writing.pieces)} ${labels.pieces}, ${thisMonth} ${labels.thisMonth}`}
            {...vizBox}
          />
        }
        labels={labels}
        delay={210}
      />
      <Tile
        name="@mativallej_"
        icon={<Glyph d={ICON_PATHS.x} />}
        href="#views"
        value={<CountUp value={x.views} locale={locale} delay={280} compact prefix="+" />}
        label={labels.views}
        viz={<LiveReach views={x.views} top={x.topPost} label={`+${nf.format(x.views)} ${labels.views}`} {...vizBox} />}
        stamp={x.stamp}
        labels={labels}
        delay={280}
      />
      <Tile
        name="@mativallej_"
        icon={<Glyph d={ICON_PATHS.x} />}
        href="#followers"
        value={<CountUp value={x.followers} locale={locale} delay={350} />}
        label={labels.followers}
        viz={
          <LiveFollowers
            count={x.followers}
            face="/images/me-face.webp"
            label={`${nf.format(x.followers)} ${labels.followers}`}
            {...vizBox}
          />
        }
        stamp={x.stamp}
        labels={labels}
        delay={350}
      />
    </div>
  )
}
