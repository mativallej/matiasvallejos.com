"use client"

import { useEffect, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import type { TeguMetrics } from "@/lib/tegu"
import { project } from "@/lib/projection"

/**
 * La curva de Tegu, compacta, para la grilla de la home.
 *
 * Pide el dato al endpoint propio y **si no contesta no renderiza nada**: una tarjeta
 * de métricas vacía o en cero miente más que no estar.
 *
 * La punteada es la proyección, y lleva su etiqueta. El detalle con el método escrito
 * está en /building-in-public — acá no entra, y una proyección sin método al alcance
 * de un clic no se publica.
 */
export function TeguTrendCard() {
  const [m, setM] = useState<TeguMetrics | null>(null)
  const locale = useLocale()
  const t = useTranslations("BuildingInPublic")

  useEffect(() => {
    let cancelled = false
    fetch("/api/tegu-metrics")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: TeguMetrics | null) => !cancelled && d && setM(d))
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  if (!m || m.cumulative.length < 3) return null

  const ahead = project(m.cumulative)
  const all = [...m.cumulative.map((d: { total: number }) => d.total), ...ahead.map((d) => d.total)]
  const max = Math.max(...all)
  const W = 260
  const H = 64
  const x = (i: number) => (i / (all.length - 1)) * W
  const y = (v: number) => 4 + (1 - v / max) * (H - 10)

  const solid = m.cumulative.map((d: { total: number }, i: number) => `${i ? "L" : "M"}${x(i)},${y(d.total)}`).join(" ")
  const cut = m.cumulative.length - 1
  const dashed = ahead.length
    ? [m.cumulative[cut].total, ...ahead.map((d) => d.total)]
        .map((v, k) => `${k ? "L" : "M"}${x(cut + k)},${y(v)}`)
        .join(" ")
    : ""
  const nf = new Intl.NumberFormat(locale === "es" ? "es-AR" : "en-US")

  return (
    <Link
      href="/building-in-public"
      className="group relative flex h-full min-h-[170px] flex-col justify-between overflow-hidden rounded-2xl border border-[#3D3935]/60 p-4 transition-colors hover:border-[#57534E]"
    >
      <div>
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#A8A29E]">
          Tegu
        </span>
        <p className="mt-1 font-serif text-[30px] leading-none text-[#FAFAF9] transition-colors group-hover:text-[#FB923C]">
          {nf.format(m.works)}
        </p>
        <p className="mt-1 text-[12px] text-[#78716C]">{t("works")}</p>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" aria-hidden>
        <path d={solid} fill="none" stroke="#FB923C" strokeWidth="2" className="viz-draw" pathLength={1} />
        {dashed && (
          <path
            d={dashed}
            fill="none"
            stroke="#FB923C"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeDasharray="4 4"
            className="viz-draw viz-draw-late"
            pathLength={1}
          />
        )}
      </svg>
      <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#57534E]">
        {t("projectionLabel")} · {nf.format(ahead.at(-1)?.total ?? m.works)}
      </span>
    </Link>
  )
}
