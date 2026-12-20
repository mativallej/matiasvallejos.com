import { STARSHIP_BODY, STARSHIP_FLAME } from "./starship"

/**
 * Los mini-gráficos de la card de /building-in-public.
 *
 * **Funciones puras de un instante `t`.** Cada gráfico recibe `t` (segundos desde
 * que entró en pantalla) y dibuja ese cuadro; con `t = null` dibuja el estado final,
 * quieto. Así el mismo código sirve para tres cosas:
 *   - la imagen para compartir (`next/og`, que no corre efectos): `t = null`;
 *   - el HTML del servidor y `prefers-reduced-motion`: `t = null`;
 *   - la página animada: `./live.tsx` avanza el reloj y vuelve a llamar acá.
 * Si fueran dos implementaciones, la imagen y la página terminarían mostrando formas
 * distintas del mismo dato. Por eso acá no hay hooks ni clases de Tailwind.
 *
 * **Cada forma es el dato, no una decoración encima.** El auditorio tiene una persona
 * cada 10 builders; cada estrella del cielo es un repo, y su tamaño son sus stars;
 * cada línea escrita en el libro es una pieza publicada, y las de este mes van en
 * naranja.
 *
 * **Color:** un solo acento, el naranja de la marca. Pintar cada producto de otro
 * color fallaba el validador (el oro y el verde de la paleta quedan a ΔE 8).
 */

/**
 * El ritmo de todas las animaciones de la página, el 3D incluido: un segundo de
 * animación dura 1/PACE de reloj. Con 1 iban demasiado rápido.
 */
export const PACE = 0.62

export const VIZ = {
  accent: "#FB923C",
  accentSoft: "#FDBA74",
  muted: "#57534E",
  ink: "#8A857F",
  grid: "#292524",
  page: "#1C1917",
  pageEdge: "#3D3935",
  steel: "#D6D3D1",
  surface: "#080706",
} as const

const GITHUB_MARK =
  "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
const PEN =
  "M11.013 1.427a1.75 1.75 0 0 1 2.474 0l1.086 1.086a1.75 1.75 0 0 1 0 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 0 1-.927-.928l.929-3.25c.081-.286.235-.547.445-.758l8.61-8.61Zm.176 4.823L9.75 4.81l-6.286 6.287a.253.253 0 0 0-.064.108l-.558 1.953 1.953-.558a.253.253 0 0 0 .108-.064Zm1.238-3.762a.25.25 0 0 0-.354 0L10.811 3.75l1.439 1.44 1.263-1.263a.25.25 0 0 0 0-.354Z"

/** Los íconos de los tiles sin logo propio (de Octicons, como el resto del sitio). */
const X_MARK = "M12.601 0.769h2.453l-5.36 6.127L16 15.231h-4.937l-3.867-5.056-4.425 5.056H0.316l5.733-6.553L0 0.769h5.063l3.495 4.621ZM11.74 13.763h1.359L4.324 2.16H2.865Z"

export const ICON_PATHS = { github: GITHUB_MARK, pen: PEN, x: X_MARK, ship: STARSHIP_BODY + STARSHIP_FLAME }

export type Box = {
  /** Ancho y alto del lienzo, en las unidades del viewBox. */
  width: number
  height: number
  /** En la página: ocupa el ancho del contenedor y conserva la proporción. */
  fluid?: boolean
  /** Escala de trazos y puntos, para la imagen exportada (que mide ~2,5x). */
  k?: number
  label: string
  /** Segundos desde que el gráfico entró en pantalla. `null`: estado final, quieto. */
  t?: number | null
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

const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3)
const easeInOut = (x: number) => {
  const p = clamp01(x)
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
}
/** Se pasa un poco y vuelve: el "pop" de algo que aparece. */
const easeOutBack = (x: number) => {
  const p = clamp01(x)
  // Un rebote chico: con el clásico (1,70) todo "saltaba" al aparecer.
  const c1 = 0.6
  return 1 + (c1 + 1) * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2)
}
const f = (n: number) => n.toFixed(2)

