import type { Metadata } from "next"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { getAllReflexiones } from "@/lib/reflexiones"
import { Typing } from "@/components/typing"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"
import { Footer } from "@/components/footer"
import { BlogList } from "@/components/blog-list"
import { BlogStats } from "@/components/blog-stats"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbSchema } from "@/lib/schema"
import { getAllPosts, getAllTags, getBlogStats } from "@/lib/blog"
import { buildAlternates, buildBreadcrumbs } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const isEs = locale === "es"
  const title = isEs ? "Blog" : "Blog"
  const description = isEs
    ? "Ensayos sobre product building, craft de diseño y vida como maker independiente. Reflexiones honestas desde el trabajo."
    : "Essays on product building, design craft, and life as an independent maker. Honest reflections from the work."
  return {
    title,
    description,
    alternates: buildAlternates("/blog", locale as Locale),
    openGraph: {
      title,
      description,
      type: "website",
    },
  }
}

function calculateReadTime(content: string): string {
  const words = content.trim().split(/\s+/).length
  const minutes = Math.max(1, Math.ceil(words / 200))
  return `${minutes} min read`
}

export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations("BlogPage")

  const posts = getAllPosts()
  const tags = getAllTags()
  // Las ultimas reflexiones, como contexto del link: el pill solo dice a donde va,
  // el tipeo dice que hay del otro lado.
  const reflexiones = getAllReflexiones().slice(0, 5)
  const stats = getBlogStats()

  const serializedPosts = posts.map((post) => ({
    slug: post.slug,
    title: post.title,
    description: post.description,
    date: post.date,
    tags: post.tags,
    readTime: calculateReadTime(post.content),
  }))

  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [{ key: "blog", path: "/blog" }]),
  )

  return (
    <main className="min-h-screen bg-[#080706]">
      <JsonLd data={breadcrumbs} />
      <Navbar />
      <PageHeader
        label={t("label")}
        title={t("title")}
        titleAccent={t("titleAccent")}
        description={t("description")}
        meta={
          <>
          <BlogStats
            stats={stats}
            locale={locale as Locale}
            labels={{
              posts: t("statsPosts", { count: stats.posts }),
              words: t("statsWords", { count: stats.words }),
              minutes: t("statsMinutes", { count: stats.minutes }),
            }}
          />
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
            <Link
              href="/reflexiones"
              className="w-fit shrink-0 inline-flex items-center gap-1.5 rounded-full border border-[#3D3935]/60 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E] transition-colors duration-200 hover:border-[#57534E] hover:text-white"
            >
              {t("reflexionesLink")} →
            </Link>
            {reflexiones.length > 0 && (
              <Typing
                items={reflexiones.map((r) => ({
                  title: r.title,
                  href: `/reflexiones/${r.slug}`,
                }))}
                prefix={t("reflexionesPrefix")}
              />
            )}
          </div>
          </>
        }
      />
      <BlogList posts={serializedPosts} tags={tags} />
      <div className="pt-24" />
      <Footer />
    </main>
  )
}
