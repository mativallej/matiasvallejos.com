import { readFile } from "node:fs/promises"
import path from "node:path"
import { ImageResponse } from "next/og"
import { getTranslations } from "next-intl/server"
import { routing } from "@/i18n/routing"
import { getBipSnapshot, formatStamp, type Stamp } from "@/lib/bip-snapshot"
import { Auditorium, Book, ICON_PATHS, RepoTree, Sparkline, VIZ } from "@/components/bip/viz"

/**
 * La card de /building-in-public como PNG, para compartir en Instagram.
 *
 *   /api/bip-card/es/story  → 1080×1920 (historia, 9:16)
 *   /api/bip-card/es/post   → 1080×1350 (post, 4:5)
 *
 * Sale del mismo snapshot que la página (`getBipSnapshot`) y dibuja los mismos
 * gráficos (`@/components/bip/viz`): lo que se comparte es lo que se ve. Se
 * regenera cada 6 horas, el mismo ritmo que la API de Tegu.
 *
 * Las tipografías y los logos viven en `assets/` y no en `public/`: no se sirven
 * sueltos, solo los lee esta ruta. `next/og` no entiende WebP, por eso los logos
 * están convertidos a PNG.
 */

export const revalidate = 21600
export const dynamicParams = false

const FORMATS = {
  story: {
    w: 1080,
    h: 1920,
    pad: 84,
    /** Instagram tapa ~250px arriba y abajo de una historia con su propia interfaz. */
    padTop: 200,
    padBottom: 170,
    avatar: 104,
    name: 46,
    eyebrow: 22,
    gap: 64,
    s: 0.96,
    /** Alto de los gráficos: la historia tiene aire de sobra, que lo usen ellos. */
    viz: 190,
  },
  post: {
    w: 1080,
    h: 1350,
    pad: 64,
    padTop: 60,
    padBottom: 56,
    avatar: 80,
    name: 38,
    eyebrow: 19,
    gap: 40,
    s: 0.8,
    viz: 130,
  },
} as const

type Format = keyof typeof FORMATS

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    (Object.keys(FORMATS) as Format[]).map((format) => ({ locale, format })),
  )
}

const ASSETS = path.join(process.cwd(), "assets")

// Se leen una vez por instancia: cada request reusa la misma promesa.
const assets = Promise.all([
  readFile(path.join(ASSETS, "fonts/STIXTwoText-Regular.ttf")),
  readFile(path.join(ASSETS, "fonts/STIXTwoText-Bold.ttf")),
  readFile(path.join(ASSETS, "fonts/JetBrainsMono-Regular.ttf")),
  readFile(path.join(ASSETS, "fonts/JetBrainsMono-Medium.ttf")),
  readFile(path.join(ASSETS, "card/avatar.png")),
  readFile(path.join(ASSETS, "card/tegu.png")),
  readFile(path.join(ASSETS, "card/docta-valley.png")),
])

const png = (b: Buffer) => `data:image/png;base64,${b.toString("base64")}`

const SERIF = "STIX Two Text"
const MONO = "JetBrains Mono"
const INK = { primary: "#FAFAF9", secondary: "#A8A29E", muted: "#8A857F", border: "#3D3935" }

