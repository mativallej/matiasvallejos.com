import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { PostToc } from "@/components/post-toc"
import { FootLink, Reading } from "@/components/reading"
import { PostAudio } from "@/components/post-audio"
import { JsonLd } from "@/components/json-ld"
import { CAFECITO } from "@/data/links"
import { getAllPostSlugs, getPostBySlug } from "@/lib/blog"
import { blogPostingSchema, breadcrumbSchema } from "@/lib/schema"
import { buildAlternates, metaDescription, absoluteUrl, SITE_URL, buildBreadcrumbs, shareImage } from "@/lib/seo"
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
    // Sin portada va la tapa en español, que es el idioma de los artículos.
    const { src, ...size } = post.cover ?? { src: "" }
    const image = src ? { url: absoluteUrl(src), ...size } : shareImage("es", post.title)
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
        images: [image],
      },
      twitter: {
        card: "summary_large_image",
        title: post.title,
        description: metaDescription(post.description),
        images: [image.url],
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
  const tBlog = await getTranslations("BlogPage")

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
    <main data-surface="light" className="min-h-screen bg-[#FAFAF9] text-[#12100E]">
      <JsonLd data={blogPostingSchema(post, locale)} />
      <JsonLd data={breadcrumbs} />
      <Navbar />

      <Reading
        back={{ href: "/blog#articulos", label: tBlog("navArticles") }}
        date={post.date}
        meta={post.readTime.replace(" read", "")}
        title={post.title}
        intro={post.description}
        html={post.html}
        aside={<PostToc label={t("toc")} />}
        foot={
          <>
            {post.twitterUrl && <FootLink href={post.twitterUrl}>{t("readOnTwitter")}</FootLink>}
            <FootLink href={CAFECITO}>{t("buyCafecito")}</FootLink>
          </>
        }
      >
        {post.cover && (
          <figure className="mt-8">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.cover.src}
              alt={post.cover.alt}
              width={post.cover.width}
              height={post.cover.height}
              className="h-auto w-full rounded-md"
            />
            {post.cover.caption && (
              <figcaption className="mt-3 text-small text-[#6B6560]">{post.cover.caption}</figcaption>
            )}
          </figure>
        )}
        {post.audio && <PostAudio audio={post.audio} locale={locale} />}
      </Reading>
    </main>
  )
}