/** PRNG con semilla: la "aleatoriedad" de la red y del trazo es la misma en cada render. */
function rng(seed: number) {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* ───────────────────────────── sparkline acumulada ──────────────────────────── */

export function Sparkline({
  values,
  ahead = [],
  p = null,
  t = null,
  ...box
}: Box & {
  values: number[]
  /** La proyección: los totales de los meses que vienen, a este ritmo. */
  ahead?: number[]
  /** Segundos desde que se pidió proyectar (`null`: sin proyección). */
  p?: number | null
}) {
  const { width: W, height: H, k = 1 } = box
  if (values.length < 2) return null
  const pad = { t: 6 * k, r: 6 * k, b: 1 * k, l: 0 }
  // Proyectar es alejar la cámara: la curva real se corre a la izquierda y el
  // futuro entra por la derecha, punteado.
  const zoom = p !== null && ahead.length ? easeInOut(p / 1.4) : 0
  const n = values.length - 1 + ahead.length * zoom
  const max = Math.max(...values, ...(zoom ? ahead.map((v) => values.at(-1)! + (v - values.at(-1)!) * zoom) : []), 1)
  const x = (i: number) => pad.l + (i / n) * (W - pad.l - pad.r)
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b)
  const line = values.map((v, i) => `${i ? "L" : "M"}${f(x(i))},${f(y(v))}`).join(" ")
  const area = `${line} L${f(x(values.length - 1))},${H - pad.b} L${x(0)},${H - pad.b} Z`
  const ex = x(values.length - 1)
  const ey = y(values[values.length - 1])
  const live = t !== null
  const draw = live ? easeOut(t / 1.2) : 1
  // El punto final late: el número sigue moviéndose, es "en vivo".
  const ping = live && draw >= 1 && !zoom ? ((t - 1.2) % 2.2) / 2.2 : -1
  const reach = p !== null ? easeOut((p - 1.2) / 2.2) : 0
  const future = zoom
    ? [values.length - 1, ...ahead.map((_, i) => values.length + i)].map((i, j) => [
        x(i),
        y(j ? ahead[j - 1] : values.at(-1)!),
      ])
    : []
  const futurePath = future.map(([a, b], i) => `${i ? "L" : "M"}${f(a)},${f(b)}`).join(" ")
  const tip = future.length ? future[Math.min(future.length - 1, Math.round(reach * (future.length - 1)))] : null

  return (
    <svg {...svgProps(box)}>
      <line x1={0} x2={W} y1={H - pad.b} y2={H - pad.b} stroke={VIZ.grid} strokeWidth={1 * k} />
      <path d={area} fill={VIZ.accent} fillOpacity={0.12 * draw} />
      <path
        d={line}
        fill="none"
        stroke={VIZ.accent}
        strokeWidth={2 * k}
        strokeLinejoin="round"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - draw}
      />
      {zoom > 0 && (
        <g>
          <line x1={ex} x2={ex} y1={pad.t} y2={H - pad.b} stroke={VIZ.muted} strokeWidth={1 * k} />
          <path
            d={futurePath}
            fill="none"
            stroke={VIZ.accentSoft}
            strokeOpacity={0.75}
            strokeWidth={1.6 * k}
            strokeDasharray={`${3 * k} ${3 * k}`}
            strokeLinecap="round"
            style={{ clipPath: `inset(0 ${f((1 - reach) * 100)}% 0 0)` }}
          />
          {tip && reach > 0 && <circle cx={tip[0]} cy={tip[1]} r={3 * k} fill={VIZ.accentSoft} />}
        </g>
      )}
      {ping >= 0 && (
        <circle cx={ex} cy={ey} r={(4 + 9 * ping) * k} fill={VIZ.accent} fillOpacity={0.35 * (1 - ping)} />
      )}
      {/* Anillo del color de la superficie: el punto no se funde con la línea. Un <g> y
          no un fragmento: el serializador SVG de next/og no entiende fragmentos. */}
      {draw >= 1 && (
        <g>
          <circle cx={ex} cy={ey} r={6 * k} fill={VIZ.surface} />
          <circle cx={ex} cy={ey} r={4 * k} fill={VIZ.accent} />
        </g>
      )}
    </svg>
  )
}

/* ─────────────────────────────── el auditorio ──────────────────────────────── */

/**
 * Docta Valley como un auditorio: una persona cada 10 builders, sentadas una al lado
 * de la otra en filas curvas alrededor del escenario. Se llena de a uno, como un
 * evento que arranca, y cada tanto pasa la ola.
 */
const ROOM = { fill: 1.4, waveFrom: 2.2, waveEvery: 4.8, waveDur: 1.4 }

/**
 * Una persona: cabeza y hombros, con los pies en `y`. Brazos arriba si `arms`.
 * Se llama como función, no como `<Person />`: dentro de un `<svg>` satori no ejecuta
 * componentes, los serializa como texto y la imagen para compartir da 500.
 */
