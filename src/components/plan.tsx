import type { CSSProperties } from "react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

const HAMMER = `
....########.....
.####.......##...
.#............#..
.#.............#.
.#.........##..#.
.####...###..#.#.
....#...#.....##.
....#...#........
....#...#........
....#...#........
....#...#........
....#...#........
....#...#........
....#...#........
....#...#........
....#...#........
....#####........`

const SPROUT = `
.####.......####.
#....##...##....#
#......#.#......#
#.......#.......#
.#......#......#.
..##....#....##..
....#########....
........#........
........#........
........#........
..#############..
..#...........#..
...#.........#...
...#.........#...
....#.......#....
....#.......#....
.....#######.....`

const BOOK = `
.................
.................
.................
..#####...#####..
.#.....#.#.....#.
#.......#.......#
#.......#.......#
#..###..#..###..#
#.......#.......#
#..###..#..###..#
#.......#.......#
#..###..#..###..#
#.......#.......#
#.......#.......#
#.#####.#.#####.#
##.....###.....##
.......###.......`

/** Lo que está en marcha, en el orden en que aparece. `lag` es cuánto antes de que la
 *  hoja termine de llegar ya está en su lugar. */
const DOING = [
  { key: "tegu", href: "/case-study/tegu", lag: 0.34, icon: HAMMER },
  { key: "docta", href: "/case-study/docta-valley", lag: 0.17, icon: SPROUT },
  { key: "reading", href: "/reading", lag: 0, icon: BOOK },
] as const

/** Un dibujo de píxeles que se arma de abajo para arriba: cada fila cae desde el borde. */
function Pixels({ rows, lag }: { rows: string[]; lag: number }) {
  return (
    <svg viewBox={`0 0 ${rows[0].length} ${rows.length}`} shapeRendering="crispEdges" aria-hidden="true">
      {rows.map((row, y) => (
        <path
          key={y}
          className="bk-enter"
          style={{ "--y": `${-y - 1}px`, "--lag": lag + (0.16 * y) / rows.length } as CSSProperties}
          d={[...row.matchAll(/#+/g)].map((run) => `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`).join("")}
        />
      ))}
    </svg>
  )
}

/**
 * La hoja del plan: la palabra enorme, que abre `/plan`, y abajo las tres cosas que lo
 * componen, cada una un ícono, que se van armando a medida que la hoja llega. La pelota
 * se apoya entre la "a" y la "n". Las letras también se mueven con el scroll: caen de a
 * una desde arriba de la hoja, y al irse vuelven a subir.
 *
 * Los hitos que había acá (2008 — 2026) siguen en `/plan`.
 *
 * Los tres renglones están en inglés en los dos idiomas: Matías los escribió así.
 */
export function Plan() {
  const t = useTranslations("PlanSection")

  return (
    <section data-surface="light" className="relative h-full text-[#12100E] [container-type:size]">
      <h2>{t("label")}</h2>
      <div className="bk-plan">
        <div>
          <Link href="/plan" aria-label={t("cta")} data-door data-piece="all">
            {[..."plan"].map((letter, i) => (
              <span key={letter} className="bk-enter" style={{ "--lag": 0.36 - i * 0.12 } as CSSProperties}>
                {letter}
              </span>
            ))}
            <i data-ball />
          </Link>
          <ul lang="en">
            {DOING.map(({ key, href, lag, icon }) => (
              <li key={key} data-piece="all">
                <Link href={href} data-door>
                  <Pixels rows={icon.trim().split("\n")} lag={lag} />
                  <small>
                    <span className="bk-enter" style={{ "--lag": lag } as CSSProperties}>
                      {t(key)}
                    </span>
                  </small>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
