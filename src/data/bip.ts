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

  /**
   * **5.020 es el número: lo confirmó Matías el 2026-12-20.** `tegu.ar/building-in-public`
   * publicaba "3.000+", que era el valor viejo; lo que se corrige es tegu.ar
   * (`teguapp/tegu-landing`, `platform_metrics`), no este campo.
   */
  teguRegisteredUsers: {
    value: 5020,
    measuredAt: "2026-12-05",
    source: "panel de Tegu",
  } satisfies Measured<number>,

  /**
   * La curva de usuarios de Tegu: **solo hitos ya publicados**, cada uno al cierre de su
   * mes. El último punto no va acá: es `teguRegisteredUsers`, para que el 5.020 tenga
   * una sola fuente.
   *
   * - 0 antes del lanzamiento (2 de marzo de 2026) · Wrapped, `DECISIONES.md`
   * - 843 al cerrar marzo · Wrapped y la portada de
   *   `/mi-guia-para-hacer-crecer-un-marketplace-sin-inversion-externa`
   * - 2.110 al cerrar abril · tegu.ar/building-in-public ("De 843 a 2.110 usuarios en un
   *   mes", abril) y la misma portada
   * - 3.293 en agosto · la misma portada; cuadra con "más de 3.200" del 2026-08-31
   *
   * Los meses del medio se interpolan **solo para dibujar la curva**: no se publican
   * como cifras.
   */
  teguUsersMilestones: {
    value: [
      { month: "2026-02", total: 0 },
      { month: "2026-03", total: 843 },
      { month: "2026-04", total: 2110 },
      { month: "2026-08", total: 3293 },
    ],
    measuredAt: "2026-12-07",
    source: "hitos publicados (Wrapped, blog, tegu.ar)",
  } satisfies Measured<{ month: string; total: number }[]>,

  doctaValleyBuilders: {
    value: 300,
    measuredAt: "2026-11-24",
    source: "comunidad Docta Valley",
  } satisfies Measured<number>,

  /**
   * X, la red donde más se movió Matías. **Impresiones: 3,2 M en el último año**, de
   * X Account Analytics con la ventana de 1 año (captura de Matías, 2026-12-20). Es el
   * número medido; el "más de 3,5 millones en total" que dijo él es de toda la cuenta
   * y no tiene captura, así que no se publica. Seguidores: **4.630**, dicho por él el
   * mismo día (la captura dice 4,6 K). El récord de un solo post, 374.829, está
   * publicado en `/mi-guia-para-hacer-crecer-un-marketplace-sin-inversion-externa`.
   */
  reach: {
    value: { followers: 4630, views: 3_200_000, topPost: 374_829 },
    measuredAt: "2026-12-20",
    source: "X Account Analytics, 1 año (captura de Matías, 2026-12-20)",
  } satisfies Measured<{ followers: number; views: number; topPost: number }>,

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
} as const

/** Días desde que se midió — la página lo usa para avisar cuando un número envejece. */
export function daysSince(measuredAt: string, now = new Date()): number {
  return Math.floor((now.getTime() - new Date(measuredAt).getTime()) / 86_400_000)
}

/** A partir de acá el número se muestra marcado como viejo, no se esconde. */
export const STALE_AFTER_DAYS = 45