function person({
  x,
  y,
  h,
  scale,
  arms,
  color,
}: {
  x: number
  y: number
  h: number
  scale: number
  arms: number
  color: string
}) {
  const bw = h * 0.64 * scale
  const bh = h * 0.42 * scale
  const hr = h * 0.21 * scale
  const neck = h * 0.06 * scale
  return (
    <g>
      {arms > 0.05 && (
        <g stroke={color} strokeWidth={f(h * 0.11 * scale)} strokeLinecap="round" opacity={f(Math.min(1, arms * 1.4))}>
          <line x1={f(x - bw * 0.36)} y1={f(y - bh * 0.7)} x2={f(x - bw * 0.62)} y2={f(y - bh - h * 0.5 * arms)} />
          <line x1={f(x + bw * 0.36)} y1={f(y - bh * 0.7)} x2={f(x + bw * 0.62)} y2={f(y - bh - h * 0.5 * arms)} />
        </g>
      )}
      <path
        d={`M${f(x - bw / 2)},${f(y)} Q${f(x - bw / 2)},${f(y - bh)} ${f(x)},${f(y - bh)} Q${f(x + bw / 2)},${f(y - bh)} ${f(x + bw / 2)},${f(y)} Z`}
        fill={color}
      />
      <circle cx={f(x)} cy={f(y - bh - neck - hr)} r={f(hr)} fill={color} />
    </g>
  )
}

export function Auditorium({ count, per, t = null, ...box }: Box & { count: number; per: number }) {
  const { width: W, height: H, k = 1 } = box
  const n = Math.floor(count / per)
  if (n < 1) return null
  const live = t !== null

  // Cuántas filas: las que dejan a cada persona más grande sin que se pisen, ni con la
  // de al lado ni con la de la fila de atrás. Depende de la caja: la tarjeta de la
  // página es apaisada y la historia de Instagram tiene más alto.
  const layout = (rows: number) => {
    const hws = Array.from({ length: rows }, (_, j) => W * (0.29 + j * (rows > 1 ? 0.16 / (rows - 1) : 0)))
    const sum = hws.reduce((acc, v) => acc + v, 0)
    const spacing = (2 * sum) / n
    const fit = (H - 2.5 * k) / (rows - 0.3)
    const ph = Math.min(fit * 0.68, spacing * 1.28)
    return { rows, hws, sum, ph, gap: Math.min(fit, ph / 0.68) }
  }
  const { rows, hws, sum, ph, gap } = [1, 2, 3, 4, 5]
    .filter((r) => r <= n)
    .map(layout)
    .reduce((best, cur) => (cur.ph > best.ph * 1.04 ? cur : best))
  const counts = hws.map((hw) => Math.round((n * hw) / sum))
  counts[rows - 1] += n - counts.reduce((acc, v) => acc + v, 0)

  const bottom = H - 1.5 * k
  const sag = gap * 0.32
  const cx = W / 2

  const rand = rng(5)
  const seats: { x: number; y: number; start: number; ph: number }[] = []
  counts.forEach((c, j) => {
    const hw = hws[j]
    for (let i = 0; i < c; i++) {
      const x = cx + hw * ((2 * (i + 0.5)) / c - 1)
      const y = bottom - j * gap + sag * Math.pow((x - cx) / hw, 2)
      seats.push({ x, y, start: 0, ph: rand() * Math.PI * 2 })
    }
  })
  // Llegan en desorden, como la gente a una charla.
  seats
    .map((s, i) => ({ i, r: rand() }))
    .sort((p, q) => p.r - q.r)
    .forEach((o, rank) => (seats[o.i].start = (rank / n) * ROOM.fill))

  // La ola: una franja que cruza el auditorio de izquierda a derecha.
  let wave = -1
  if (live && t > ROOM.waveFrom) {
    const p = ((t - ROOM.waveFrom) % ROOM.waveEvery) / ROOM.waveDur
    if (p <= 1) wave = -0.15 + p * 1.3
  }

  // De atrás hacia adelante: la fila de adelante se dibuja encima.
  const order = seats.map((_, i) => i).sort((p, q) => seats[p].y - seats[q].y)

  return (
    <svg {...svgProps(box)}>
      {order.map((i) => {
        const s = seats[i]
        const pop = live ? easeOutBack((t - s.start) / 0.32) : 1
        if (pop <= 0) return null
        const xn = s.x / W
        const up = wave >= 0 ? Math.exp(-Math.pow((xn - wave) / 0.08, 2)) : 0
        const bob = live ? Math.sin(t * 1.3 + s.ph) * 0.25 * k : 0
        return (
          <g key={i}>
            {person({
              x: s.x,
              y: s.y + bob - up * ph * 0.28,
              h: ph,
              scale: pop,
              arms: up,
              color: up > 0.5 ? VIZ.accentSoft : VIZ.accent,
            })}
          </g>
        )
      })}
    </svg>
  )
}

