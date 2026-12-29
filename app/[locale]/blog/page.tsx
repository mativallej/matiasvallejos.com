import type { Metadata } from "next"
import { format, parseISO } from "date-fns"
import { es as esLocale } from "date-fns/locale"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { SectionNav } from "@/components/section-nav"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbSchema, pressItemListSchema } from "@/lib/schema"
import { getAllPosts, getBlogStats } from "@/lib/blog"
import { getAllReflexiones } from "@/lib/reflexiones"
import { press } from "@/data/press"
import { buildAlternates, buildBreadcrumbs } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"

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
    openGraph: { title, description, type: "website" },
  }
}

/** `getAllPosts()` no trae `readTime`: lo calcula `getPostBySlug`. Mismo ritmo. */
function readTime(content: string): string {
  const words = content.trim().split(/\s+/).length
  return `${Math.max(1, Math.ceil(words / 200))} min`
}

const CARD =
  "group flex h-full min-h-[230px] flex-col justify-end gap-2 bg-[#EFEDEA] p-5 transition-colors duration-300 hover:bg-[#E7E4E0] md:p-6 lg:aspect-auto"

/**
 * Todo lo que escribe, en una página: los ensayos del blog y las reflexiones,
 * separados por un índice pegado a la izquierda.
 *
 * Antes eran dos rutas con el mismo encabezado y un link cruzado entre ellas —
 * `/blog` con su filtro por tags y `/reflexiones` con sus burbujas. Acá son dos
 * secciones de la misma página: `/reflexiones` redirige con 301 y sus notas
 * sueltas siguen viviendo en `/reflexiones/<slug>`.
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
  const stats = getBlogStats()

  const dateOf = (iso: string) =>
    format(parseISO(iso), "MMM yyyy", locale === "es" ? { locale: esLocale } : undefined)

  // `logoOnly` son los medios que sólo aportan su logo al muro de la home.
  const pressItems = press.filter((p) => !p.logoOnly)

  const sections = [
    { id: "articulos", label: t("navArticles") },
    { id: "reflexiones", label: t("navReflexiones") },
    { id: "prensa", label: t("navPress") },
  ]

  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [{ key: "blog", path: "/blog" }]),
  )

  return (
    <main data-surface="light" className="min-h-screen bg-[#FAFAF9] text-[#12100E]">
      <JsonLd data={breadcrumbs} />
      <JsonLd data={pressItemListSchema()} />
      <Navbar />

      <div className="mx-auto w-full max-w-[1080px] px-4 lg:px-8">
        <header className="pt-24 md:pt-32">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6560]">
            {t("label")}
          </p>
          <h1 className="mt-6 max-w-[16ch] text-balance font-serif text-[clamp(38px,6.2vw,74px)] font-normal leading-[1.03] tracking-[-0.035em]">
            {t("title")}{" "}
            <span className="text-[#6B6560]">{t("titleAccent")}</span>
          </h1>
          <p className="mt-7 font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6560]">
            {stats.posts} {t("statsPosts", { count: stats.posts })}
            <span aria-hidden="true" className="px-2 text-[#A8A29E]">·</span>
            {stats.words.toLocaleString(locale)} {t("statsWords", { count: stats.words })}
            <span aria-hidden="true" className="px-2 text-[#A8A29E]">·</span>
            {stats.minutes} {t("statsMinutes")}
          </p>
        </header>

        <div className="mt-16 md:mt-24 lg:grid lg:grid-cols-[150px_minmax(0,1fr)] lg:gap-16">
          <SectionNav sections={sections} />

          <div>
            <section id="articulos" className="scroll-mt-24">
              <p className="max-w-[62ch] text-[16px] leading-[1.7] text-[#44403C]">
                {t("description")}
              </p>
              <ul className="mt-9 grid grid-cols-1 gap-2 sm:grid-cols-2 md:gap-3 lg:auto-rows-[260px]">
                {posts.map((post) => (
                  <li key={post.slug}>
                    <Link href={`/${post.slug}`} className={CARD}>
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B6560]">
                        {dateOf(post.date)}
                        <span aria-hidden="true" className="px-2 text-[#A8A29E]">·</span>
                        {readTime(post.content)}
                      </span>
                      <span className="font-serif text-[21px] leading-[1.15] tracking-[-0.02em] text-[#12100E] md:text-[25px]">
                        {post.title}
                      </span>
                      <span className="line-clamp-3 text-[14px] leading-snug text-[#57534E]">
                        {post.description}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            {/* Las reflexiones no llevan bajada ni tiempo de lectura: son cortas
                y el título es el texto entero. */}
            <section id="reflexiones" className="mt-24 scroll-mt-24 md:mt-32">
              <p className="max-w-[62ch] text-[16px] leading-[1.7] text-[#44403C]">
                {t("reflexionesIntro")}
              </p>
              <ul className="mt-9">
                {reflexiones.map((r) => (
                  <li key={r.slug} className="border-t border-[#12100E]/10 last:border-b">
                    <Link
                      href={`/reflexiones/${r.slug}`}
                      className="group flex flex-col gap-2 py-7 md:flex-row md:items-baseline md:gap-10"
                    >
                      <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B6560] md:w-[100px]">
                        {dateOf(r.date)}
                      </span>
                      <span className="font-serif text-[21px] leading-[1.25] tracking-[-0.02em] text-[#12100E] transition-transform duration-300 ease-out group-hover:translate-x-1 md:text-[26px]">
                        {r.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            {/* Lo que escribieron otros. Mismo renglón que las reflexiones: la
                fecha al margen y el título. El medio hace de firma. */}
            <section id="prensa" className="mt-24 scroll-mt-24 md:mt-32">
              <p className="max-w-[62ch] text-[16px] leading-[1.7] text-[#44403C]">
                {t("pressIntro")}
              </p>
              <ul className="mt-9">
                {pressItems.map((item) => (
                  <li key={item.id} className="border-t border-[#12100E]/10 last:border-b">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col gap-2 py-7 md:flex-row md:items-baseline md:gap-10"
                    >
                      <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B6560] md:w-[100px]">
                        {dateOf(item.date)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-serif text-[20px] leading-[1.25] tracking-[-0.02em] text-[#12100E] transition-transform duration-300 ease-out group-hover:translate-x-1 md:text-[24px]">
                          {item.title}
                        </span>
                        {/* La flecha va pegada al medio y no en una columna
                            propia: en una sola columna caía sola en su renglón. */}
                        <span className="mt-2 block font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B6560] transition-colors duration-200 group-hover:text-[#12100E]">
                          {item.outlet}
                          {item.program && (
                            <>
                              <span aria-hidden="true" className="px-2 text-[#A8A29E]">·</span>
                              {item.program}
                            </>
                          )}
                          <span aria-hidden="true" className="pl-2">↗</span>
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>

      <div className="mt-24 md:mt-32">
        <Footer />
      </div>
    </main>
  )
}
