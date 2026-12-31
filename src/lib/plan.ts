/**
 * Freshness del plan.
 *
 * Una página que declara "dónde estoy" y "a dónde voy" no puede simular estar viva
 * cuando hace meses que no se toca. La antigüedad es parte del contenido.
 *
 * Tres tramos, calculados contra `updatedAt` en tiempo de render:
 *   ≤ 45 días    → la fecha sola
 *   46 a 120     → la fecha + cuánto hace que no se actualiza
 *   > 120 días   → lo anterior + aviso de que puede no reflejar el estado real
 *
 * El cálculo nunca tira: un `updatedAt` inválido se trata como fresco, porque una
 * página que no deploya por un dato viejo es peor que la página vieja.
 */

export type FreshnessLevel = "fresh" | "stale" | "outdated"

export const STALE_AFTER_DAYS = 45
export const OUTDATED_AFTER_DAYS = 120

export interface Freshness {
  level: FreshnessLevel
  /** Días enteros desde `updatedAt`. Nunca negativo. */
  days: number
  /** Meses redondeados hacia abajo, mínimo 1 cuando ya no está fresco. */
  months: number
}

const MS_PER_DAY = 86_400_000

export function planFreshness(updatedAt: string, now: Date = new Date()): Freshness {
  const updated = new Date(updatedAt)
  if (Number.isNaN(updated.getTime())) {
    return { level: "fresh", days: 0, months: 0 }
  }

  const days = Math.max(0, Math.floor((now.getTime() - updated.getTime()) / MS_PER_DAY))
  const months = Math.max(1, Math.floor(days / 30))

  if (days > OUTDATED_AFTER_DAYS) return { level: "outdated", days, months }
  if (days > STALE_AFTER_DAYS) return { level: "stale", days, months }
  return { level: "fresh", days, months: 0 }
}

/** La fecha de `updatedAt` en el formato corto del locale activo. */
export function formatUpdatedAt(updatedAt: string, locale: string): string {
  const updated = new Date(updatedAt)
  if (Number.isNaN(updated.getTime())) return updatedAt
  return new Intl.DateTimeFormat(locale === "es" ? "es-AR" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(updated)
}
