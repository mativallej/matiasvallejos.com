import Image from "next/image"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { press, type PressItem } from "@/data/press"
import { PressVideo } from "@/components/press-video"

/** El id de YouTube sale de la URL del item, no de una constante aparte. */
function youTubeId(url: string): string | null {
  return url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/)?.[1] ?? null
}

/**
 * Posiciones desestructuradas: ninguna alineada con la otra y todas con una
 * inclinación distinta. Son porcentajes del contenedor, así que siguen al
 * video al cambiar de ancho. Sólo desde `md`: abajo de eso el video ocupa
 * todo y no queda margen donde dispersarlos, así que pasan a una fila.
 */
const SCATTER = [
  { top: "2%", left: "0%", rotate: -7, from: [-330, -150, -40] },
  { top: "36%", left: "2%", rotate: 4, from: [-380, 30, 30] },
  { top: "72%", left: "1%", rotate: -3, from: [-330, 190, -35] },
  { top: "6%", right: "1%", rotate: 6, from: [330, -170, 40] },
  { top: "42%", right: "2%", rotate: -5, from: [380, -20, -30] },
  { top: "76%", right: "0%", rotate: 3, from: [330, 170, 35] },
] as const

/** De dónde entra cada logo mientras la hoja pasa: afuera, a los costados. Lo mueve
 *  `--off`, que pone `book.tsx`; cada uno arranca un poco después que el anterior. */
const enter = (i: number) => {
  const { from, rotate, ...place } = SCATTER[i]
  return {
    ...place,
    rotate: `${rotate}deg`,
    "--x": `${from[0]}px`,
    "--y": `${from[1]}px`,
    "--spin": `${from[2]}deg`,
    "--lag": (i % 3) * 0.05,
  } as unknown as React.CSSProperties
}

function Logo({ item, className, style }: { item: PressItem; className?: string; style?: React.CSSProperties }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={item.outlet}
      className={`block transition-opacity duration-200 hover:opacity-60 ${className ?? ""}`}
      style={style}
    >
      <span className="relative block h-8 w-[108px] md:h-10 md:w-[132px]">
        <Image src={item.logo!} alt={item.outlet} fill sizes="132px" className="object-contain" />
      </span>
    </a>
  )
}

/**
 * Prensa, en claro: el video al centro y los medios dispersos alrededor.
 *
 * Antes era una grilla de dos columnas sobre oscuro —video a la izquierda,
 * lista de notas a la derecha— con cada fila en una pastilla con borde.
 */
export function Press() {
  const t = useTranslations("Press")

  const video = press.find((p) => p.type === "video" && youTubeId(p.url))
  const videoId = video ? youTubeId(video.url) : null
  const logos = press
    .filter((item): item is PressItem & { logo: string } => typeof item.logo === "string")
    .filter((item, i, all) => all.findIndex((x) => x.outlet === item.outlet) === i)
    .slice(0, SCATTER.length)

  return (
    <section id="press" data-surface="light" className="bg-[#FAFAF9] px-4 py-12 md:py-16 lg:px-8">
      <div className="mx-auto max-w-[1080px]">
        <h2 className="max-w-[420px] font-serif text-[22px] leading-[1.2] tracking-[-0.02em] text-[#12100E] md:text-[26px]">
          {t("title")}
        </h2>

        <div className="relative mt-10 md:mt-16">
          {logos.map((item, i) => (
            <Logo
              key={item.outlet}
              item={item}
              className="bk-enter absolute z-10 hidden md:block"
              style={enter(i)}
            />
          ))}

          {videoId ? (
            <PressVideo
              videoId={videoId}
              title={video?.title ?? t("title")}
              poster={video?.poster}
              playLabel={t("play")}
            />
          ) : null}

          {/* Abajo de `md` no hay márgenes donde dispersar: fila simple. */}
          <ul className="mt-9 flex flex-wrap items-center justify-center gap-x-8 gap-y-6 md:hidden">
            {logos.map((item) => (
              <li key={item.outlet}>
                <Logo item={item} />
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 flex justify-center md:mt-16">
          <Link
            href="/blog#prensa"
            className="font-mono text-[12px] lowercase text-[#57534E] transition-colors duration-200 hover:text-[#12100E]"
          >
            {t("viewAllPress")}
          </Link>
        </div>
      </div>
    </section>
  )
}
