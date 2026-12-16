/**
 * Los números de `/building-in-public` que **no se pueden derivar**, cada uno con la
 * fecha en que se midió.
 *
 * REGLA DURA — **todo número de este archivo lleva su `measuredAt` y la página lo
 * muestra.** No es un adorno: es lo que hace que un dato viejo envejezca a la vista
 * en vez de mentir en silencio. Un tablero que se edita a mano decae en público, y
 * ésta es la peor página para que pase: su valor entero es que los números sean
 * reales.
 *
 * Si un número no se midió, **se saca de acá**. No se estima, no se redondea, no se
 * pone 0 — un cero inventado no se distingue de un cero medido.
 *
 * Lo que NO va acá porque se deriva solo:
 *   - Tegu (trabajos, pros, reseñas)  → `src/lib/tegu.ts`, API pública
 *   - Open source (stars, forks)      → `src/lib/github.ts`
 *   - Escritura (posts, notas, …)     → el propio repo
 */

export type Measured<T> = { value: T; measuredAt: string; source: string }

export const bip = {
  /**
   * ⚠️ **Pendiente de reconciliar.** `tegu.ar/building-in-public` publica "3.000+
   * usuarios registrados" y acá el pitch dice 5.020. Son el mismo dato en dos sitios
   * públicos de la misma empresa y no pueden decir cosas distintas. Hasta que Matías
   * confirme cuál es, **este campo es el único lugar donde vive el número en este
   * repo** — así deja de poder divergir dentro del sitio.
   */
  /**
   * Los profesionales de Tegu, del panel.
   *
   * ⚠️ **No es el mismo numero que devuelve la API publica**, y los dos son ciertos:
   * el panel cuenta todos los profesionales de la plataforma; `/public/workers` solo
   * expone los que tienen perfil publico. Medido el 2026-12-16: **245 contra 47**.
   *
   * La pagina muestra los dos, cada uno con su etiqueta. Publicar el 245 como si
   * saliera de la API seria romper lo unico que sostiene esta pagina — que cada
   * numero diga de donde salio.
   */
  /** Pedidos que entraron a Tegu. Del panel — la API publica no expone este dato. */
  teguRequests: {
    value: 900,
    measuredAt: "2026-12-16",
    source: "panel de Tegu",
  } satisfies Measured<number>,

  teguProfessionals: {
    value: 245,
    measuredAt: "2026-12-16",
    source: "panel de Tegu",
  } satisfies Measured<number>,

  teguRegisteredUsers: {
    value: 5020,
    measuredAt: "2026-12-05",
    source: "panel de Tegu — pendiente de sincronizar con tegu.ar",
  } satisfies Measured<number>,

  doctaValleyBuilders: {
    value: 300,
    measuredAt: "2026-11-24",
    source: "comunidad Docta Valley",
  } satisfies Measured<number>,

  /**
   * Distribución de la marca.
   *
   * **El número que se publica es el ratio, no los seguidores.** Está razonado en el
   * material de marca de Matías: la métrica de éxito declarada es *respeto y
   * oportunidades, no followers*, y lo verdaderamente asimétrico de la cuenta no es
   * su tamaño sino que entrega distribución de otra categoría — audiencia chica con
   * motor de distribución grande. El conteo de seguidores va como contexto del ratio,
   * nunca como el titular.
   */
  reach: {
    value: { followers: 4220, impressionsPerFollower: 831 },
    measuredAt: "2026-05-13",
    source: "analytics de X, ventana may 2025 → may 2026",
  } satisfies Measured<{ followers: number; impressionsPerFollower: number }>,

  /**
   * El sitio midiéndose a sí mismo. Sale del export de Search Console, que es manual
   * mientras no haya API — `docs/seo/DECISIONES.md` D-01.
   *
   * Son números chicos y se publican igual: 56 clics en un año es el dato honesto, y
   * la página pierde todo su sentido si sólo muestra los números que quedan bien.
   */
  search: {
    value: { clicks: 56, impressions: 1764, namePosition: 3.1 },
    measuredAt: "2026-12-14",
    source: "Search Console, últimos 12 meses",
  } satisfies Measured<{ clicks: number; impressions: number; namePosition: number }>,
  /**
   * La serie mensual del sitio, de `Chart.csv` del export de Search Console.
   *
   * Se copia a mano porque no hay API — D-01. **Los dos meses de las puntas son
   * parciales** (mayo arranca el 14, diciembre corta el 12) y por eso no se comparan
   * contra meses enteros; el grafico los marca.
   */
  searchSeries: {
    value: [
      { month: "2026-05", clicks: 7, impressions: 114, partial: true },
      { month: "2026-06", clicks: 6, impressions: 196, partial: false },
      { month: "2026-07", clicks: 4, impressions: 203, partial: false },
      { month: "2026-08", clicks: 14, impressions: 261, partial: false },
      { month: "2026-09", clicks: 8, impressions: 236, partial: false },
      { month: "2026-10", clicks: 8, impressions: 248, partial: false },
      { month: "2026-11", clicks: 5, impressions: 361, partial: false },
      { month: "2026-12", clicks: 4, impressions: 145, partial: true },
    ],
    measuredAt: "2026-12-14",
    source: "Search Console, Chart.csv",
  } satisfies Measured<
    { month: string; clicks: number; impressions: number; partial: boolean }[]
  >,
} as const

/** Días desde que se midió — la página lo usa para avisar cuando un número envejece. */
export function daysSince(measuredAt: string, now = new Date()): number {
  return Math.floor((now.getTime() - new Date(measuredAt).getTime()) / 86_400_000)
}

/** A partir de acá el número se muestra marcado como viejo, no se esconde. */
export const STALE_AFTER_DAYS = 45
