"use client"

import { useId, useState } from "react"
import { project } from "@/lib/projection"

/**
 * Los gráficos de /building-in-public, en SVG inline.
 *
 * **Color:** casi todo es de una sola serie, así que va el naranja de la marca
 * (`#FB923C`) y no hace falta paleta categórica — que además fallaría: el naranja y
 * el oliva del sitio quedan a ΔE 15 en visión normal, o sea indistinguibles en un
 * gráfico. Lo único con varias categorías es la composición por prueba, y ahí la
 * variable está **ordenada** (foto > comentario > puntaje > ninguna), así que lleva
 * una rampa **secuencial de un solo tono**, monótona en luminosidad y toda por
 * encima de 3:1 contra el fondo.
 *
 * **Marcas:** líneas de 2px, puntos de 8px, separación de 2px entre segmentos, grilla
 * recesiva, y el texto siempre en tokens de texto — nunca en el color de la serie.
 */

const SERIES = "#FB923C"
/** Rampa secuencial, oscuro → claro. Monótona y toda ≥ 3:1 sobre #080706. */
export const RAMP = ["#B45309", "#EA580C", "#D97706", "#FB923C"] as const

const INK = { primary: "#FAFAF9", secondary: "#A8A29E", muted: "#57534E" }


const GRID = "#292524"
const SURFACE = "#080706"

function monthLabel(month: string, locale: string): string {
  const [y, m] = month.split("-").map(Number)
  return new Intl.DateTimeFormat(locale === "es" ? "es-AR" : "en-US", {
    month: "short",
  }).format(new Date(y, m - 1, 1))
}

/* ─────────────────────────────── área acumulada ───────────────────────────── */

