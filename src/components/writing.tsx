"use client"

import { motion } from "framer-motion"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

type FeaturedPost = {
  slug: string
  title: string
  date: string
  tags: string[]
}

const rowVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut" as const,
      delay: i * 0.08,
    },
  }),
}

export function Writing({ posts }: { posts: FeaturedPost[] }) {
  const t = useTranslations("Writing")
  return (
    <section id="writing" className="px-4 lg:px-8 py-20 max-w-[1080px] mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6, ease: "easeOut" as const }}
      >
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-mono text-caption text-[#A8A29E] uppercase">
            {t("title")}
          </h2>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 font-mono text-caption text-[#A8A29E] border border-[#3D3935]/60 rounded-full px-3 py-1 hover:text-white hover:border-[#57534E] transition-colors duration-200"
          >
            {t("viewAll")}
          </Link>
        </div>
      </motion.div>

      <div className="flex flex-col">
        {posts.map((post, i) => (
          <motion.div
            key={post.slug}
            custom={i}
            variants={rowVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
          >
            <Link
              href={`/${post.slug}`}
              className="group relative flex items-center justify-between py-4 border-b border-[#3D3935] cursor-pointer gap-4"
            >
              {/* La línea de abajo se pinta de izquierda a derecha al pasar el mouse. */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-px left-0 h-px w-full origin-left scale-x-0 bg-[#FB923C] transition-transform duration-300 ease-out group-hover:scale-x-100"
              />
              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-body font-semibold text-white group-hover:text-[#FB923C] transition-colors duration-200 truncate">
                  {post.title}
                </span>
                <div className="flex flex-wrap items-center gap-3 font-mono text-caption">
                  <span className="text-[#A8A29E]">{post.date}</span>
                  {post.tags.map((tag) => (
                    <span key={tag} className="text-[#FB923C]">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <span className="text-[#A8A29E] text-body group-hover:translate-x-1 transition-transform duration-200 flex-shrink-0 ml-4">
                {"→"}
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
