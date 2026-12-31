import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { Reading } from "@/components/reading"
import { Row, Rows } from "@/components/row"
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
    <main data-surface="light" className="min-h-screen bg-[#FAFAF9] text-[#12100E]">
      <Navbar />

      <Reading
        back={{ href: `/notes/${slug}`, label: book?.title ?? t("back") }}
        meta={found.group && !found.group.startsWith(book?.title ?? slug) ? found.group : undefined}
        title={found.title}
        html={found.html}
        after={
          <Rows className="mt-14">
            {prev && <Row as="span" href={`/notes/${slug}/${prev.slug}`} name={prev.title} value={t("previous")} />}
            {next && <Row as="span" href={`/notes/${slug}/${next.slug}`} name={next.title} value={t("next")} />}
          </Rows>
        }
      />
    </main>
  )
}
