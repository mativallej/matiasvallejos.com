/**
 * Las métricas de Tegu que salen de su API pública, sin autenticación.
 *
 * **Por qué en vivo y no a mano.** Esta es la página cuyo valor entero es que los
 * números sean reales; un tablero que se edita a mano decae en público. Todo lo que
 * se puede derivar, se deriva — y lo que no, lleva su fecha de medición al lado
 * (`src/data/bip.ts`).
 *
 * **Qué número manda y por qué.** Los trabajos terminados, no los usuarios
 * registrados. Un registro no prueba nada —alguien que se anotó y nunca volvió cuenta
 * igual— y nadie lo puede verificar desde afuera. Un trabajo terminado sí: sale de un
 * endpoint público que cualquiera chequea. El número es más chico y vale más.
 *
 * ⚠️ **Dos trampas de esta API, heredadas de medirla en tegu-landing:**
 * 1. `/public/works` topea en 50 por llamada aunque pidas 100. El corpus completo sale
 *    de `/public/works/index`, que pagina por cursor (`nextCursor` → `before`).
 * 2. `/public/reviews` ignora `offset`: una sola llamada con `limit` alto.
 *
 * Si la API no responde, la página se sirve igual **sin el bloque**, nunca con ceros:
 * un cero inventado no se distingue de un cero medido.
 */

const API = "https://api.tegu.ar"
/** 6 horas. El loop de Tegu publica un trabajo cada varias horas; más fino es ruido. */
const REVALIDATE = 21_600

/** Un punto de la curva acumulada: mes y total de trabajos hasta ese mes. */
export type CumulativePoint = { month: string; total: number; added: number }

export type TeguMetrics = {
  works: number
  withPhoto: number
  withComment: number
  withRating: number
  withNone: number
  pros: number
  reviews: number
  /** ISO del trabajo más reciente — es lo que prueba que el marketplace está vivo. */
  lastWorkAt: string | null
  /** La curva del 0 a hoy, por mes. Es el unico grafico que prueba el arco entero. */
  cumulative: CumulativePoint[]
}

async function json<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API}${path}`, {
      next: { revalidate: REVALIDATE },
      headers: { Accept: "application/json" },
    })
    return res.ok ? ((await res.json()) as T) : null
  } catch {
    return null
  }
}

type IndexWork = { completedAt: string; proof: "photo" | "comment" | "rating" | "none" }

/**
 * `proof` es una jerarquía, no un conjunto de flags: `"comment"` significa *tiene
 * comentario **y no** tiene foto*. Por eso "con comentario" suma `photo` también —
 * un trabajo con foto y comentario llega como `photo`.
 */
export async function getTeguMetrics(): Promise<TeguMetrics | null> {
  const works: IndexWork[] = []
  let before: string | undefined

  for (let page = 0; page < 40; page++) {
    const q = `?limit=200${before ? `&before=${encodeURIComponent(before)}` : ""}`
    const data = await json<{ works: IndexWork[]; nextCursor?: string }>(
      `/public/works/index${q}`,
    )
    if (!data?.works?.length) break
    works.push(...data.works)
    if (!data.nextCursor) break
    before = data.nextCursor
  }

  if (!works.length) return null

  const [workers, reviews] = await Promise.all([
    json<{ workers: unknown[] }>("/public/workers?limit=500"),
    json<{ reviews: unknown[] }>("/public/reviews?limit=500"),
  ])

  const lastWorkAt = works
    .map((w) => w.completedAt)
    .filter(Boolean)
    .sort()
    .at(-1) ?? null

  // La curva acumulada: agrupar por mes y sumar hacia adelante. Los meses sin
  // trabajos se rellenan para que la pendiente no mienta — un hueco dibujado como
  // linea recta entre dos puntos lejanos inventa crecimiento que no paso.
  const byMonth = new Map<string, number>()
  for (const w of works) {
    const m = w.completedAt?.slice(0, 7)
    if (m) byMonth.set(m, (byMonth.get(m) ?? 0) + 1)
  }
  const months = [...byMonth.keys()].sort()
  const cumulative: CumulativePoint[] = []
  if (months.length) {
    const [y0, m0] = months[0].split("-").map(Number)
    const [y1, m1] = months[months.length - 1].split("-").map(Number)
    let running = 0
    for (let y = y0, m = m0; y < y1 || (y === y1 && m <= m1); m === 12 ? ((y += 1), (m = 1)) : (m += 1)) {
      const key = `${y}-${String(m).padStart(2, "0")}`
      const added = byMonth.get(key) ?? 0
      running += added
      cumulative.push({ month: key, total: running, added })
    }
  }

  return {
    works: works.length,
    cumulative,
    withPhoto: works.filter((w) => w.proof === "photo").length,
    withComment: works.filter((w) => w.proof === "photo" || w.proof === "comment").length,
    withRating: works.filter((w) => w.proof === "rating").length,
    withNone: works.filter((w) => w.proof === "none").length,
    pros: workers?.workers?.length ?? 0,
    reviews: reviews?.reviews?.length ?? 0,
    lastWorkAt,
  }
}