/* ──────────────────────────────── el cielo ─────────────────────────────────── */

function starPath(cx: number, cy: number, R: number) {
  const r = R * 0.45
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const rad = i % 2 ? r : R
    return `${f(cx + rad * Math.cos(a))},${f(cy + rad * Math.sin(a))}`
  })
  return `M${pts.join(" L")} Z`
}

/** El nombre de un repo para `chars` caracteres: con sus stars si entran, si no recortado. */
export function repoLabel(name: string, stars: number, chars: number) {
  const count = String(stars)
  if (name.length + count.length + 2 <= chars) return { name, count }
  if (name.length <= chars) return { name, count: null }
  return { name: `${name.slice(0, Math.max(3, Math.floor(chars) - 1))}\u2026`, count: null }
}

export type SkyStar = {
  x: number
  y: number
  /** Radio: crece con las stars del repo. Los repos sin stars son puntos chicos. */
  r: number
  stars: number
  /** El nombre, a la derecha de la estrella, para los primeros `names`. */
  label: { x: number; y: number; name: string; count: string | null } | null
}

/** Cuántos repos entran en el cielo. */
export const SKY_MAX = 48

/**
 * Mi GitHub como un cielo: **cada repo es una estrella**, y su tamaño son sus stars.
 * Los repos sin stars son puntos que titilan; los de más stars, las estrellas grandes,
 * con su nombre.
 *
 * Se reparten con muestreo del mejor candidato (Mitchell), de la más grande a la más
 * chica, para que no se pisen entre sí ni con los nombres. Es determinista: el mismo
 * dato da el mismo cielo en el servidor, en la página, en la imagen y en el 3D.
 *
 * `u` escala los radios; `fs` es el cuerpo de los nombres (0: sin nombres).
 */
export function starSky(
  total: number,
  starred: number[],
  names: string[],
  W: number,
  H: number,
  u: number,
  fs: number,
): SkyStar[] {
  const n = Math.max(starred.length, Math.min(total, SKY_MAX))
  const max = Math.max(...starred, 1)
  const rand = rng(7)
  const m = 3 * u
  type Rect = { x0: number; y0: number; x1: number; y1: number }
  const rects: Rect[] = []
  const out: SkyStar[] = []
  const toRect = (R: Rect, x: number, y: number) =>
    Math.hypot(Math.max(R.x0 - x, 0, x - R.x1), Math.max(R.y0 - y, 0, y - R.y1))
  const gap = (A: Rect, B: Rect) => Math.max(B.x0 - A.x1, A.x0 - B.x1, B.y0 - A.y1, A.y0 - B.y1)

  for (let i = 0; i < n; i++) {
    const stars = starred[i] ?? 0
    const r = stars > 0 ? (2.4 + 5.6 * Math.sqrt(stars / max)) * u : (0.7 + 0.6 * rand()) * u
    const name = fs ? names[i] : undefined
    const label = name ? repoLabel(name, stars, (W - 2 * m - 2 * r - 4 * u) / (0.6 * fs)) : null
    const lw = label ? (label.name.length + (label.count ? label.count.length + 2 : 0)) * 0.6 * fs : 0
    const span = Math.max(0, W - 2 * (m + r) - (label ? lw + 3 * u : 0))
    let best = { x: m + r, y: H / 2, score: -Infinity }
    for (let c = 0; c < 48; c++) {
      const x = m + r + rand() * span
      const y = m + r + rand() * Math.max(0, H - 2 * (m + r))
      let clear = 24 * u
      for (const p of out) clear = Math.min(clear, Math.hypot(p.x - x, p.y - y) - p.r - r)
      for (const R of rects) clear = Math.min(clear, toRect(R, x, y) - r)
      if (label) {
        const L = { x0: x + r + 3 * u, y0: y - fs * 0.65, x1: x + r + 3 * u + lw, y1: y + fs * 0.45 }
        for (const p of out) clear = Math.min(clear, toRect(L, p.x, p.y) - p.r)
        for (const R of rects) clear = Math.min(clear, gap(L, R))
      }
      // Las grandes, un poco hacia el centro: el cielo no se arma desde los bordes.
      const score = clear - (stars > 0 ? 0.08 * Math.hypot(x - W * 0.42, y - H / 2) : 0)
      if (score > best.score) best = { x, y, score }
    }
    const { x, y } = best
    if (label) rects.push({ x0: x + r + 3 * u, y0: y - fs * 0.65, x1: x + r + 3 * u + lw, y1: y + fs * 0.45 })
    out.push({ x, y, r, stars, label: label ? { x: x + r + 3 * u, y: y + fs * 0.35, ...label } : null })
  }
  return out
}

