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

  const { stars, forks } = useMemo(() => {
    let stars = 0
    let forks = 0
    for (const r of repos) {
      stars += r.stars
      forks += r.forks
    }
    return {
      stars,
      forks,
    }
  }, [])

  const shown = repos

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