export function CumulativeArea({
  data,
  locale,
  label,
  projection = false,
  projectionLabel,
  projectionNote,
  measuredLabel,
  replayLabel,
  pieces,
}: {
  data: { month: string; total: number; added: number }[]
  locale: string
  label: string
  /** Dibuja la proyección punteada. Nunca se activa sin su etiqueta y su método. */
  projection?: boolean
  projectionLabel?: string
  projectionNote?: string
  measuredLabel?: string
  replayLabel?: string
  /**
   * Cada pieza publicada, marcada sobre la curva y clickeable.
   *
   * La curva sola dice "subio"; los puntos dicen **que** la hizo subir. Cada uno cae
   * en el mes de su fecha, a la altura del acumulado que tenia esa pieza.
   */
  pieces?: { date: string; title: string; href: string }[]
}) {
  const [hover, setHover] = useState<number | null>(null)
  const [piece, setPiece] = useState<number | null>(null)
  // Cambiar la key remonta los <path> y la animacion CSS arranca de nuevo.
  const [run, setRun] = useState(0)
  const gid = useId()
  if (data.length < 2) return null

  const ahead = projection ? project(data) : []
  const all = [...data.map((d) => ({ ...d, projected: false as const })), ...ahead]

  const W = 720
  const H = 190
  const PAD = { l: 0, r: 0, t: 12, b: 22 }
  const max = Math.max(...all.map((d) => d.total))
  const x = (i: number) => PAD.l + (i / (all.length - 1)) * (W - PAD.l - PAD.r)
  const y = (v: number) => PAD.t + (1 - v / max) * (H - PAD.t - PAD.b)

  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d.total)}`).join(" ")
  const area = `${line} L${x(data.length - 1)},${H - PAD.b} L${x(0)},${H - PAD.b} Z`
  // La punteada arranca en el último punto medido: la continuidad es visual, no un dato.
  const future = ahead.length
    ? [data[data.length - 1], ...ahead]
        .map((d, k) => `${k ? "L" : "M"}${x(data.length - 1 + k)},${y(d.total)}`)
        .join(" ")
    : ""
  const nf = new Intl.NumberFormat(locale === "es" ? "es-AR" : "en-US")
  const active = hover ?? null

  // Un punto por pieza: x en el mes de su fecha, y en el acumulado que le toca.
  // Varias del mismo mes se reparten dentro del tramo para que no se pisen.
  const months = data.map((d) => d.month)
  const marks = (pieces ?? [])
    .map((p, k) => {
      const mi = months.indexOf(p.date.slice(0, 7))
      if (mi < 0) return null
      const sameMonth = (pieces ?? []).filter((q) => q.date.slice(0, 7) === p.date.slice(0, 7))
      const within = sameMonth.indexOf(p) / Math.max(1, sameMonth.length)
      const prev = mi > 0 ? data[mi - 1].total : 0
      const step = (data[mi].total - prev) / Math.max(1, sameMonth.length)
      return {
        ...p,
        k,
        cx: x(Math.min(all.length - 1, mi + within)),
        cy: y(prev + step * (sameMonth.indexOf(p) + 1)),
      }
    })
    .filter(Boolean) as { title: string; href: string; k: number; cx: number; cy: number }[]

  return (
    <figure className="mt-6">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label={label}
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={SERIES} stopOpacity="0.26" />
            <stop offset="100%" stopColor={SERIES} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Grilla recesiva: dos referencias, no una reja. */}
        {[max, max / 2].map((v) => (
          <line
            key={v}
            x1="0"
            x2={W}
            y1={y(v)}
            y2={y(v)}
            stroke={GRID}
            strokeWidth="1"
          />
        ))}

        <path key={`a${run}`} d={area} fill={`url(#${gid})`} className="viz-fade" />
        <path
          key={`l${run}`}
          d={line}
          fill="none"
          stroke={SERIES}
          strokeWidth="2"
          strokeLinejoin="round"
          className="viz-draw"
          pathLength={1}
        />

        {future && (
          <>
            {/* "Hoy": lo que está a la derecha no pasó todavía. */}
            <line
              x1={x(data.length - 1)}
              x2={x(data.length - 1)}
              y1={PAD.t}
              y2={H - PAD.b}
              stroke={GRID}
              strokeWidth="1"
            />
            <path
              key={`p${run}`}
              d={future}
              fill="none"
              stroke={SERIES}
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeDasharray="4 4"
              strokeLinejoin="round"
              className="viz-draw viz-draw-late"
              pathLength={1}
            />
          </>
        )}

        {active !== null && (
          <>
            <line
              x1={x(active)}
              x2={x(active)}
              y1={PAD.t}
              y2={H - PAD.b}
              stroke={INK.muted}
              strokeWidth="1"
            />
            {/* Anillo del color de la superficie, para que el punto no se funda. */}
            <circle cx={x(active)} cy={y(all[active].total)} r="5.5" fill={SURFACE} />
            <circle
              cx={x(active)}
              cy={y(all[active].total)}
              r="4"
              fill={SERIES}
              fillOpacity={all[active].projected ? 0.45 : 1}
            />
          </>
        )}

        {/* Cada pieza publicada, sobre la curva y clickeable. El anillo del color de
            la superficie evita que el punto se funda con la linea. */}
        {marks.map((m) => (
          <a key={m.k} href={m.href} aria-label={m.title}>
            <circle
              cx={m.cx}
              cy={m.cy}
              r="7"
              fill="transparent"
              onMouseEnter={() => setPiece(m.k)}
              onMouseLeave={() => setPiece(null)}
            />
            <circle cx={m.cx} cy={m.cy} r="4" fill={SURFACE} pointerEvents="none" />
            <circle
              cx={m.cx}
              cy={m.cy}
              r={piece === m.k ? 3.4 : 2.4}
              fill={piece === m.k ? SERIES : INK.secondary}
              pointerEvents="none"
              className="transition-all duration-150"
            />
          </a>
        ))}

        {/* Zonas de hover más anchas que la marca. */}
        {all.map((d, i) => (
          <rect
            key={d.month}
            x={x(i) - (W / all.length) / 2}
            y={0}
            width={W / all.length}
            height={H}
            fill="transparent"
            onMouseEnter={() => setHover(i)}
          />
        ))}

        {all.map((d, i) =>
          i % Math.ceil(all.length / 6) === 0 || i === all.length - 1 ? (
            <text
              key={d.month}
              x={x(i)}
              y={H - 6}
              textAnchor={i === 0 ? "start" : i === all.length - 1 ? "end" : "middle"}
              className="font-mono"
              fontSize="10"
              fill={i > data.length - 1 ? "#3D3935" : INK.muted}
            >
              {monthLabel(d.month, locale)}
            </text>
          ) : null,
        )}
      </svg>

      <figcaption className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E]">
        <span className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span>{label}</span>
          {future && (
            <>
              <span className="flex items-center gap-1.5">
                <svg width="16" height="2" aria-hidden>
                  <line x1="0" y1="1" x2="16" y2="1" stroke={SERIES} strokeWidth="2" />
                </svg>
                {measuredLabel}
              </span>
              <span className="flex items-center gap-1.5">
                <svg width="16" height="2" aria-hidden>
                  <line
                    x1="0"
                    y1="1"
                    x2="16"
                    y2="1"
                    stroke={SERIES}
                    strokeOpacity="0.45"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />
                </svg>
                {projectionLabel}
              </span>
              <button
                type="button"
                onClick={() => setRun((r) => r + 1)}
                className="rounded-full border border-[#3D3935] px-2.5 py-1 text-[10px] uppercase tracking-[0.08em] text-[#A8A29E] transition-colors hover:border-[#57534E] hover:text-[#FB923C]"
              >
                {replayLabel}
              </button>
            </>
          )}
        </span>
        <span className="tabular-nums text-[#FAFAF9]">
          {active !== null
            ? `${monthLabel(all[active].month, locale)} · ${nf.format(all[active].total)}${
                all[active].projected ? ` · ${projectionLabel ?? ""}` : ""
              }`
            : nf.format(data[data.length - 1].total)}
        </span>
      </figcaption>
      {piece !== null && pieces?.[piece] && (
        <a
          href={pieces[piece].href}
          className="mt-2 block text-[13px] text-[#FAFAF9] underline-offset-4 hover:text-[#FB923C] hover:underline"
        >
          {pieces[piece].title}
        </a>
      )}
      {future && projectionNote && (
        <p className="mt-2 text-[12px] leading-relaxed text-[#57534E]">{projectionNote}</p>
      )}
    </figure>
  )
}

