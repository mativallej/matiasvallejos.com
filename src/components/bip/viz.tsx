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
 * **Cada forma es el dato, no una decoración encima.** La red tiene un nodo cada 10
 * builders; cada rama es un repo y su altura son sus stars; cada línea escrita en el
 * libro es una pieza publicada, y las de este mes van en naranja.
 *
 * **Color:** un solo acento, el naranja de la marca. Pintar cada producto de otro
 * color fallaba el validador (el oro y el verde de la paleta quedan a ΔE 8).
 */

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
export const ICON_PATHS = { github: GITHUB_MARK, pen: PEN }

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
  const c1 = 1.70158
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

export function Sparkline({ values, t = null, ...box }: Box & { values: number[] }) {
  const { width: W, height: H, k = 1 } = box
  if (values.length < 2) return null
  const pad = { t: 6 * k, r: 6 * k, b: 1 * k, l: 0 }
  const max = Math.max(...values, 1)
  const x = (i: number) => pad.l + (i / (values.length - 1)) * (W - pad.l - pad.r)
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b)
  const line = values.map((v, i) => `${i ? "L" : "M"}${f(x(i))},${f(y(v))}`).join(" ")
  const area = `${line} L${f(x(values.length - 1))},${H - pad.b} L${x(0)},${H - pad.b} Z`
  const ex = x(values.length - 1)
  const ey = y(values[values.length - 1])
  const live = t !== null
  const draw = live ? easeOut(t / 1.2) : 1
  // El punto final late: el número sigue moviéndose, es "en vivo".
  const ping = live && draw >= 1 ? ((t - 1.2) % 2.2) / 2.2 : -1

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

/* ─────────────────────────────── árbol de git ──────────────────────────────── */

function starPath(cx: number, cy: number, R: number) {
  const r = R * 0.45
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const rad = i % 2 ? r : R
    return `${f(cx + rad * Math.cos(a))},${f(cy + rad * Math.sin(a))}`
  })
  return `M${pts.join(" L")} Z`
}

/** El mark de GitHub, 16×16, para la raíz del árbol. */
const GH_ROOT = GITHUB_MARK

type Pt = [number, number]
const lerp = (a: Pt, b: Pt, p: number): Pt => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p]

/** El tramo `[0, g]` de una cuadrática: así una rama crece sin depender de dasharray. */
function quadUpTo(p0: Pt, c: Pt, p1: Pt, g: number) {
  const a = lerp(p0, c, g)
  const end = lerp(a, lerp(c, p1, g), g)
  return { d: `M${f(p0[0])},${f(p0[1])} Q${f(a[0])},${f(a[1])} ${f(end[0])},${f(end[1])}`, end }
}

/**
 * Mi GitHub como una rama: nace en la raíz (el mark) abajo a la izquierda y sube en
 * curva; de ella sale **una bifurcación por repo** —tantas como repos tiene la cuenta,
 * un dato en vivo—, alternando a cada lado y apuntando hacia adelante, como crece una
 * rama de verdad. Los repos con stars son las ramas largas de arriba, con su estrella
 * en la punta: cuanto más stars, más alto llegan. El resto son ramitas con un brote.
 */
