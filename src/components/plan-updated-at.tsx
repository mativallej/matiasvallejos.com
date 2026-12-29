import { cn } from "@/lib/utils"
import type { FreshnessLevel } from "@/lib/plan"

/**
 * La fecha de actualización del plan, y el aviso cuando la página está vieja.
 *
 * Es presentacional a propósito: el tramo y los textos se calculan en el Server
 * Component de la ruta (`app/[locale]/plan/page.tsx`), que es donde vive el
 * `revalidate = 86400` que hace avanzar el cálculo sin deploy. Si la antigüedad se
 * calculara en el cliente habría mismatch de hidratación contra el HTML estático.
 */
export function PlanUpdatedAt({
  level,
  dateLabel,
  agoLabel,
  warning,
}: {
  level: FreshnessLevel
  /** "Actualizado el 10 de diciembre de 2026" */
  dateLabel: string
  /** "hace 3 meses que no se actualiza" — solo fuera del tramo fresco. */
  agoLabel?: string
  /** El aviso de contenido posiblemente desactualizado. Solo > 120 días. */
  warning?: string
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-caption">
        <span
          aria-hidden="true"
          className={cn(
            "size-[6px] rounded-full flex-shrink-0",
            level === "fresh" && "bg-[#5F7034]",
            level === "stale" && "bg-[#7A5C1F]",
            level === "outdated" && "bg-[#B91C1C]",
          )}
        />
        <span className="text-[#57534E]">{dateLabel}</span>
        {level !== "fresh" && agoLabel && (
          <span className={cn(level === "outdated" ? "text-[#B91C1C]" : "text-[#7A5C1F]")}>
            · {agoLabel}
          </span>
        )}
      </p>

      {level === "outdated" && warning && (
        <p
          role="status"
          className="rounded-lg border border-[#F87171]/40 bg-[#B91C1C]/[0.07] px-3 py-2 text-body-sm text-[#57534E] leading-relaxed max-w-[560px]"
        >
          {warning}
        </p>
      )}
    </div>
  )
}
