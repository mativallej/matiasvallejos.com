import Image from "next/image"
import { Link } from "@/i18n/navigation"
import { formatStamp, type BipSnapshot, type Stamp } from "@/lib/bip-snapshot"
import { Columns, ICON_PATHS, Sparkline, UnitDots, VIZ } from "./viz"

/**
 * La primera pantalla de /building-in-public: todo lo que hago, en cuatro tiles.
 *
 * **Matías, no Tegu.** Tegu es un producto entre otros: los cuatro tiles pesan lo
 * mismo — dos productos, el código abierto y la escritura — y cada uno lleva su
 * número, su forma y de dónde sale. Entra entero en un teléfono sin scrollear.
 *
 * Es también lo que se comparte: la imagen de `/api/bip-card` dibuja estos mismos
 * cuatro tiles, con los mismos gráficos (`./viz`), a partir del mismo snapshot.
 */

export type CardLabels = {
  registered: string
  pros: string
  requests: string
  jobs: string
  builders: string
  perDot: string
  stars: string
  repos: string
  forks: string
  followers: string
  pieces: string
  words: string
  books: string
  concepts: string
  live: string
  measured: string
  stale: string
  writing: string
}

const nfFor = (locale: string) => new Intl.NumberFormat(locale === "es" ? "es-AR" : "en-US")

