import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Link } from "@/i18n/navigation"
import {
  getAllConceptParams,
  getConcept,
  getConceptsForNote,
  getAllNotes,
  isConceptIndexable,
} from "@/lib/notes"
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
  const bookTitle = book?.title ?? slug

  // El titulo del concepto es la cita entera: mediana de 84 caracteres y hasta 266,
  // asi que el <title> se cortaba y Google elegia el que mostrar.
  // El presupuesto es 60 caracteres **incluido** el sufijo " · Matias Vallejos" que
  // agrega el template del layout, que son 18 fijos. Con lo que queda se arma
  // "<cita recortada> · <libro>", y si el libro no entra se cae solo: vive igual en
  // la description y en la migaja. docs/seo/ANTIPATRONES.md#b3
  const BRAND_SUFFIX = " · Matias Vallejos".length
  const forBook = 3 + bookTitle.length
  const withBook = 60 - BRAND_SUFFIX - forBook >= 24
  const title = withBook
    ? `${truncateAtWord(found.title, 60 - BRAND_SUFFIX - forBook)} · ${bookTitle}`
    : truncateAtWord(found.title, 60 - BRAND_SUFFIX)

  const description = truncate(
    `«${found.title}» — de mis notas de ${bookTitle}.`,
    155,
  )

  return {
    title,
    description,
    alternates: buildAlternates(`/notes/${slug}/${concept}`, locale as Locale, { singleLanguage: true }),
    // Debajo del umbral de D-08 la pagina se publica igual pero no entra al indice:
    // es solo la cita de un libro ajeno, sin lectura propia. `noindex` es reversible
    // y conserva los enlaces internos; borrarla no.
    robots: isConceptIndexable(found) ? undefined : { index: false, follow: true },
  }
}

function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`
}

function truncateAtWord(text: string, max: number): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const at = cut.lastIndexOf(" ")
  return `${(at > max * 0.6 ? cut.slice(0, at) : cut).trimEnd()}…`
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
          <span className="mt-8 block font-mono text-[10px] uppercase tracking-[0.1em] text-[#8A857F]">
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
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#8A857F]">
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
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#8A857F]">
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
