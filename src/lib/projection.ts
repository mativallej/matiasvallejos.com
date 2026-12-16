export type Point = { month: string; total: number; added: number }

/**
 * La proyección, a partir de lo medido.
 *
 * **Una proyección no es un dato.** Por eso sale punteada, en un tono apagado, detrás
 * de una línea que marca "hoy", y con el método escrito al lado. Es la única forma de
 * mostrarla sin romper la regla de la casa: *números reales o nada*. Un número
 * estimado dibujado igual que uno medido es un número inventado.
 *
 * El método es el más simple que se puede defender: **el promedio de lo que se sumó
 * en los últimos 3 meses cerrados**, repetido hacia adelante. No es una regresión ni
 * un modelo — es "a este ritmo", y eso es exactamente lo que dice la etiqueta.
 *
 * El último mes de la serie se descarta para el promedio: está en curso y arrastraría
 * la pendiente hacia abajo.
 */
export function project(
  data: Point[],
  monthsAhead = 6,
): { month: string; total: number; projected: true }[] {
  const closed = data.slice(0, -1)
  if (closed.length < 3) return []
  const recent = closed.slice(-3)
  const rate = recent.reduce((t, d) => t + d.added, 0) / recent.length
  if (rate <= 0) return []

  const last = data[data.length - 1]
  let [y, m] = last.month.split("-").map(Number)
  let total = last.total
  const out: { month: string; total: number; projected: true }[] = []
  for (let i = 0; i < monthsAhead; i++) {
    m === 12 ? ((y += 1), (m = 1)) : (m += 1)
    total += rate
    out.push({ month: `${y}-${String(m).padStart(2, "0")}`, total: Math.round(total), projected: true })
  }
  return out
}