function monthTitle(month: string, locale: string) {
  const [y, m] = month.split("-").map(Number)
  return new Intl.DateTimeFormat(locale === "es" ? "es-AR" : "en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, 1)))
}

function StampLine({
  stamp,
  locale,
  labels,
}: {
  stamp?: Stamp
  locale: string
  labels: CardLabels
}) {
  // Derivado: se recalcula solo. Mostrarle una fecha fija mentiría sobre cómo se obtuvo.
  if (!stamp) {
    return (
      <span className="flex items-center gap-1.5 text-[#8A857F]">
        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#A3B86C]" />
        {labels.live}
      </span>
    )
  }
  // Manual: lleva su fecha, y pasados 45 días se marca — no se esconde.
  return (
    <span className={stamp.stale ? "text-[#B45309]" : "text-[#8A857F]"}>
      {labels.measured} {formatStamp(stamp.dates, locale)}
      {stamp.stale && ` · ${labels.stale}`}
    </span>
  )
}

function Tile({
  name,
  icon,
  href,
  value,
  label,
  viz,
  lines,
  stamp,
  locale,
  labels,
  delay,
}: {
  name: string
  icon: React.ReactNode
  href: string
  value: string
  label: string
  viz: React.ReactNode
  lines: React.ReactNode[]
  stamp?: Stamp
  locale: string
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
          {internal ? "↗" : "↓"}
        </span>
      </div>
      <div className="mt-2.5 font-serif text-[32px] leading-none tabular-nums text-[#FAFAF9] md:text-[40px]">
        {value}
      </div>
      <div className="mt-1.5 font-mono text-[11px] uppercase leading-tight tracking-[0.06em] text-[#A8A29E]">
        {label}
      </div>
      <div className="mt-3 flex flex-1 items-end">{viz}</div>
      <ul className="mt-2.5 space-y-0.5 font-mono text-[12px] leading-snug text-[#A8A29E]">
        {lines.map((l, i) => (
          <li key={i}>{l}</li>
        ))}
      </ul>
      <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.06em]">
        <StampLine stamp={stamp} locale={locale} labels={labels} />
      </div>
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

function Num({ children }: { children: React.ReactNode }) {
  return <span className="tabular-nums text-[#FAFAF9]">{children}</span>
}


function Glyph({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden className="flex-shrink-0 fill-[#A8A29E]">
      <path d={d} />
    </svg>
  )
}

function Logo({ src }: { src: string }) {
  return (
    <Image src={src} alt="" width={14} height={14} className="h-3.5 w-3.5 flex-shrink-0 rounded-[3px]" />
  )
}

export function StatCard({
  data,
  locale,
  labels,
}: {
  data: BipSnapshot
  locale: string
  labels: CardLabels
}) {
  const nf = nfFor(locale)
  const { tegu, docta, github, writing } = data
  const vizBox = { width: 160, height: 40, fluid: true, animate: true } as const

  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
      <Tile
        name="Tegu"
        icon={<Logo src="/images/projects/tegu/logo-green.webp" />}
        href="#tegu"
        value={nf.format(tegu.users)}
        label={labels.registered}
        viz={
          tegu.spark.length > 1 ? (
            <Sparkline values={tegu.spark} label={`${labels.jobs}: ${tegu.jobs ?? ""}`} {...vizBox} />
          ) : null
        }
        lines={[
          ...(tegu.jobs !== null
            ? [
                <span key="j" className="flex items-center gap-1.5">
                  <svg width="10" height="2" aria-hidden>
                    <line x1="0" y1="1" x2="10" y2="1" stroke={VIZ.accent} strokeWidth="2" />
                  </svg>
                  <span>
                    <Num>{nf.format(tegu.jobs)}</Num> {labels.jobs}
                  </span>
                </span>,
              ]
            : []),
          <span key="p">
            <Num>{nf.format(tegu.pros)}</Num> {labels.pros}
          </span>,
          <span key="q">
            <Num>{nf.format(tegu.requests)}</Num> {labels.requests}
          </span>,
        ]}
        stamp={tegu.stamp}
        locale={locale}
        labels={labels}
        delay={0}
      />
      <Tile
        name="Docta Valley"
        icon={<Logo src="/images/projects/docta-valley/logo.jpg" />}
        href="/case-study/docta-valley"
        value={nf.format(docta.builders)}
        label={labels.builders}
        viz={
          <UnitDots
            count={docta.builders}
            per={10}
            cols={10}
            label={`${nf.format(docta.builders)} ${labels.builders}`}
            {...vizBox}
            height={48}
          />
        }
        lines={[
          <span key="d" className="flex items-center gap-1.5">
            <span aria-hidden className="h-[7px] w-[7px] rounded-full bg-[#FB923C]" />
            {labels.perDot}
          </span>,
        ]}
        stamp={docta.stamp}
        locale={locale}
        labels={labels}
        delay={70}
      />
      <Tile
        name="Open source"
        icon={<Glyph d={ICON_PATHS.github} />}
        href="#open-source"
        value={nf.format(github.stars)}
        label={labels.stars}
        viz={
          <Columns
            values={github.byRepo.slice(0, 8).map((r) => r.stars)}
            titles={github.byRepo.slice(0, 8).map((r) => `${r.name} · ${r.stars}`)}
            label={`${labels.stars}: ${github.byRepo
              .slice(0, 8)
              .map((r) => `${r.name} ${r.stars}`)
              .join(", ")}`}
            {...vizBox}
          />
        }
        lines={[
          <span key="r">
            <Num>{nf.format(github.repos)}</Num> {labels.repos} · <Num>{nf.format(github.forks)}</Num>{" "}
            {labels.forks}
          </span>,
          <span key="f">
            <Num>{nf.format(github.followers)}</Num> {labels.followers}
          </span>,
        ]}
        locale={locale}
        labels={labels}
        delay={140}
      />
      <Tile
        name={labels.writing}
        icon={<Glyph d={ICON_PATHS.pen} />}
        href="#writing"
        value={nf.format(writing.pieces)}
        label={labels.pieces}
        viz={
          <Columns
            values={writing.monthly.map((m) => m.added)}
            titles={writing.monthly.map((m) => `${monthTitle(m.month, locale)} · ${m.added}`)}
            label={`${labels.pieces}: ${writing.monthly
              .map((m) => `${monthTitle(m.month, locale)} ${m.added}`)
              .join(", ")}`}
            highlightLast
            {...vizBox}
          />
        }
        lines={[
          <span key="w">
            <Num>{nf.format(writing.words)}</Num> {labels.words}
          </span>,
          <span key="b">
            <Num>{nf.format(writing.books)}</Num> {labels.books}
          </span>,
          <span key="c">
            <Num>{nf.format(writing.concepts)}</Num> {labels.concepts}
          </span>,
        ]}
        locale={locale}
        labels={labels}
        delay={210}
      />
    </div>
  )
}
