/**
 * Los mini-gráficos de la card de /building-in-public.
 *
 * **Sin hooks, sin clases, solo atributos SVG.** Los mismos componentes se dibujan
 * en la página y adentro de la imagen para compartir (`next/og`, que no entiende
 * Tailwind ni corre efectos). Si fueran dos implementaciones, la imagen y la página
 * terminarían mostrando formas distintas del mismo dato.
 *
 * **Color:** un solo acento, el naranja de la marca. Cada tile ya dice qué es con su
 * nombre; pintar cada producto de otro color no agregaba identidad y fallaba el
 * validador (el oro y el verde de la paleta quedan a ΔE 8 en visión normal). La
 * historia va en el gris de des-énfasis y el período actual en naranja.
 *
 * **Marcas:** línea de 2px, punto final de r 4 con anillo de superficie, columnas de
 * a lo sumo 24px con la punta redondeada y 2px de aire entre ellas.
 */

export const VIZ = {
  accent: "#FB923C",
  muted: "#57534E",
  grid: "#292524",
  surface: "#080706",
} as const

const GITHUB_MARK =
  "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
const PEN =
  "M11.013 1.427a1.75 1.75 0 0 1 2.474 0l1.086 1.086a1.75 1.75 0 0 1 0 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 0 1-.927-.928l.929-3.25c.081-.286.235-.547.445-.758l8.61-8.61Zm.176 4.823L9.75 4.81l-6.286 6.287a.253.253 0 0 0-.064.108l-.558 1.953 1.953-.558a.253.253 0 0 0 .108-.064Zm1.238-3.762a.25.25 0 0 0-.354 0L10.811 3.75l1.439 1.44 1.263-1.263a.25.25 0 0 0 0-.354Z"

/** Los íconos de los tiles sin logo propio (de Octicons, como el resto del sitio). */
export const ICON_PATHS = { github: GITHUB_MARK, pen: PEN }

type Box = {
  /** Ancho y alto del lienzo, en las unidades del viewBox. */
  width: number
  height: number
  /** En la página: ocupa el ancho del contenedor y conserva la proporción. */
  fluid?: boolean
  /** Escala de trazos y puntos, para la imagen exportada (que mide 3x). */
  k?: number
  /** Anima la línea / las columnas al entrar. Solo en la página. */
  animate?: boolean
  label: string
}

function svgProps({ width, height, fluid, label }: Box) {
  return {
    viewBox: `0 0 ${width} ${height}`,
    width: fluid ? "100%" : width,
    height: fluid ? undefined : height,
    role: "img",
    "aria-label": label,
    style: fluid ? { display: "block", overflow: "visible" } : { overflow: "visible" },
  } as const
}

/* ───────────────────────────── sparkline acumulada ──────────────────────────── */

export function Sparkline({
  values,
  ...box
}: Box & { values: number[] }) {
  const { width: W, height: H, k = 1 } = box
  if (values.length < 2) return null
  const pad = { t: 6 * k, r: 6 * k, b: 1 * k, l: 0 }
  const max = Math.max(...values, 1)
  const x = (i: number) => pad.l + (i / (values.length - 1)) * (W - pad.l - pad.r)
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b)
  const line = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ")
  const area = `${line} L${x(values.length - 1).toFixed(1)},${H - pad.b} L${x(0)},${H - pad.b} Z`
  const ex = x(values.length - 1)
  const ey = y(values[values.length - 1])

  return (
    <svg {...svgProps(box)}>
      <line x1={0} x2={W} y1={H - pad.b} y2={H - pad.b} stroke={VIZ.grid} strokeWidth={1 * k} />
      <path d={area} fill={VIZ.accent} fillOpacity={0.12} className={box.animate ? "viz-fade" : undefined} />
      <path
        d={line}
        fill="none"
        stroke={VIZ.accent}
        strokeWidth={2 * k}
        strokeLinejoin="round"
        strokeLinecap="round"
        pathLength={box.animate ? 1 : undefined}
        className={box.animate ? "viz-draw" : undefined}
      />
      {/* Anillo del color de la superficie: el punto no se funde con la línea. */}
      <circle cx={ex} cy={ey} r={6 * k} fill={VIZ.surface} />
      <circle cx={ex} cy={ey} r={4 * k} fill={VIZ.accent} />
    </svg>
  )
}

/* ────────────────────────────────── columnas ───────────────────────────────── */

/** Una columna con la punta redondeada y la base recta, apoyada en la línea base. */
function colPath(x: number, top: number, w: number, base: number, r: number) {
  const h = base - top
  const rr = Math.min(r, w / 2, h)
  return `M${x},${base} V${top + rr} Q${x},${top} ${x + rr},${top} H${x + w - rr} Q${x + w},${top} ${x + w},${top + rr} V${base} Z`
}

export function Columns({
  values,
  titles,
  highlightLast = false,
  ...box
}: Box & {
  values: number[]
  /** Texto del tooltip nativo de cada columna. */
  titles?: string[]
  /** El período actual en naranja, la historia en gris. */
  highlightLast?: boolean
}) {
  const { width: W, height: H, k = 1 } = box
  if (!values.length) return null
  const max = Math.max(...values, 1)
  const gap = 2 * k
  const band = W / values.length
  const w = Math.min(band - gap, 24 * k)
  const base = H - 1 * k
  const top = 4 * k

  return (
    <svg {...svgProps(box)}>
      <line x1={0} x2={W} y1={base} y2={base} stroke={VIZ.grid} strokeWidth={1 * k} />
      {values.map((v, i) => {
        // Un mes en 0 no dibuja nada: la línea base ya lo dice.
        if (v <= 0) return null
        const h = (v / max) * (base - top)
        const x = i * band + (band - w) / 2
        const fill = highlightLast && i < values.length - 1 ? VIZ.muted : VIZ.accent
        return (
          <path
            key={i}
            d={colPath(x, base - h, w, base, 4 * k)}
            fill={fill}
            className={box.animate ? "viz-grow" : undefined}
            style={box.animate ? { animationDelay: `${i * 40}ms` } : undefined}
          >
            {titles?.[i] && <title>{titles[i]}</title>}
          </path>
        )
      })}
    </svg>
  )
}

/* ─────────────────────────────── puntos unitarios ───────────────────────────── */

/**
 * Un punto cada `per` unidades. Para un conteo de personas dice "una multitud" mejor
 * que un número solo, y se cuenta: 30 puntos son 300.
 */
export function UnitDots({
  count,
  per,
  cols,
  ...box
}: Box & { count: number; per: number; cols: number }) {
  const { width: W, height: H } = box
  const n = Math.floor(count / per)
  if (n < 1) return null
  const rows = Math.ceil(n / cols)
  const cell = Math.min(W / cols, H / rows)
  const r = cell * 0.32

  return (
    <svg {...svgProps(box)}>
      {Array.from({ length: n }, (_, i) => {
        const cx = (i % cols) * cell + cell / 2
        const cy = Math.floor(i / cols) * cell + cell / 2
        return (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill={VIZ.accent}
            className={box.animate ? "viz-pop" : undefined}
            style={box.animate ? { animationDelay: `${i * 18}ms` } : undefined}
          />
        )
      })}
    </svg>
  )
}