/** El radio base de un cielo en una caja: crece con el área. */
export const skyUnit = (W: number, H: number) => Math.sqrt(W * H) / 95

/**
 * Los nombres del cielo como texto aparte, para quien no puede escribir dentro de un
 * SVG (`next/og`): línea de base, nombre recortado y stars si entran.
 */
export function repoSkyLabels(
  total: number,
  starred: number[],
  names: string[],
  { width: W, height: H }: Pick<Box, "width" | "height">,
  fs: number,
) {
  return starSky(total, starred, names, W, H, skyUnit(W, H), fs).flatMap((s) => (s.label ? [s.label] : []))
}

/**
 * El cielo de mi GitHub (ver `starSky`). Con `names`, las estrellas grandes llevan el
 * nombre de su repo; sin nombres (el tile, que es chico) queda el cielo.
 *
 * Animado, las estrellas se encienden de la más grande a la más chica, las chicas
 * titilan y cada tanto cruza una estrella fugaz.
 */
export function RepoSky({
  total,
  starred,
  names,
  titles,
  labelSize,
  labelText = true,
  t = null,
  ...box
}: Box & {
  /** Cuántos repos tiene la cuenta: una estrella por cada uno. */
  total: number
  /** Stars de los repos que tienen, de mayor a menor. */
  starred: number[]
  /** Los nombres de los primeros, para escribirlos al lado de su estrella. */
  names?: string[]
  titles?: string[]
  /** Cuerpo de los nombres; por defecto 12. */
  labelSize?: number
  /** `false`: deja el lugar de los nombres sin escribirlos (la imagen los pone encima). */
  labelText?: boolean
}) {
  const { width: W, height: H, k = 1 } = box
  const u = skyUnit(W, H)
  const fs = names ? (labelSize ?? 12 * k) : 0
  const sky = starSky(total, starred, names ?? [], W, H, u, fs)
  if (!sky.length) return null
  const live = t !== null
  const rand = rng(91)
  const phase = sky.map(() => rand() * Math.PI * 2)

  // Una estrella fugaz cada 6,5 s, una vez encendido el cielo.
  const ft = live && t > 3 ? ((t - 3) % 6.5) / 0.9 : 2
  const shoot =
    ft < 1
      ? {
          x: W * (0.12 + 0.5 * easeInOut(ft)),
          y: H * (0.12 + 0.3 * easeInOut(ft)),
          o: Math.sin(Math.PI * ft),
        }
      : null

  return (
    <svg {...svgProps(box)}>
      {sky.map((s, i) => {
        const big = s.stars > 0
        const t0 = big ? 0.1 + i * 0.12 : 0.5 + (i / sky.length) * 1.4
        const p = live ? easeOutBack((t - t0) / 0.35) : 1
        if (p <= 0) return null
        if (!big) {
          const tw = live ? 0.55 + 0.45 * Math.sin(t * (1.3 + (i % 5) * 0.35) + phase[i]) : 0.8
          return (
            <circle key={i} cx={f(s.x)} cy={f(s.y)} r={f(s.r * p)} fill={VIZ.steel} fillOpacity={f(tw)} />
          )
        }
        const tw = live ? Math.pow(Math.max(0, Math.sin(t * 1.4 + phase[i])), 10) : 0
        const R = s.r * p * (1 + 0.12 * tw)
        const labelIn = live ? clamp01((t - t0 - 0.25) / 0.4) : 1
        return (
          <g key={i}>
            {titles?.[i] && <title>{titles[i]}</title>}
            <circle cx={f(s.x)} cy={f(s.y)} r={f(R * 1.25)} fill={VIZ.accent} fillOpacity={f(0.1 + 0.1 * tw)} />
            <path d={starPath(s.x, s.y, R)} fill={tw > 0.5 ? VIZ.accentSoft : VIZ.accent} />
            {tw > 0.05 && (
              <g stroke={VIZ.accentSoft} strokeWidth={f(1 * k)} strokeLinecap="round" opacity={f(tw)}>
                <line x1={f(s.x - R * 1.9)} y1={f(s.y)} x2={f(s.x - R * 1.4)} y2={f(s.y)} />
                <line x1={f(s.x + R * 1.4)} y1={f(s.y)} x2={f(s.x + R * 1.9)} y2={f(s.y)} />
                <line x1={f(s.x)} y1={f(s.y - R * 1.9)} x2={f(s.x)} y2={f(s.y - R * 1.4)} />
              </g>
            )}
            {s.label && labelText && labelIn > 0 && (
              <text
                x={f(s.label.x)}
                y={f(s.label.y)}
                fontSize={f(fs)}
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                fill={VIZ.steel}
                opacity={f(labelIn)}
              >
                {s.label.name}
                {s.label.count && <tspan fill={VIZ.accent}>{` ${s.label.count}\u2605`}</tspan>}
              </text>
            )}
          </g>
        )
      })}
      {shoot && (
        <line
          x1={f(shoot.x - W * 0.08)}
          y1={f(shoot.y - H * 0.048)}
          x2={f(shoot.x)}
          y2={f(shoot.y)}
          stroke={VIZ.accentSoft}
          strokeWidth={f(1.2 * k)}
          strokeLinecap="round"
          opacity={f(shoot.o)}
        />
      )}
    </svg>
  )
}

