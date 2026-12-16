"use client"

import { useMemo, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useTranslations } from "next-intl"
import { repos, githubUrl } from "@/data/opensource"
import { RepoCard, languageColor } from "./open-source"

/**
 * Todo lo que está público, en /projects. La home muestra tres destacados; acá
 * están los siete.
 *
 * La barra de arriba es la misma idea que la barra de lenguajes de un repo de
 * GitHub, pero al revés: en vez de medir líneas de un proyecto, mide cuántos
 * proyectos hay de cada lenguaje — y cada tramo es un filtro. Los números salen
 * de `src/data/opensource.ts`, no están escritos a mano.
 */
export function OpenSourceAll() {
  const t = useTranslations("OpenSource")
  const tAll = useTranslations("OpenSourceAll")
  const [lang, setLang] = useState<string | null>(null)

  const { languages, stars, forks } = useMemo(() => {
    const byLang = new Map<string, number>()
    let stars = 0
    let forks = 0
    for (const r of repos) {
      byLang.set(r.language, (byLang.get(r.language) ?? 0) + 1)
      stars += r.stars
      forks += r.forks
    }
    return {
      languages: [...byLang.entries()].sort((a, b) => b[1] - a[1]),
      stars,
      forks,
    }
  }, [])

  const shown = lang ? repos.filter((r) => r.language === lang) : repos

  return (
    <section id="open-source" className="px-4 lg:px-8 py-16 md:py-20 max-w-[1080px] mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div className="flex flex-col gap-1">
          <h2 className="font-mono text-caption text-[#A8A29E] uppercase">
            {tAll("title")}
          </h2>
          <p className="font-mono text-caption text-[#57534E] tabular-nums">
            {tAll("summary", { repos: repos.length, stars, forks })}
          </p>
        </div>
        <a
          href={githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-mono text-caption text-[#A8A29E] border border-[#3D3935]/60 rounded-full px-3 py-1 hover:text-white hover:border-[#57534E] transition-colors duration-200"
        >
          github
          <span className="inline-flex" aria-hidden="true">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="7" y1="17" x2="17" y2="7" />
              <polyline points="7 7 17 7 17 17" />
            </svg>
          </span>
        </a>
      </div>

      {/* La barra de lenguajes, que además filtra. */}
      <div
        className="flex h-2 w-full overflow-hidden rounded-full bg-[#1C1917] mb-3"
        role="group"
        aria-label={tAll("filterLabel")}
      >
        {languages.map(([name, count]) => {
          const active = lang === name
          return (
            <button
              key={name}
              type="button"
              onClick={() => setLang(active ? null : name)}
              aria-pressed={active}
              title={`${name} · ${count}`}
              style={{
                width: `${(count / repos.length) * 100}%`,
                backgroundColor: languageColor[name] ?? "#57534E",
                opacity: lang && !active ? 0.25 : 1,
              }}
              className="h-full border-r border-[#080706] last:border-r-0 transition-opacity duration-200 cursor-pointer hover:opacity-80"
            >
              <span className="sr-only">{name}</span>
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-8">
        {languages.map(([name, count]) => {
          const active = lang === name
          return (
            <button
              key={name}
              type="button"
              onClick={() => setLang(active ? null : name)}
              aria-pressed={active}
              className={`group inline-flex items-center gap-1.5 font-mono text-caption transition-colors duration-200 cursor-pointer ${
                active ? "text-[#FAFAF9]" : "text-[#57534E] hover:text-[#A8A29E]"
              }`}
            >
              <span
                className="h-2 w-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: languageColor[name] ?? "#57534E" }}
                aria-hidden="true"
              />
              {name}
              <span className="tabular-nums text-[#3D3935] group-hover:text-[#57534E]">
                {count}
              </span>
            </button>
          )
        })}
        <AnimatePresence>
          {lang && (
            <motion.button
              key="clear"
              type="button"
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              onClick={() => setLang(null)}
              className="font-mono text-caption text-[#FB923C] hover:text-[#FAFAF9] transition-colors cursor-pointer"
            >
              {tAll("clear")}
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <motion.div layout className="grid gap-3 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {shown.map((repo, i) => (
            <motion.div
              key={repo.name}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.25, ease: "easeOut", delay: i * 0.03 }}
            >
              <RepoCard repo={repo} t={t} index={0} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  )
}
