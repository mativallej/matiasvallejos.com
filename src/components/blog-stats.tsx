import { type BlogStats as Stats } from "@/lib/blog"
import { type Locale } from "@/i18n/routing"

interface BlogStatsProps {
  stats: Stats
  labels: { posts: string; words: string; minutes: string }
  locale: Locale
}

export function BlogStats({ stats, labels, locale }: BlogStatsProps) {
  // es-AR separa miles con punto, en-US con coma.
  const format = new Intl.NumberFormat(locale === "es" ? "es-AR" : "en-US")

  const items = [
    { value: stats.posts, label: labels.posts },
    { value: stats.words, label: labels.words },
    { value: stats.minutes, label: labels.minutes },
  ]

  return (
    <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] md:text-[12px] uppercase tracking-[0.08em] text-[#A8A29E]">
      {items.map((item, i) => (
        <span key={item.label} className="flex items-center gap-x-2.5">
          {i > 0 && (
            <span className="text-[#8A857F]" aria-hidden="true">
              ·
            </span>
          )}
          <span>
            <span className="text-[#FAFAF9] tabular-nums">{format.format(item.value)}</span>{" "}
            {item.label}
          </span>
        </span>
      ))}
    </p>
  )
}
