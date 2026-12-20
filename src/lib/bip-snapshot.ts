import { cache } from "react"
import { getAllPosts, getBlogStats } from "@/lib/blog"
import { getAllReflexiones } from "@/lib/reflexiones"
import { getAllNotes, getAllConceptParams } from "@/lib/notes"
import { getGitHubStats } from "@/lib/github"
import type { CumulativePoint } from "@/lib/tegu"
import { bip, daysSince, STALE_AFTER_DAYS } from "@/data/bip"
import { repos } from "@/data/opensource"

/**
 * Todos los números de `/building-in-public`, juntos, en un solo objeto.
 *
 * **Una fuente para dos superficies.** La página y la imagen para compartir
 * (`/api/bip-card/...`) leen de acá. Si cada una armara sus números por su cuenta,
 * la primera vez que alguien tocara una la imagen publicaría otra cifra que la
 * página — y la imagen es la que viaja.
 *
 * Mismas reglas que el resto de la página: lo derivable se deriva, lo manual sale de
 * `src/data/bip.ts` con su fecha, y lo que no responde **no se dibuja** — nunca un 0.
 */

/** Cuántos meses entran en las mini-series de la card. */
const WINDOW = 12

export type Stamp = { dates: string[]; stale: boolean }

export type BipSnapshot = {
  /** Fecha del render, YYYY-MM-DD. Es la que lleva la imagen exportada. */
  asOf: string
  tegu: {
    users: number
    pros: number
    requests: number
    stamp: Stamp
    /** Usuarios registrados por mes, de los hitos publicados, para el gráfico grande. */
    cumulative: CumulativePoint[]
    /** Últimos 12 meses de esa curva, para la sparkline de la card. */
    spark: number[]
  }
  docta: { builders: number; stamp: Stamp }
  /** X: visualizaciones totales, las del post récord y seguidores. */
  x: { views: number; topPost: number; followers: number; stamp: Stamp }
  github: {
    stars: number
    forks: number
    repos: number
    followers: number
    /** Stars por repo, de mayor a menor. Sale de `src/data/opensource.ts`. */
    byRepo: { name: string; url: string; stars: number }[]
  }
  writing: {
    pieces: number
    words: number
    books: number
    concepts: number
    /** Piezas por mes, últimos 12 meses corridos, con los meses vacíos en 0. */
    monthly: { month: string; added: number }[]
    /** Acumulado por mes, para la curva grande. */
    cumulative: CumulativePoint[]
    /** Cada pieza, ordenada de la más vieja a la más nueva. */
    all: { date: string; title: string; href: string }[]
  }
}

function stamp(...measuredAt: string[]): Stamp {
  const dates = [...new Set(measuredAt)].sort()
  return { dates, stale: daysSince(dates[0]) > STALE_AFTER_DAYS }
}

function monthKey(y: number, m: number) {
  return `${y}-${String(m).padStart(2, "0")}`
}

/** Los últimos `n` meses hasta `today`, inclusive, en orden. */
function lastMonths(n: number, today = new Date()): string[] {
  const out: string[] = []
  let y = today.getUTCFullYear()
  let m = today.getUTCMonth() + 1
  for (let i = 0; i < n; i++) {
    out.unshift(monthKey(y, m))
    m === 1 ? ((y -= 1), (m = 12)) : (m -= 1)
  }
  return out
}

/**
 * Hitos sueltos → un punto por mes. Entre dos hitos, línea recta: solo para que la
 * curva tenga forma y la proyección un ritmo; ningún valor interpolado se publica.
 */
function monthlyCurve(points: readonly { month: string; total: number }[]): CumulativePoint[] {
  const idx = (k: string) => {
    const [y, m] = k.split("-").map(Number)
    return y * 12 + (m - 1)
  }
  const sorted = [...points].sort((a, b) => idx(a.month) - idx(b.month))
  const out: CumulativePoint[] = []
  for (let i = 0; i < sorted.length; i++) {
    const a = sorted[i]
    const b = sorted[i + 1]
    const span = b ? idx(b.month) - idx(a.month) : 1
    for (let j = 0; j < span; j++) {
      const at = idx(a.month) + j
      const total = b ? Math.round(a.total + ((b.total - a.total) * j) / span) : a.total
      const prev = out.length ? out[out.length - 1].total : 0
      out.push({ month: monthKey(Math.floor(at / 12), (at % 12) + 1), total, added: total - prev })
    }
  }
  return out
}