/* ──────────────────────────────── el libro ─────────────────────────────────── */

const BOOK = { open: 0.7, first: 0.8, perLine: 0.42 }

/** Un renglón manuscrito: una onda irregular, siempre la misma para el mismo índice. */
function scribble(x0: number, len: number, y: number, amp: number, seed: number, W: number) {
  const rand = rng(seed)
  const ph1 = rand() * 6
  const ph2 = rand() * 6
  const step = W / 140
  const pts: [number, number][] = []
  for (let x = x0; x <= x0 + len + 0.01; x += step) {
    const u = ((x - x0) / W) * 160
    pts.push([x, y + amp * (0.65 * Math.sin(u * 0.95 + ph1) + 0.35 * Math.sin(u * 2.6 + ph2))])
  }
  return pts
}

function at(pts: [number, number][], p: number): [number, number] {
  const i = Math.min(pts.length - 1, Math.max(0, p * (pts.length - 1)))
  const lo = Math.floor(i)
  const hi = Math.min(pts.length - 1, lo + 1)
  const e = i - lo
  return [pts[lo][0] + (pts[hi][0] - pts[lo][0]) * e, pts[lo][1] + (pts[hi][1] - pts[lo][1]) * e]
}

/**
 * Un libro abierto que se escribe solo: una línea por pieza publicada, en orden, y
 * las de este mes en naranja. La lapicera escribe renglón por renglón y después queda
 * flotando sobre el último, lista para el que sigue.
 */