type Seg = { t: string; strong?: boolean }

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ locale: string; format: string }> },
) {
  const { locale, format } = await params
  if (!(format in FORMATS) || !routing.locales.includes(locale as never)) {
    return new Response("Not found", { status: 404 })
  }
  const F = FORMATS[format as Format]
  const s = F.s

  const [t, data, files] = await Promise.all([
    getTranslations({ locale, namespace: "BuildingInPublic" }),
    getBipSnapshot(),
    assets,
  ])
  const [stix, stixBold, mono, monoMedium, avatar, teguLogo, doctaLogo] = files
  const nf = new Intl.NumberFormat(locale === "es" ? "es-AR" : "en-US")
  const fmtDate = (iso: string, opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale === "es" ? "es-AR" : "en-US", { ...opts, timeZone: "UTC" })
      .format(new Date(iso))
      .replace(".", "")

  const { tegu, docta, github, writing } = data

  // Medidas de un tile, escaladas por formato.
  const tileW = (F.w - F.pad * 2 - 24) / 2
  const inner = tileW - 2 * 36 * s
  const vizH = F.viz * s
  const k = 2.4 * s

  const stampText = (stamp?: Stamp) =>
    stamp
      ? `${t("measuredLabel")} ${formatStamp(stamp.dates, locale)}${stamp.stale ? ` · ${t("stale")}` : ""}`
      : t("live")

  const Line = ({ segs, mark }: { segs: Seg[]; mark?: "line" | "person" | "star" }) => (
    <div style={{ display: "flex", alignItems: "center", fontSize: 25 * s, lineHeight: 1.4, color: INK.secondary }}>
      {mark === "line" && (
        <div style={{ width: 22 * s, height: 4 * s, background: VIZ.accent, marginRight: 12 * s, borderRadius: 2 }} />
      )}
      {mark === "star" && (
        <svg viewBox="0 0 10 10" width={18 * s} height={18 * s} style={{ marginRight: 12 * s }}>
          <path d="M5 0.6 6.3 3.4 9.4 3.7 7.1 5.8 7.7 8.9 5 7.3 2.3 8.9 2.9 5.8 0.6 3.7 3.7 3.4Z" fill={VIZ.accent} />
        </svg>
      )}
      {mark === "person" && (
        <svg viewBox="0 0 10 10" width={18 * s} height={18 * s} style={{ marginRight: 12 * s }}>
          <circle cx="5" cy="2.6" r="2.1" fill={VIZ.accent} />
          <path d="M1 10 Q1 5.4 5 5.4 Q9 5.4 9 10Z" fill={VIZ.accent} />
        </svg>
      )}
      {segs.map((seg, i) => (
        <span key={i} style={{ whiteSpace: "pre", color: seg.strong ? INK.primary : INK.secondary }}>
          {seg.t}
        </span>
      ))}
    </div>
  )

  const Tile = ({
    name,
    icon,
    value,
    label,
    viz,
    lines,
    stamp,
  }: {
    name: string
    icon: React.ReactNode
    value: number
    label: string
    viz: React.ReactNode
    lines: React.ReactNode[]
    stamp?: Stamp
  }) => (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: tileW,
        flexGrow: 1,
        padding: 36 * s,
        borderRadius: 36 * s,
        border: `2px solid ${INK.border}`,
        background: "#0C0A09",
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        {icon}
        <span
          style={{
            marginLeft: 14 * s,
            fontFamily: MONO,
            fontSize: 22 * s,
            letterSpacing: 2 * s,
            textTransform: "uppercase",
            color: INK.secondary,
          }}
        >
          {name}
        </span>
      </div>
      <div
        style={{
          marginTop: 26 * s,
          fontFamily: SERIF,
          fontSize: 112 * s,
          lineHeight: 1,
          color: INK.primary,
        }}
      >
        {nf.format(value)}
      </div>
      <div
        style={{
          marginTop: 12 * s,
          fontFamily: MONO,
          fontSize: 22 * s,
          letterSpacing: 2 * s,
          textTransform: "uppercase",
          color: INK.secondary,
        }}
      >
        {label}
      </div>
      <div style={{ display: "flex", flexGrow: 1, alignItems: "flex-end", marginTop: 28 * s, minHeight: vizH }}>
        {viz}
      </div>
      <div style={{ display: "flex", flexDirection: "column", marginTop: 22 * s, fontFamily: MONO }}>
        {lines}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          marginTop: 14 * s,
          fontFamily: MONO,
          fontSize: 19 * s,
          letterSpacing: 2 * s,
          textTransform: "uppercase",
          color: stamp?.stale ? "#B45309" : INK.muted,
        }}
      >
        {!stamp && (
          <div
            style={{ width: 12 * s, height: 12 * s, borderRadius: 999, background: "#A3B86C", marginRight: 12 * s }}
          />
        )}
        {stampText(stamp)}
      </div>
    </div>
  )

  const logo = (src: string) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} width={34 * s} height={34 * s} style={{ borderRadius: 7 * s }} alt="" />
  )
  const glyph = (d: string) => (
    <svg viewBox="0 0 16 16" width={32 * s} height={32 * s}>
      <path d={d} fill={INK.secondary} />
    </svg>
  )

  const vizBox = { width: inner, height: vizH, k, label: "" }
  const topRepos = github.byRepo.slice(0, 6)
  const thisMonth = writing.monthly.at(-1)?.added ?? 0

  const tiles = [
    <Tile
      key="tegu"
      name="Tegu"
      icon={logo(png(teguLogo))}
      value={tegu.users}
      label={t("registered")}
      viz={tegu.spark.length > 1 ? <Sparkline values={tegu.spark} {...vizBox} /> : null}
      lines={[
        ...(tegu.jobs !== null
          ? [<Line key="j" mark="line" segs={[{ t: nf.format(tegu.jobs), strong: true }, { t: ` ${t("jobs")}` }]} />]
          : []),
        <Line key="p" segs={[{ t: nf.format(tegu.pros), strong: true }, { t: ` ${t("pros")}` }]} />,
        <Line key="q" segs={[{ t: nf.format(tegu.requests), strong: true }, { t: ` ${t("requests")}` }]} />,
      ]}
      stamp={tegu.stamp}
    />,
    <Tile
      key="docta"
      name="Docta Valley"
      icon={logo(png(doctaLogo))}
      value={docta.builders}
      label={t("buildersShort")}
      viz={<Auditorium count={docta.builders} per={10} {...vizBox} />}
      lines={[<Line key="d" mark="person" segs={[{ t: t("perDot") }]} />]}
      stamp={docta.stamp}
    />,
    <Tile
      key="os"
      name="Open source"
      icon={glyph(ICON_PATHS.github)}
      value={github.stars}
      label={t("stars")}
      viz={<RepoTree total={github.repos} starred={topRepos.map((r) => r.stars)} {...vizBox} />}
      lines={[
        <Line key="l" mark="star" segs={[{ t: t("branchLegend") }]} />,
        <Line
          key="r"
          segs={[
            { t: nf.format(github.repos), strong: true },
            { t: ` ${t("repos")} · ` },
            { t: nf.format(github.forks), strong: true },
            { t: ` ${t("forks")}` },
          ]}
        />,
        <Line key="f" segs={[{ t: nf.format(github.followers), strong: true }, { t: ` ${t("followers")}` }]} />,
      ]}
    />,
    <Tile
      key="writing"
      name={t("writing")}
      icon={glyph(ICON_PATHS.pen)}
      value={writing.pieces}
      label={t("pieces")}
      viz={<Book count={writing.pieces} highlight={thisMonth} {...vizBox} />}
      lines={[
        <Line
          key="m"
          mark="line"
          segs={[{ t: nf.format(thisMonth), strong: true }, { t: ` ${t("thisMonth")}` }]}
        />,
        <Line key="w" segs={[{ t: nf.format(writing.words), strong: true }, { t: ` ${t("words")}` }]} />,
        <Line key="b" segs={[{ t: nf.format(writing.books), strong: true }, { t: ` ${t("notes")}` }]} />,
        <Line key="c" segs={[{ t: nf.format(writing.concepts), strong: true }, { t: ` ${t("concepts")}` }]} />,
      ]}
    />,
  ]

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: `${F.padTop}px ${F.pad}px ${F.padBottom}px`,
          background: "#080706",
          fontFamily: SERIF,
          color: INK.primary,
        }}
      >
        {/* Quién: la card es de una persona, no de un producto. */}
        <div style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
          <img
            src={png(avatar)}
            width={F.avatar}
            height={F.avatar}
            style={{ borderRadius: 999, border: `2px solid ${INK.border}` }}
            alt=""
          />
          <div style={{ display: "flex", flexDirection: "column", marginLeft: 26 * s + 6 }}>
            <div style={{ fontSize: F.name, fontWeight: 700, lineHeight: 1.1 }}>Matias Vallejos</div>
            <div
              style={{
                marginTop: 8,
                fontFamily: MONO,
                fontSize: F.eyebrow,
                letterSpacing: 2.5,
                textTransform: "uppercase",
                color: INK.secondary,
              }}
            >
              {`${t("label")} · ${fmtDate(data.asOf, { month: "short", year: "numeric" })}`}
            </div>
          </div>
        </div>


        <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, marginTop: F.gap }}>
          <div style={{ display: "flex", flexGrow: 1 }}>
            {tiles[0]}
            <div style={{ width: 24 }} />
            {tiles[1]}
          </div>
          <div style={{ height: 24 }} />
          <div style={{ display: "flex", flexGrow: 1 }}>
            {tiles[2]}
            <div style={{ width: 24 }} />
            {tiles[3]}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
            marginTop: F.gap * 0.6,
            fontFamily: MONO,
            fontSize: 26 * s + 2,
            color: INK.secondary,
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ width: 14, height: 14, borderRadius: 999, background: VIZ.accent, marginRight: 16 }} />
            matiasvallejos.com/building-in-public
          </div>
          <div style={{ color: INK.muted }}>{fmtDate(data.asOf, { day: "numeric", month: "short" })}</div>
        </div>
      </div>
    ),
    {
      width: F.w,
      height: F.h,
      fonts: [
        { name: SERIF, data: stix, weight: 400, style: "normal" },
        { name: SERIF, data: stixBold, weight: 700, style: "normal" },
        { name: MONO, data: mono, weight: 400, style: "normal" },
        { name: MONO, data: monoMedium, weight: 500, style: "normal" },
      ],
    },
  )
}
