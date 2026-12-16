"use client"

import { motion } from "framer-motion"
import { useTranslations, useLocale } from "next-intl"
import { PageHeader } from "@/components/page-header"
import ProjectCard from "@/components/project-card"
import { products } from "@/data/products"
import { GitHubStatsBlock } from "@/components/github-card"
import { repos, githubUrl } from "@/data/opensource"
import { FALLBACK_GITHUB_STATS } from "@/lib/github"

const cardVariants = {
  hidden: { opacity: 0, scale: 0.98 },
  visible: (i: number) => ({
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.4,
      ease: "easeOut",
      delay: i * 0.08,
    },
  }),
}

export function ProjectsClient() {
  const t = useTranslations("ProjectsPage")
  const tAll = useTranslations("OpenSourceAll")
  const locale = useLocale()
  return (
    <>
      <PageHeader
        label={t("label")}
        title={t("title")}
        titleAccent={t("titleAccent")}
        description={t("description")}
      />

      <section className="px-4 lg:px-8 py-8 max-w-[1080px] mx-auto">
        {/* Bento grid: tall left + 2 stacked right (1 col on mobile) */}
        <div className="grid gap-3 md:grid-cols-2 md:grid-rows-2">
          <motion.div
            custom={0}
            variants={cardVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="md:row-span-2"
          >
            <ProjectCard project={products[0]} variant="tall" />
          </motion.div>

          {products.slice(1).map((product, i) => (
            <motion.div
              key={product.id}
              custom={i + 1}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
            >
              <ProjectCard project={product} />
            </motion.div>
          ))}
        </div>

        {/* Open source no es otra seccion: es un proyecto mas, a lo ancho de la
            grilla, con sus numeros, sus repos y el CTA a GitHub. */}
        <GitHubStatsBlock
          card
          blurb={tAll("blurb")}
          stars={repos.reduce((n, r) => n + r.stars, 0)}
          forks={repos.reduce((n, r) => n + r.forks, 0)}
          repos={repos.length}
          followers={FALLBACK_GITHUB_STATS.followers}
          locale={locale}
          labels={{
            stars: tAll("stars"),
            forks: tAll("forks"),
            repos: tAll("repos"),
            followers: tAll("followers"),
          }}
          items={[...repos]
            .sort((a, b) => b.stars - a.stars)
            .map((r) => ({ name: r.name, url: r.url, stars: r.stars }))}
          cta={tAll("cta")}
          ctaHref={githubUrl}
        />
      </section>

      {/* Debajo de los productos, todo lo que esta publico en GitHub. */}

    </>
  )
}