export function Book({
  count,
  highlight,
  titles,
  t = null,
  ...box
}: Box & { count: number; highlight: number; titles?: string[] }) {
  const { width: W, height: H, k = 1 } = box
  if (count < 1) return null
  const live = t !== null

  // Hasta 24 renglones: pasado eso, cada renglón cuenta más de una pieza.
  const per = Math.ceil(count / 24)
  const lines = Math.ceil(count / per)
  const hl = Math.ceil(highlight / per)
  const perPage = Math.ceil(lines / 2)

  const spine = W / 2
  const top = H * 0.1
  const bottom = H * 0.95
  const ox = W * 0.03
  const sag = H * 0.08

  const pagePath = (side: -1 | 1) => {
    const edge = spine + side * (spine - ox)
    const mid = spine + side * (spine - ox) * 0.45
    return `M${spine},${f(top + sag * 0.6)} Q${f(mid)},${f(top - sag)} ${f(edge)},${f(top)} L${f(edge)},${f(bottom - sag * 0.5)} Q${f(mid)},${f(bottom - sag * 1.6)} ${spine},${f(bottom)} Z`
  }

  const y0 = top + H * 0.17
  const y1 = bottom - H * 0.19
  const sp = perPage > 1 ? (y1 - y0) / (perPage - 1) : 0
  const amp = Math.min(sp * 0.16, H * 0.02)
  const rand = rng(23)
  const rows = Array.from({ length: lines }, (_, i) => {
    const page = i < perPage ? -1 : 1
    const row = i % perPage
    const xa = page < 0 ? ox + W * 0.06 : spine + W * 0.05
    const xb = page < 0 ? spine - W * 0.05 : W - ox - W * 0.06
    const lastOfPage = row === perPage - 1 || i === lines - 1
    const len = (xb - xa) * (lastOfPage ? 0.4 + rand() * 0.2 : 0.72 + rand() * 0.28)
    return { page, pts: scribble(xa, len, y0 + row * sp, amp, 100 + i, W) }
  })

  const open = live ? easeOut(t / BOOK.open) : 1
  const progress = (i: number) =>
    live ? clamp01((t - BOOK.first - i * BOOK.perLine) / (BOOK.perLine * 0.9)) : 1
  const writing = live ? Math.floor((t - BOOK.first) / BOOK.perLine) : lines
  const done = writing >= lines

  // La lapicera: escribiendo, va en la punta del renglón actual y tiembla como una
  // mano; terminada, flota sobre el final del último.
  let pen: { x: number; y: number } | null = null
  if (open >= 1 || !live) {
    if (!done && writing >= 0) {
      const [x, y] = at(rows[writing].pts, progress(writing))
      pen = { x, y: y + (live ? 0.35 * k * Math.sin(t * 38) : 0) }
    } else if (done) {
      const last = rows[lines - 1].pts.at(-1)!
      const lift = live ? (0.5 + 0.5 * Math.sin(t * 2.2)) * H * 0.07 : H * 0.05
      pen = { x: last[0] + W * 0.015, y: last[1] - lift }
    } else {
      const [x, y] = rows[0].pts[0]
      pen = { x, y: y - H * 0.06 }
    }
  }
  const pw = H * 0.065
  const pl = H * 0.46

  const page = (side: -1 | 1) => (
    <g transform={`translate(${spine} 0) scale(${f(open)} 1) translate(${-spine} 0)`}>
      {/* El canto de las hojas, apenas corrido: el libro tiene espesor. */}
      <path d={pagePath(side)} transform={`translate(0 ${f(1.6 * k)})`} fill={VIZ.pageEdge} />
      <path d={pagePath(side)} fill={VIZ.page} stroke={VIZ.pageEdge} strokeWidth={0.8 * k} />
      {rows.map((r, i) => {
        if (r.page !== side) return null
        const p = progress(i)
        if (p <= 0) return null
        return (
          <path
            key={i}
            d={`M${r.pts.map(([x, y]) => `${f(x)},${f(y)}`).join(" L")}`}
            fill="none"
            stroke={i >= lines - hl ? VIZ.accent : VIZ.ink}
            strokeWidth={1.15 * k}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - p}
          >
            {per === 1 && titles?.[i] && <title>{titles[i]}</title>}
          </path>
        )
      })}
    </g>
  )

  return (
    <svg {...svgProps(box)}>
      {page(-1)}
      {page(1)}
      <line x1={spine} y1={f(top + sag * 0.6)} x2={spine} y2={f(bottom)} stroke={VIZ.muted} strokeWidth={1 * k} />
      {pen && (
        <g transform={`translate(${f(pen.x)} ${f(pen.y)}) rotate(34)`}>
          <path d={`M0,0 L${f(-pw / 2)},${f(-pw * 1.7)} L${f(pw / 2)},${f(-pw * 1.7)} Z`} fill={VIZ.steel} />
          <rect x={f(-pw / 2)} y={f(-pl)} width={f(pw)} height={f(pl - pw * 1.7)} rx={f(pw / 2)} fill={VIZ.accent} />
          <rect x={f(-pw / 2)} y={f(-pw * 1.7 - pw * 0.9)} width={f(pw)} height={f(pw * 0.6)} fill={VIZ.accentSoft} />
        </g>
      )}
    </svg>
  )
}

/* ──────────────────────────── X: las visualizaciones ─────────────────────────── */

/** Cuántas visualizaciones vale un punto. */
export const VIEWS_PER_DOT = 50_000

/**
 * El alcance en X como una espiral de puntos que sale de un centro: un punto cada
 * 50.000 visualizaciones. Los naranjas son la parte del post récord.
 */
