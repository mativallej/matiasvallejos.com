import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { format, parseISO } from "date-fns"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { PostToc } from "@/components/post-toc"
import { AuthorBio } from "@/components/author-bio"
import { PostAudio } from "@/components/post-audio"
import { JsonLd } from "@/components/json-ld"
import { getAllPostSlugs, getPostBySlug } from "@/lib/blog"
import { blogPostingSchema, breadcrumbSchema } from "@/lib/schema"
import { buildAlternates, metaDescription, absoluteUrl, SITE_URL, buildBreadcrumbs } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"

export async function generateStaticParams() {
  const slugs = getAllPostSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  try {
    const post = await getPostBySlug(slug)
    const url = absoluteUrl(`/${slug}`)
    // og:image y twitter:image tienen que ser absolutas: una ruta relativa pasa los
    // validadores pero X y LinkedIn no la resuelven, y la tarjeta sale sin imagen.
    const ogImage = post.cover
      ? `${SITE_URL}${post.cover.src}`
      : `${SITE_URL}/og-1200x630.jpg`
    return {
      title: post.title,
      description: metaDescription(post.description),
      authors: [{ name: "Matias Vallejos", url: SITE_URL }],
      alternates: buildAlternates(`/${slug}`, locale as Locale, { singleLanguage: true }),
      openGraph: {
        title: post.title,
        description: metaDescription(post.description),
        url,
        type: "article",
        publishedTime: post.date,
        tags: post.tags,
        authors: ["Matias Vallejos"],
        images: [
          {
            url: ogImage,
            width: post.cover?.width ?? 1200,
            height: post.cover?.height ?? 630,
            alt: post.cover?.alt ?? post.title,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: post.title,
        description: metaDescription(post.description),
        images: [ogImage],
      },
    }
  } catch {
    return { title: "Post Not Found" }
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const t = await getTranslations("BlogPost")

  let post
  try {
    post = await getPostBySlug(slug)
  } catch {
    notFound()
  }

  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [
      { key: "blog", path: "/blog" },
      { key: "blog", path: `/${post.slug}`, nameOverride: post.title },
    ]),
  )

  return (
    <main
      data-surface="light"
      className="flex min-h-screen flex-col bg-[#FAFAF9] text-[#12100E]"
    >
      <JsonLd data={blogPostingSchema(post, locale)} />
      <JsonLd data={breadcrumbs} />
      <Navbar />

      {/* Misma estructura que los casos de estudio: etiqueta, titular grande,
          línea de metadata, y después la imagen a todo el ancho. */}
      <article className="mx-auto w-full max-w-[1080px] px-4 lg:px-8">
        <header className="pt-24 md:pt-32">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6560]">
            {post.category}
          </p>
          <h1 className="mt-5 max-w-[900px] text-balance font-serif text-[36px] font-normal leading-[1.06] tracking-[-0.03em] sm:text-[52px] md:text-[62px]">
            {post.title}
          </h1>
          <p className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.1em] text-[#57534E]">
            <span className="text-[#12100E]">
              {format(parseISO(post.date), "MMMM d, yyyy")}
            </span>
            <span aria-hidden="true" className="text-[#A8A29E]">·</span>
            <span>{post.readTime}</span>
            {post.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="flex items-center gap-3">
                <span aria-hidden="true" className="text-[#A8A29E]">·</span>
                <span>{tag}</span>
              </span>
            ))}
          </p>
        </header>

        {post.cover && (
          <figure className="mt-10 md:mt-14">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.cover.src}
              alt={post.cover.alt}
              width={post.cover.width}
              height={post.cover.height}
              className="h-auto w-full"
            />
            {post.cover.caption && (
              <figcaption className="mt-3 font-mono text-[11px] uppercase tracking-[0.1em] text-[#6B6560]">
                {post.cover.caption}
              </figcaption>
            )}
          </figure>
        )}

        {/* Dos columnas en lg: el índice vive en el margen izquierdo y el
            texto mantiene su medida. Abajo de lg el índice no se renderiza. */}
        <div className="mt-14 md:mt-20 lg:grid lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-12">
          <PostToc label={t("toc")} />

          <div className="mx-auto w-full max-w-[680px]">
          <p className="text-[20px] leading-[1.55] tracking-[-0.01em] text-[#12100E] md:text-[23px]">
            {post.description}
          </p>

          {post.audio && <PostAudio audio={post.audio} locale={locale} />}

          <div
            className="prose prose-custom prose-light mt-10 max-w-none"
            dangerouslySetInnerHTML={{ __html: post.html }}
          />

          <AuthorBio locale={locale} />

          <div className="mt-14 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-[#12100E]/10 pt-7 font-mono text-[12px] uppercase tracking-[0.1em] md:mt-20">
            <Link href="/blog" className="text-[#57534E] transition-colors hover:text-[#12100E]">
              ← {t("backToBlog")}
            </Link>
            {post.twitterUrl && (
              <a
                href={post.twitterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#57534E] transition-colors hover:text-[#12100E]"
              >
                {t("readOnTwitter")}
              </a>
            )}
            <a
              href="https://cafecito.app/mativallej"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#12100E] underline decoration-[#12100E]/25 underline-offset-4 transition-colors hover:decoration-[#12100E]"
            >
              {t("buyCafecito")}
            </a>
          </div>
          </div>
        </div>
      </article>

      <Footer />
    </main>
  )
}