export const getBipSnapshot = cache(async (): Promise<BipSnapshot> => {
  const github = await getGitHubStats()
  const blog = getBlogStats()
  const posts = getAllPosts()
  const reflexiones = getAllReflexiones()

  const all = [
    ...posts.map((p) => ({ date: p.date, title: p.title, href: `/${p.slug}` })),
    ...reflexiones.map((r) => ({ date: r.date, title: r.title, href: `/reflexiones/${r.slug}` })),
  ].sort((a, b) => (a.date < b.date ? -1 : 1))

  const byMonth = new Map<string, number>()
  for (const p of all) {
    const key = p.date.slice(0, 7)
    byMonth.set(key, (byMonth.get(key) ?? 0) + 1)
  }

  // La curva grande sale solo de los meses con piezas (es la que ya estaba).
  let running = 0
  const cumulative = [...byMonth.entries()]
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([month, added]) => {
      running += added
      return { month, total: running, added }
    })

  // Las columnas de la card sí rellenan los meses vacíos: un mes sin publicar es un
  // dato, y saltearlo dibujaría un ritmo que no hubo.
  const monthly = lastMonths(WINDOW).map((month) => ({ month, added: byMonth.get(month) ?? 0 }))

  // Usuarios de Tegu: los hitos publicados y, al final, el número de hoy.
  const teguUsers = monthlyCurve([
    ...bip.teguUsersMilestones.value,
    { month: bip.teguRegisteredUsers.measuredAt.slice(0, 7), total: bip.teguRegisteredUsers.value },
  ])
  const teguSpark = (() => {
    if (!teguUsers.length) return []
    const byKey = new Map(teguUsers.map((p) => [p.month, p.total]))
    const lastPoint = teguUsers[teguUsers.length - 1]
    // Antes del lanzamiento es 0; después del último hito, el último conocido.
    return lastMonths(WINDOW).map((m) => byKey.get(m) ?? (m > lastPoint.month ? lastPoint.total : 0))
  })()

  return {
    asOf: new Date().toISOString().slice(0, 10),
    tegu: {
      users: bip.teguRegisteredUsers.value,
      pros: bip.teguProfessionals.value,
      requests: bip.teguRequests.value,
      stamp: stamp(
        bip.teguRegisteredUsers.measuredAt,
        bip.teguProfessionals.measuredAt,
        bip.teguRequests.measuredAt,
      ),
      cumulative: teguUsers,
      spark: teguSpark,
    },
    docta: {
      builders: bip.doctaValleyBuilders.value,
      stamp: stamp(bip.doctaValleyBuilders.measuredAt),
    },
    x: {
      views: bip.reach.value.views,
      topPost: bip.reach.value.topPost,
      followers: bip.reach.value.followers,
      stamp: stamp(bip.reach.measuredAt),
    },
    github: {
      stars: github.totalStars,
      forks: github.totalForks,
      repos: github.totalRepos,
      followers: github.followers,
      byRepo: [...repos]
        .filter((r) => r.stars > 0)
        .sort((a, b) => b.stars - a.stars)
        .map((r) => ({ name: r.name, url: r.url, stars: r.stars })),
    },
    writing: {
      pieces: all.length,
      words: blog.words,
      books: getAllNotes().length,
      concepts: getAllConceptParams().length,
      monthly,
      cumulative,
      all,
    },
  }
})

/**
 * "16 dic", "5–16 dic" o "24 nov – 16 dic": cuándo se midieron los números manuales
 * de un bloque. Un rango en vez de una sola fecha, porque redondear a una sola sería
 * mentir sobre alguno de los números.
 */
export function formatStamp(dates: string[], locale: string): string {
  const fmt = (iso: string, withMonth = true) =>
    new Intl.DateTimeFormat(locale === "es" ? "es-AR" : "en-US", {
      day: "numeric",
      ...(withMonth ? { month: "short" } : {}),
      timeZone: "UTC",
    })
      .format(new Date(iso))
      .replace(".", "")
  if (!dates.length) return ""
  const first = dates[0]
  const last = dates[dates.length - 1]
  if (first === last) return fmt(last)
  if (first.slice(0, 7) === last.slice(0, 7)) {
    // Mismo mes: "5–16 dic" / "Dec 5–16".
    const [a, b] = [fmt(first, false), fmt(last)]
    return locale === "es" ? `${a}–${b}` : `${b.split(" ")[0]} ${a}–${b.split(" ")[1]}`
  }
  return `${fmt(first)} – ${fmt(last)}`
}
