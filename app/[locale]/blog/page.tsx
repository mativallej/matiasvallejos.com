import type { Metadata, Viewport } from "next"
import { format, parseISO } from "date-fns"
import { es as esLocale } from "date-fns/locale"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { Navbar } from "@/components/navbar"
import { BlogTabs } from "@/components/blog-tabs"
import { Messages } from "@/components/messages"
import { ROW_LINK, ROW_NAME, Thread } from "@/components/row"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbSchema, pressItemListSchema } from "@/lib/schema"
import { getAllPosts } from "@/lib/blog"
import { getAllReflexiones } from "@/lib/reflexiones"
import { press } from "@/data/press"
import { buildAlternates, buildBreadcrumbs } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"
import { ArrowOut } from "@/components/arrow-out"

export const viewport: Viewport = {
  themeColor: "#fafaf9",
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const isEs = locale === "es"
  const title = "Blog"
  const description = isEs
    ? "Ensayos, reflexiones y la prensa que cubrió mi trabajo. Todo lo que escribo y lo que escriben de mí, en un solo lugar."
    : "Essays, reflections and the press that covered my work. Everything I write and everything written about me, in one place."
  return {
    title,
    description,
    alternates: buildAlternates("/blog", locale as Locale),
  }
}

/**
 * Todo lo que escribe, y lo que escriben de él, en listas de un renglón por cosa. Son tres
 * y se ven de a una: la navegación de adentro dice cuál, así que nada más lleva título.
 *
 * `/reflexiones` y `/press` redirigen con 301 a `#reflexiones` y `#prensa`: los dos `id` se
 * quedan.
 */
export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations("BlogPage")

  const posts = getAllPosts()
  const reflexiones = getAllReflexiones()
  // `logoOnly` son los medios que sólo aportan su logo al muro de la home.
  const pressItems = press.filter((p) => !p.logoOnly)

  const dateOf = (iso: string) =>
    format(parseISO(iso), "MMM yyyy", locale === "es" ? { locale: esLocale } : undefined).toLowerCase()

  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [{ key: "blog", path: "/blog" }]),
  )

  return (
    <main data-surface="light" className="min-h-screen bg-[#FAFAF9] text-[#12100E]">
      <JsonLd data={breadcrumbs} />
      <JsonLd data={pressItemListSchema()} />
      <Navbar />
      <h1 className="sr-only">{t("label")}</h1>

      <div className="mx-auto max-w-[760px] px-3 pb-40 pt-8 md:pt-[14vh]">
        <Messages also={["BlogPage"]}>
          <BlogTabs
            tabs={[
              {
                id: "articulos",
                label: t("navArticles"),
                items: posts.map((post) => ({
                  key: post.slug,
                  text: [post.title, post.description, ...post.tags].join(" "),
                  row: (
                    <Link href={`/${post.slug}`} className={ROW_LINK}>
                      <h2 className={ROW_NAME}>{post.title}</h2>
                      <Thread date={post.date} label={dateOf(post.date)} />
                    </Link>
                  ),
                })),
              },
              {
                id: "reflexiones",
                label: t("navReflexiones"),
                items: reflexiones.map((r) => ({
                  key: r.slug,
                  text: r.title,
                  row: (
                    <Link href={`/reflexiones/${r.slug}`} className={ROW_LINK}>
                      <h2 className={ROW_NAME}>{r.title}</h2>
                      <Thread date={r.date} label={dateOf(r.date)} />
                    </Link>
                  ),
                })),
              },
              {
                id: "prensa",
                label: t("navPress"),
                items: pressItems.map((item) => ({
                  key: String(item.id),
                  text: [item.outlet, item.program, item.title].join(" "),
                  row: (
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className={ROW_LINK}>
                      <h2 className={ROW_NAME}>
                        {item.outlet} <ArrowOut />
                      </h2>
                      <Thread date={item.date} label={dateOf(item.date)}>
                        {item.title}
                      </Thread>
                    </a>
                  ),
                })),
              },
            ]}
          />
        </Messages>
      </div>
    </main>
  )
}
