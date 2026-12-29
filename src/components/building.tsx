"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { now } from "@/data/now"
import { FALLBACK_GITHUB_STATS, type GitHubStats } from "@/lib/github"
import { lockScroll, unlockScroll } from "@/components/smooth-scroll"
import { Sparkline, TEGU_SERIES } from "@/components/dashboard"
import { WritingLatest } from "@/components/writing-latest"
import { type WritingEntry } from "@/components/writing-latest"

const DOCTA_PHOTOS = [
  "/images/projects/docta-valley/event-001.jpeg",
  "/images/projects/docta-valley/event-002.jpeg",
]

type TileKey = "tegu" | "github" | "docta"

/**
 * El popup de una métrica: panel claro, sin borde ni sombra, cerrable con Esc,
 * con el backdrop o con la ×.
 *
 * Antes había dos modales distintos —el de Tegu con pestañas y gráfico, el de
 * Docta Valley con carrusel y flechas— los dos oscuros. Este es uno solo:
 * número, líneas y un link.
 */
function MetricModal({
  value,
  label,
  lines,
  pages,
  photos,
  action,
  onClose,
}: {
  value: string
  label: string
  lines?: string[]
  /** Las páginas del relato: una tab aparte, como en el popup anterior. */
  pages?: string[][]
  photos?: string[]
  action?: { href: string; text: string; internal?: boolean }
  onClose: () => void
}) {
  const [tab, setTab] = useState<"updates" | "chart">("updates")
  const [page, setPage] = useState(0)
  const [scale, setScale] = useState<"monthly" | "historical">("monthly")
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    // El overflow del body no frena a Lenis: hay que pararlo a mano.
    lockScroll()
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = prev
      unlockScroll()
    }
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#12100E]/40 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[86vh] w-full max-w-[560px] overflow-y-auto bg-[#FAFAF9] p-7 md:p-9"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-5 top-5 font-mono text-[15px] leading-none text-[#6B6560] transition-colors hover:text-[#12100E]"
        >
          ×
        </button>

        <span className="block font-serif text-[44px] leading-none tracking-tight text-[#12100E] md:text-[56px]">
          {value}
        </span>
        <span className="mt-2 block text-[15px] text-[#57534E]">{label}</span>

        {pages?.length ? (
          <div className="mt-7 flex gap-6 border-b border-[#12100E]/10 font-mono text-[11px] uppercase tracking-[0.12em]">
            {(["updates", "chart"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`-mb-px cursor-pointer border-b pb-2 transition-colors ${
                  tab === key
                    ? "border-[#12100E] text-[#12100E]"
                    : "border-transparent text-[#6B6560] hover:text-[#12100E]"
                }`}
              >
                {key === "updates" ? "updates" : "métricas"}
              </button>
            ))}
          </div>
        ) : null}

        {pages?.length && tab === "chart" ? (
          <div className="mt-6">
            <Sparkline data={TEGU_SERIES[scale]} color="#B84D1E" height={150} showAxes />
            <div className="mt-4 flex gap-5 font-mono text-[11px] uppercase tracking-[0.1em]">
              {(["monthly", "historical"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setScale(key)}
                  className={`cursor-pointer transition-colors ${
                    scale === key ? "text-[#12100E]" : "text-[#A8A29E] hover:text-[#12100E]"
                  }`}
                >
                  {key === "monthly" ? "mensual" : "histórico"}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {lines?.length && (!pages?.length || tab === "updates") ? (
          <ul className="mt-6 flex flex-col gap-3">
            {lines.map((line) => (
              <li
                key={line}
                className="border-t border-[#12100E]/10 pt-3 text-[15px] leading-snug text-[#44403C]"
              >
                {line}
              </li>
            ))}
          </ul>
        ) : null}

        {pages?.length && tab === "updates" ? (
          <div className="mt-6 border-t border-[#12100E]/10 pt-5">
            <ul className="flex flex-col gap-2">
              {pages[page]?.map((line) => (
                <li key={line} className="text-[15px] leading-snug text-[#44403C]">
                  {line}
                </li>
              ))}
            </ul>
            {pages.length > 1 ? (
              <div className="mt-5 flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.1em] text-[#6B6560]">
                <button
                  type="button"
                  onClick={() => setPage((i) => Math.max(0, i - 1))}
                  disabled={page === 0}
                  className="cursor-pointer transition-colors hover:text-[#12100E] disabled:cursor-default disabled:opacity-35"
                >
                  ‹
                </button>
                <span className="tabular-nums">
                  {page + 1} / {pages.length}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((i) => Math.min(pages.length - 1, i + 1))}
                  disabled={page === pages.length - 1}
                  className="cursor-pointer transition-colors hover:text-[#12100E] disabled:cursor-default disabled:opacity-35"
                >
                  ›
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {photos?.length ? (
          <div className="mt-7 grid grid-cols-2 gap-2">
            {photos.map((src) => (
              <span key={src} className="relative block aspect-[4/3] overflow-hidden bg-[#EFEDEA]">
                <Image src={src} alt={label} fill sizes="260px" className="object-cover" />
              </span>
            ))}
          </div>
        ) : null}

        {action ? (
          <div className="mt-8 font-mono text-[11px] uppercase tracking-[0.12em]">
            {action.internal ? (
              <Link
                href={action.href}
                className="text-[#12100E] underline decoration-[#12100E]/25 underline-offset-4 transition-colors hover:decoration-[#12100E]"
              >
                {action.text} →
              </Link>
            ) : (
              <a
                href={action.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#12100E] underline decoration-[#12100E]/25 underline-offset-4 transition-colors hover:decoration-[#12100E]"
              >
                {action.text} →
              </a>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )
}

/**
 * Las tres métricas, y nada más.
 *
 * Antes eran cinco cards con borde: estas tres más "aparecido en" (un marquee
 * de logos de prensa) y "último artículo". Las dos salieron — la prensa ya
 * tiene su propia sección y el blog la suya.
 */
export function Building({ entries }: { entries: WritingEntry[] }) {
  const t = useTranslations("Building")
  const tImpact = useTranslations("Impact")
  const [stats, setStats] = useState<GitHubStats>(FALLBACK_GITHUB_STATS)
  const [open, setOpen] = useState<TileKey | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch("/api/github-stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: GitHubStats | null) => {
        if (!cancelled && data) setStats(data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const tiles = [
    {
      key: "tegu" as const,
      value: now.teguMetrics[0]?.value ?? "5.020",
      label: tImpact("tegu.label"),
      lines: tImpact.raw("tegu.tldr") as string[],
      pages: tImpact.raw("tegu.pages") as string[][],
      action: { href: "https://tegu.ar/building-in-public", text: tImpact("visit") },
    },
    {
      key: "github" as const,
      value: `+${stats.totalStars}`,
      label: "Stars on GitHub",
      lines: [
        `${stats.totalStars} stars`,
        `${stats.totalForks} forks`,
        `${stats.totalRepos} repos`,
        `${stats.followers} followers`,
      ],
      action: { href: "https://github.com/mativallej", text: "GitHub" },
    },
    {
      key: "docta" as const,
      value: "+300",
      label: t("communityTitle"),
      photos: DOCTA_PHOTOS,
      action: {
        href: "/case-study/docta-valley",
        text: t("communityTag"),
        internal: true,
      },
    },
  ]

  const active = tiles.find((tile) => tile.key === open)

  return (
    <section data-surface="light" className="bg-[#FAFAF9] px-4 py-12 md:py-16 lg:px-8">
      <ul className="mx-auto grid max-w-[1080px] grid-cols-1 gap-2 sm:grid-cols-6 md:gap-3">
        {tiles.map((tile) => (
          <li key={tile.key} className="sm:col-span-2">
            <button
              type="button"
              onClick={() => setOpen(tile.key)}
              className="flex h-full w-full cursor-pointer flex-col items-start justify-between gap-6 bg-[#EFEDEA] p-6 text-left transition-colors duration-300 hover:bg-[#E7E4E0] md:p-7"
            >
              <span className="font-serif text-[40px] leading-none tracking-tight text-[#12100E] md:text-[52px]">
                {tile.value}
              </span>
              <span className="text-[14px] leading-snug text-[#57534E]">{tile.label}</span>
            </button>
          </li>
        ))}
        <WritingLatest entries={entries} />
      </ul>

      {active ? (
        <MetricModal
          value={active.value}
          label={active.label}
          lines={active.lines}
          pages={"pages" in active ? active.pages : undefined}
          photos={active.photos}
          action={active.action}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </section>
  )
}
