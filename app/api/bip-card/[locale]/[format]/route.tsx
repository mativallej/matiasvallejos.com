import { readFile } from "node:fs/promises"
import path from "node:path"
import { ImageResponse } from "next/og"
import { getTranslations } from "next-intl/server"
import { routing } from "@/i18n/routing"
import { getBipSnapshot, type Stamp } from "@/lib/bip-snapshot"
import { Auditorium, Book, Followers, ICON_PATHS, Reach, RepoSky, Sparkline, VIZ, repoSkyLabels } from "@/components/bip/viz"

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
    /** Alto de los gráficos: seis tiles en tres filas, número y gráfico. */
    viz: 150,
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
    viz: 118,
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
  const { tegu, docta, github, writing, x } = data
  const compact = new Intl.NumberFormat(locale === "es" ? "es-AR" : "en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  })

  // Medidas de un tile, escaladas por formato.
  const tileW = (F.w - F.pad * 2 - 24) / 2
  const inner = tileW - 2 * 36 * s
  const vizH = F.viz * s
  const k = 2.4 * s

  const Tile = ({
    name,
    icon,
    value,
    label,
    viz,
    stamp,
  }: {
    name: string
    icon: React.ReactNode
    value: string
    label: string
    viz: React.ReactNode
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
          marginTop: 20 * s,
          fontFamily: SERIF,
          fontSize: 96 * s,
          lineHeight: 1,
          color: INK.primary,
        }}
      >
        {value}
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
      <div style={{ display: "flex", flexGrow: 1, alignItems: "flex-end", marginTop: 22 * s, minHeight: vizH }}>
        {viz}
      </div>
      {/* Sin leyendas ni fechas: un número manual solo dice algo si pasó los 45 días. */}
      {stamp?.stale && (
        <div
          style={{
            display: "flex",
            marginTop: 18 * s,
            fontFamily: MONO,
            fontSize: 19 * s,
            letterSpacing: 2 * s,
            textTransform: "uppercase",
            color: "#B45309",
          }}
        >
          {t("stale")}
        </div>
      )}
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
  // Los nombres de las estrellas de open source, más chicos que el texto del tile.
  const LABEL_FS = 19 * s
  const topRepos = github.byRepo.slice(0, 6)
  const thisMonth = writing.monthly.at(-1)?.added ?? 0

  const tiles = [
    <Tile
      key="tegu"
      name="Tegu"
      icon={logo(png(teguLogo))}
      value={nf.format(tegu.users)}
      label={t("registered")}
      viz={tegu.spark.length > 1 ? <Sparkline values={tegu.spark} {...vizBox} /> : null}
      stamp={tegu.stamp}
    />,
    <Tile
      key="docta"
      name="Docta Valley"
      icon={logo(png(doctaLogo))}
      value={nf.format(docta.builders)}
      label={t("buildersShort")}
      viz={<Auditorium count={docta.builders} per={10} {...vizBox} />}
      stamp={docta.stamp}
    />,
    <Tile
      key="os"
      name="Open source"
      icon={glyph(ICON_PATHS.github)}
      value={nf.format(github.stars)}
      label={t("stars")}
      viz={
        // next/og no escribe texto dentro de un SVG: los nombres de las estrellas van
        // encima, en el lugar que les da el mismo layout.
        <div style={{ display: "flex", position: "relative", width: inner, height: vizH }}>
          <RepoSky
            total={github.repos}
            starred={github.byRepo.map((r) => r.stars)}
            names={topRepos.slice(0, 3).map((r) => r.name)}
            labelSize={LABEL_FS}
            labelText={false}
            {...vizBox}
          />
          {repoSkyLabels(
            github.repos,
            github.byRepo.map((r) => r.stars),
            topRepos.slice(0, 3).map((r) => r.name),
            vizBox,
            LABEL_FS,
          ).map((l, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: l.x,
                top: l.y - LABEL_FS * 0.85,
                display: "flex",
                alignItems: "center",
                fontFamily: MONO,
                fontSize: LABEL_FS,
                lineHeight: 1,
                color: VIZ.steel,
                whiteSpace: "pre",
              }}
            >
              {l.name}
              {l.count && <span style={{ color: VIZ.accent }}>{` ${l.count}`}</span>}
              {l.count && (
                <svg viewBox="0 0 10 10" width={LABEL_FS * 0.75} height={LABEL_FS * 0.75} style={{ marginLeft: LABEL_FS * 0.1 }}>
                  <path d="M5 0.6 6.3 3.4 9.4 3.7 7.1 5.8 7.7 8.9 5 7.3 2.3 8.9 2.9 5.8 0.6 3.7 3.7 3.4Z" fill={VIZ.accent} />
                </svg>
              )}
            </div>
          ))}
        </div>
      }
    />,
    <Tile
      key="writing"
      name={t("writing")}
      icon={glyph(ICON_PATHS.pen)}
      value={nf.format(writing.pieces)}
      label={t("pieces")}
      viz={<Book count={writing.pieces} highlight={thisMonth} {...vizBox} />}
    />,
    <Tile
      key="views"
      name="@mativallej_"
      icon={glyph(ICON_PATHS.x)}
      value={`+${compact.format(x.views)}`}
      label={t("views")}
      viz={<Reach views={x.views} top={x.topPost} {...vizBox} />}
      stamp={x.stamp}
    />,
    <Tile
      key="followers"
      name="@mativallej_"
      icon={glyph(ICON_PATHS.x)}
      value={nf.format(x.followers)}
      label={t("xFollowers")}
      viz={
        // La cara va encima del centro de las órbitas, como en la página.
        <div style={{ display: "flex", position: "relative", width: inner, height: vizH }}>
          <Followers count={x.followers} {...vizBox} />
          <img
            src={png(avatar)}
            width={vizH * 0.4}
            height={vizH * 0.4}
            style={{
              position: "absolute",
              left: inner / 2 - vizH * 0.2,
              top: vizH / 2 - vizH * 0.2,
              borderRadius: 999,
            }}
            alt=""
          />
        </div>
      }
      stamp={x.stamp}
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
              {t("label")}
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
          <div style={{ height: 24 }} />
          <div style={{ display: "flex", flexGrow: 1 }}>
            {tiles[4]}
            <div style={{ width: 24 }} />
            {tiles[5]}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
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
