import { daysSince, STALE_AFTER_DAYS } from "@/data/bip"

/**
 * Un número del tablero.
 *
 * `measuredAt` sólo lo llevan los que se escriben a mano. Los derivados —Tegu,
 * GitHub, el repo— no lo necesitan porque se recalculan solos, y mostrarles una
 * fecha fija sería mentir sobre cómo se obtuvieron.
 *
 * Pasados los 45 días, el dato **se marca, no se esconde**: que envejezca a la vista
 * es justamente lo que evita que mienta en silencio.
 */
export function Metric({
  value,
  label,
  note,
  measuredAt,
  locale,
}: {
  value: number | string
  label: string
  note?: string
  measuredAt?: string
  locale: string
}) {
  const nf = new Intl.NumberFormat(locale === "es" ? "es-AR" : "en-US")
  const stale = measuredAt ? daysSince(measuredAt) > STALE_AFTER_DAYS : false

  return (
    <div className="border-t border-[#292524] pt-3">
      <div className="font-serif text-[30px] md:text-[38px] leading-none text-[#FAFAF9]">
        {typeof value === "number" ? nf.format(value) : value}
      </div>
      <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E]">
        {label}
      </div>
      {note && <p className="mt-1 text-[13px] leading-snug text-[#78716C]">{note}</p>}
      {measuredAt && (
        <p
          className={`mt-1 font-mono text-[10px] uppercase tracking-[0.08em] ${
            stale ? "text-[#B45309]" : "text-[#57534E]"
          }`}
        >
          {locale === "es" ? "medido" : "measured"} {measuredAt}
          {stale && (locale === "es" ? " · desactualizado" : " · stale")}
        </p>
      )}
    </div>
  )
}

/**
 * Una seccion del tablero.
 *
 * **Sin titulo.** El eyebrow alcanza: el h2 repetia la misma palabra debajo
 * ("Open source / Open source") y no agregaba nada. Lo que la seccion es se infiere
 * de sus numeros.
 */
export function Block({
  eyebrow,
  children,
  live,
}: {
  eyebrow: string
  children: React.ReactNode
  /** Marca el bloque como derivado: se recalcula solo, nadie lo edita. */
  live?: boolean
}) {
  return (
    <section className="mt-14 first:mt-0">
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#78716C]">
          {eyebrow}
        </span>
        {live && (
          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#4D7C0F]">
            · auto
          </span>
        )}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-7 md:grid-cols-4">{children}</div>
    </section>
  )
}