export function RepoTree({
  total,
  starred,
  titles,
  t = null,
  ...box
}: Box & {
  /** Cuántos repos tiene la cuenta: una bifurcación por cada uno. */
  total: number
  /** Stars de los repos destacados, de mayor a menor. */
  starred: number[]
  titles?: string[]
}) {
  const { width: W, height: H, k = 1 } = box
  const n = Math.max(Math.min(total, 40), starred.length)
  if (!n) return null
  const live = t !== null
  const rand = rng(31)
  const m = 2 * k

  // main: una S que sube de la raíz a la punta.
  const root: Pt = [7 * k, H - 8 * k]
  const P: Pt[] = [root, [W * 0.36, H - 8 * k], [W * 0.58, H * 0.3], [W - 3 * k, H * 0.16]]
  const bez = (u: number): Pt => {
    const v = 1 - u
    return [
      v * v * v * P[0][0] + 3 * v * v * u * P[1][0] + 3 * v * u * u * P[2][0] + u * u * u * P[3][0],
      v * v * v * P[0][1] + 3 * v * v * u * P[1][1] + 3 * v * u * u * P[2][1] + u * u * u * P[3][1],
    ]
  }
  const SEG = 64
  const pts = Array.from({ length: SEG + 1 }, (_, i) => bez(i / SEG))
  const acc = [0]
  for (let i = 1; i <= SEG; i++)
    acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const L = acc[SEG]
  /** Punto y ángulo de la tangente a una fracción `s` del largo de main. */
  const along = (s: number) => {
    const target = clamp01(s) * L
    let i = 1
    while (i < SEG && acc[i] < target) i++
    const p = (target - acc[i - 1]) / (acc[i] - acc[i - 1] || 1)
    const a = pts[i - 1]
    const b = pts[i]
    return { p: lerp(a, b, p), ang: Math.atan2(b[1] - a[1], b[0] - a[0]) }
  }
  /** Cuánto se puede avanzar desde `o` en el ángulo `ang` sin salir de la caja. */
  const room = (o: Pt, ang: number) => {
    const dx = Math.cos(ang)
    const dy = Math.sin(ang)
    const tx = dx > 0 ? (W - m - o[0]) / dx : dx < 0 ? (m - o[0]) / dx : Infinity
    const ty = dy > 0 ? (H - m - o[1]) / dy : dy < 0 ? (m - o[1]) / dy : Infinity
    return Math.max(0, Math.min(tx, ty))
  }

  // Una bifurcación por repo, repartidas a lo largo de main, alternando lados.
  const slots = Array.from({ length: n }, (_, i) => ({
    s: 0.1 + ((i + 0.5) / n) * 0.88,
    up: i % 2 === 0,
    stars: -1,
    title: undefined as string | undefined,
    jitter: rand(),
  }))
  // Los destacados van arriba, espaciados (de cada dos ramas de arriba, una), y los de
  // más stars cerca de la base, donde hay más alto. Se espacia antes de ordenar por
  // distancia: al revés, las alternas caen todas del mismo lado.
  const prefer = 0.36
  const byPrefer = (list: typeof slots) =>
    [...list].sort((a, b) => Math.abs(a.s - prefer) - Math.abs(b.s - prefer))
  const ups = slots.filter((o) => o.up)
  const pick = byPrefer(ups.filter((_, j) => j % 2 === 0)).concat(byPrefer(ups.filter((_, j) => j % 2 === 1)))
  const max = Math.max(...starred, 1)
  starred.forEach((v, j) => {
    const slot = pick[j]
    if (!slot) return
    slot.stars = v
    slot.title = titles?.[j]
  })

  const R = 3.8 * k
  const SPREAD = (50 * Math.PI) / 180
  const grow0 = 1.2
  const mainDraw = live ? easeOut(t / grow0) : 1
  // Un commit recorre main en loop, una vez armado el árbol.
  const pulse = live && t > 2 ? ((t - 2) % 2.8) / 2.8 : -1

  const branches = slots.map((o, i) => {
    const { p: base, ang: tang } = along(o.s)
    const side = o.up ? -1 : 1
    const sway = live ? Math.sin(t * 1.1 + i * 0.8) * 0.04 : 0
    const ang = tang + side * SPREAD * (0.8 + 0.45 * o.jitter) + sway
    const starredBranch = o.stars >= 0
    const space = room(base, ang) - (starredBranch ? R * 1.2 : 1.5 * k)
    const twig = 13 * k * (0.5 + o.jitter * 0.75) * (1 - 0.45 * o.s)
    const len = Math.max(
      2 * k,
      starredBranch ? Math.min(space, 12 * k + (o.stars / max) * (space - 12 * k)) : Math.min(space, twig),
    )
    const end: Pt = [base[0] + len * Math.cos(ang), base[1] + len * Math.sin(ang)]
    // Sale pegada a main y se abre: el control apunta más cerca de la tangente.
    const cAng = tang + side * SPREAD * 0.3
    const ctrl: Pt = [base[0] + len * 0.5 * Math.cos(cAng), base[1] + len * 0.5 * Math.sin(cAng)]
    const t0 = 0.1 + o.s * grow0
    const grow = live ? easeOut((t - t0) / 0.45) : 1
    const pop = live ? easeOutBack((t - t0 - 0.35) / 0.35) : 1
    const tw = live && starredBranch ? Math.pow(Math.max(0, Math.sin(t * 1.7 + i * 1.3)), 8) : 0
    const flash = pulse >= 0 ? Math.max(0, 1 - Math.abs(pulse - o.s) / 0.05) : 0
    return { o, i, base, ctrl, end, grow, pop, tw, flash, starredBranch }
  })

  // main se afina de la raíz a la punta: tramos de ancho decreciente.
  const shown = Math.round(mainDraw * SEG)
  const pulseAt = pulse >= 0 ? along(pulse).p : null

  return (
    <svg {...svgProps(box)}>
      {branches.map((b) => {
        if (b.grow <= 0) return null
        const { d, end } = quadUpTo(b.base, b.ctrl, b.end, b.grow)
        return (
          <g key={b.i}>
            {b.o.title && <title>{b.o.title}</title>}
            <path
              d={d}
              fill="none"
              stroke={b.starredBranch ? VIZ.accent : VIZ.muted}
              strokeWidth={f((b.starredBranch ? 1.5 : 1) * k)}
              strokeLinecap="round"
            />
            {b.pop > 0 && b.starredBranch && (
              <g>
                <path d={starPath(end[0], end[1], R * b.pop * (1 + 0.25 * b.tw) + 1.3 * k)} fill={VIZ.surface} />
                <path
                  d={starPath(end[0], end[1], R * b.pop * (1 + 0.25 * b.tw))}
                  fill={b.tw > 0.5 || b.flash > 0.5 ? VIZ.accentSoft : VIZ.accent}
                />
                {b.tw > 0.05 && (
                  <g stroke={VIZ.accentSoft} strokeWidth={f(1 * k)} strokeLinecap="round" opacity={f(b.tw)}>
                    <line x1={f(end[0] + R * 1.5)} y1={f(end[1] - R * 1.5)} x2={f(end[0] + R * 2.3)} y2={f(end[1] - R * 2.3)} />
                    <line x1={f(end[0] - R * 1.5)} y1={f(end[1] - R * 1.5)} x2={f(end[0] - R * 2.3)} y2={f(end[1] - R * 2.3)} />
                  </g>
                )}
              </g>
            )}
            {b.pop > 0 && !b.starredBranch && (
              <circle
                cx={f(end[0])}
                cy={f(end[1])}
                r={f(1.4 * k * b.pop * (1 + 0.7 * b.flash))}
                fill={b.flash > 0.2 ? VIZ.accentSoft : VIZ.muted}
              />
            )}
          </g>
        )
      })}
      {/* main: la rama gruesa, encima de donde nacen las demás. */}
      <g stroke={VIZ.accent} strokeLinecap="round" fill="none">
        {pts.slice(1, shown + 1).map((p, i) => (
          <line
            key={i}
            x1={f(pts[i][0])}
            y1={f(pts[i][1])}
            x2={f(p[0])}
            y2={f(p[1])}
            strokeWidth={f((3 - 1.7 * (i / SEG)) * k)}
          />
        ))}
      </g>
      {pulseAt && (
        <g>
          <circle cx={f(pulseAt[0])} cy={f(pulseAt[1])} r={f(4.5 * k)} fill={VIZ.accentSoft} fillOpacity={0.25} />
          <circle cx={f(pulseAt[0])} cy={f(pulseAt[1])} r={f(2 * k)} fill={VIZ.accentSoft} />
        </g>
      )}
      {/* La raíz: mi GitHub. */}
      <circle cx={f(root[0])} cy={f(root[1])} r={f(6 * k)} fill={VIZ.surface} stroke={VIZ.accent} strokeWidth={f(1.4 * k)} />
      <g transform={`translate(${f(root[0] - 4.2 * k)} ${f(root[1] - 4.2 * k)}) scale(${f((8.4 * k) / 16)})`}>
        <path d={GH_ROOT} fill={VIZ.steel} />
      </g>
    </svg>
  )
}

/* ──────────────────────────────── el libro ─────────────────────────────────── */

const BOOK = { open: 0.7, first: 0.8, perLine: 0.26 }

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