/* ──────────────────────── barra apilada, escala ordenada ──────────────────── */

export function OrderedBar({
  segments,
  locale,
}: {
  segments: { label: string; value: number }[]
  locale: string
}) {
  const total = segments.reduce((t, s) => t + s.value, 0)
  if (!total) return null
  const nf = new Intl.NumberFormat(locale === "es" ? "es-AR" : "en-US")

  return (
    <figure className="mt-6">
      {/* El gap de 2px lo hace el flex: separador de superficie entre segmentos. */}
      <div className="flex h-9 w-full gap-[2px] overflow-hidden">
        {segments.map((s, i) => (
          <div
            key={s.label}
            className="h-full first:rounded-l-[4px] last:rounded-r-[4px]"
            style={{
              width: `${(s.value / total) * 100}%`,
              background: RAMP[Math.min(i, RAMP.length - 1)],
            }}
            title={`${s.label}: ${nf.format(s.value)}`}
          />
        ))}
      </div>
      {/* Etiquetas directas: la identidad nunca queda sólo en el color. */}
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5">
        {segments.map((s, i) => (
          <li key={s.label} className="flex items-center gap-2">
            <span
              aria-hidden
              className="h-2 w-2 rounded-[2px]"
              style={{ background: RAMP[Math.min(i, RAMP.length - 1)] }}
            />
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E]">
              {s.label}
            </span>
            <span className="font-mono text-[11px] tabular-nums text-[#FAFAF9]">
              {nf.format(s.value)}
            </span>
          </li>
        ))}
      </ul>
    </figure>
  )
}

/* ─────────────────────────── barras horizontales ──────────────────────────── */

export function BarList({
  rows,
  locale,
  note,
}: {
  rows: { label: string; value: number; sub?: string }[]
  locale: string
  note?: string
}) {
  const max = Math.max(...rows.map((r) => r.value), 1)
  const nf = new Intl.NumberFormat(locale === "es" ? "es-AR" : "en-US")
  return (
    <figure className="mt-6">
      <ul className="space-y-2.5">
        {rows.map((r) => (
          <li key={r.label} className="group grid grid-cols-[1fr_auto] items-center gap-3">
            <div className="min-w-0">
              <div className="flex items-baseline justify-between gap-3">
                <span className="truncate text-[13px] text-[#D6D3D1]">{r.label}</span>
                <span className="font-mono text-[11px] tabular-nums text-[#A8A29E]">
                  {nf.format(r.value)}
                  {r.sub && <span className="text-[#57534E]"> {r.sub}</span>}
                </span>
              </div>
              <div
                className="mt-1.5 h-[6px] rounded-[3px] transition-[width] duration-500"
                style={{ width: `${(r.value / max) * 100}%`, background: SERIES }}
              />
            </div>
          </li>
        ))}
      </ul>
      {note && <figcaption className="mt-3 text-[12px] text-[#57534E]">{note}</figcaption>}
    </figure>
  )
}