export function Reach({
  views,
  top = 0,
  t = null,
  ...box
}: Box & { views: number; top?: number }) {
  const { width: W, height: H, k = 1 } = box
  const n = Math.max(1, Math.round(views / VIEWS_PER_DOT))
  const hot = Math.round(top / VIEWS_PER_DOT)
  const live = t !== null
  const cx = W / 2
  const cy = H / 2
  const rx = W / 2 - 3 * k
  const ry = H / 2 - 3 * k
  const dots = Array.from({ length: n }, (_, i) => {
    const r = Math.sqrt((i + 0.6) / n)
    const a = i * 2.39996
    return { x: cx + Math.cos(a) * r * rx, y: cy + Math.sin(a) * r * ry, i }
  })
  // Una onda sale del centro cada 3,2 s.
  const wave = live && t > 2.4 ? ((t - 2.4) % 3.2) / 3.2 : -1
  const dot = Math.max(1.3 * k, (Math.min(rx, ry) / Math.sqrt(n)) * 0.5)
  return (
    <svg {...svgProps(box)}>
      {wave >= 0 && (
        <ellipse
          cx={cx}
          cy={cy}
          rx={f(rx * easeOut(wave))}
          ry={f(ry * easeOut(wave))}
          fill="none"
          stroke={VIZ.accent}
          strokeOpacity={0.45 * (1 - wave)}
          strokeWidth={1 * k}
        />
      )}
      {dots.map((d) => {
        const p = live ? easeOut((t - 0.3 - (d.i / n) * 2) / 0.5) : 1
        if (p <= 0) return null
        const isHot = d.i < hot
        return (
          <circle
            key={d.i}
            cx={f(cx + (d.x - cx) * p)}
            cy={f(cy + (d.y - cy) * p)}
            r={f(dot * (isHot ? 1.25 : 1))}
            fill={isHot ? VIZ.accent : VIZ.accentSoft}
            fillOpacity={isHot ? 1 : 0.55}
          />
        )
      })}
      <circle cx={cx} cy={cy} r={f(dot * 1.9)} fill={VIZ.accent} />
    </svg>
  )
}

/* ───────────────────────────── X: los seguidores ────────────────────────────── */

/** Cuántos seguidores vale un punto. */
export const FOLLOWERS_PER_DOT = 50

/**
 * Los seguidores como órbitas alrededor de una cara (la pone el que lo usa, encima,
 * en el centro): un punto cada 50. Entran de a uno y después giran despacio.
 */
export function Followers({ count, t = null, ...box }: Box & { count: number }) {
  const { width: W, height: H, k = 1 } = box
  const n = Math.max(1, Math.round(count / FOLLOWERS_PER_DOT))
  const live = t !== null
  const cx = W / 2
  const cy = H / 2
  const face = Math.min(W, H) * 0.2
  const rings = [0.45, 0.72, 1]
  const weights = rings.map((r) => r)
  const sum = weights.reduce((a, b) => a + b, 0)
  const counts = weights.map((w) => Math.round((n * w) / sum))
  counts[2] += n - counts.reduce((a, b) => a + b, 0)
  const maxR = { x: W / 2 - 3 * k, y: H / 2 - 3 * k }
  const minR = face * 1.35
  let idx = 0
  const dots: { x: number; y: number; i: number }[] = []
  rings.forEach((r, j) => {
    const rx = minR + (maxR.x - minR) * r
    const ry = minR * 0.8 + (maxR.y - minR * 0.8) * r
    const spin = live ? t * (0.12 - j * 0.03) * (j % 2 ? -1 : 1) : 0
    for (let i = 0; i < counts[j]; i++) {
      const a = (i / counts[j]) * Math.PI * 2 + j * 0.7 + spin
      dots.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, i: idx++ })
    }
  })
  const dot = Math.max(1, 1.3 * k)
  return (
    <svg {...svgProps(box)}>
      {rings.map((r, j) => (
        <ellipse
          key={j}
          cx={cx}
          cy={cy}
          rx={f(minR + (maxR.x - minR) * r)}
          ry={f(minR * 0.8 + (maxR.y - minR * 0.8) * r)}
          fill="none"
          stroke={VIZ.grid}
          strokeWidth={0.8 * k}
        />
      ))}
      {dots.map((d) => {
        const p = live ? easeOutBack((t - 0.4 - (d.i / n) * 2.2) / 0.5) : 1
        if (p <= 0) return null
        return <circle key={d.i} cx={f(d.x)} cy={f(d.y)} r={f(dot * p)} fill={VIZ.accent} />
      })}
      <circle cx={cx} cy={cy} r={f(face + 1.5 * k)} fill={VIZ.accent} />
    </svg>
  )
}
