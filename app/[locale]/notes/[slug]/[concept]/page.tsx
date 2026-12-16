import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Link } from "@/i18n/navigation"
import { getAllConceptParams, getConcept, getConceptsForNote, getAllNotes } from "@/lib/notes"
import { buildAlternates } from "@/lib/seo"
import { routing, type Locale } from "@/i18n/routing"

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    getAllConceptParams().map(({ slug, concept }) => ({ locale, slug, concept })),
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string; concept: string }>
}): Promise<Metadata> {
  const { locale, slug, concept } = await params
  const found = await getConcept(slug, concept)
  if (!found) return {}

  const book = getAllNotes().find((n) => n.slug === slug)
  return {
    title: found.title,
    description: `${found.title} — una nota de ${book?.title ?? slug}.`,
    alternates: buildAlternates(`/notes/${slug}/${concept}`, locale as Locale),
  }
}

export default async function ConceptPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string; concept: string }>
}) {
  const { locale, slug, concept } = await params
  setRequestLocale(locale)

  const found = await getConcept(slug, concept)
  if (!found) notFound()

  const t = await getTranslations("ConceptPage")
  const book = getAllNotes().find((n) => n.slug === slug)

  // Los vecinos del mismo libro, para seguir leyendo sin volver al índice.
  const siblings = getConceptsForNote(slug)
  const at = siblings.findIndex((c) => c.slug === concept)
  const prev = at > 0 ? siblings[at - 1] : null
  const next = at < siblings.length - 1 ? siblings[at + 1] : null

  return (
    <main className="min-h-screen bg-[#080706]">
      <Navbar />

      <article className="mx-auto max-w-[680px] px-4 py-10 md:py-16 lg:px-8">
        <Link
          href={`/notes/${slug}`}
          className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E] transition-colors hover:text-[#FAFAF9]"
        >
          <span
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:-translate-x-0.5"
          >
            ←
          </span>
          {book?.title ?? t("back")}
        </Link>

        {found.group && (
          <span className="mt-8 block font-mono text-[10px] uppercase tracking-[0.1em] text-[#57534E]">
            {found.group}
          </span>
        )}

        <h1 className="mt-2 font-serif text-[26px] font-bold leading-[1.15] tracking-[-0.015em] text-white md:text-[34px]">
          {found.title}
        </h1>

        <div
          className="prose prose-invert mt-8 max-w-none prose-p:text-[#A8A29E] prose-p:leading-relaxed prose-strong:text-[#E7E5E4] prose-li:text-[#A8A29E] prose-blockquote:border-l-[#3D3935] prose-blockquote:not-italic prose-blockquote:text-[#D6D3D1] prose-headings:font-serif prose-headings:tracking-tight prose-a:text-[#FB923C] prose-a:no-underline hover:prose-a:underline prose-table:text-[#A8A29E]"
          dangerouslySetInnerHTML={{ __html: found.html }}
        />

        {(prev || next) && (
          <nav className="mt-14 flex items-stretch justify-between gap-3 border-t border-[#3D3935]/60 pt-6">
            {prev ? (
              <Link
                href={`/notes/${slug}/${prev.slug}`}
                className="group flex max-w-[48%] flex-col gap-1 text-left"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#57534E]">
                  {t("previous")}
                </span>
                <span className="line-clamp-2 text-body-sm text-[#A8A29E] transition-colors group-hover:text-[#FAFAF9]">
                  {prev.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link
                href={`/notes/${slug}/${next.slug}`}
                className="group flex max-w-[48%] flex-col gap-1 text-right"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#57534E]">
                  {t("next")}
                </span>
                <span className="line-clamp-2 text-body-sm text-[#A8A29E] transition-colors group-hover:text-[#FAFAF9]">
                  {next.title}
                </span>
              </Link>
            )}
          </nav>
        )}
      </article>

      <Footer />
    </main>
  )
}
