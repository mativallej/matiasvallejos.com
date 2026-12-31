import type { Metadata } from "next"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { Reading } from "@/components/reading"
import { Row, Rows } from "@/components/row"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbSchema } from "@/lib/schema"
import { getAllNotes, noteConceptCount } from "@/lib/notes"
import { buildAlternates, buildBreadcrumbs } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const isEs = locale === "es"
  return {
    title: isEs ? "Notas" : "Notes",
    description: isEs
      ? "Las notas de los libros que leo: de qué va cada uno y el índice de conceptos que me llevé."
      : "Notes from the books I read: what each one is about and the concepts I took from it.",
    alternates: buildAlternates("/notes", locale as Locale, { singleLanguage: true }),
  }
}

/**
 * El cuaderno abierto: un renglón por libro, en el orden de `getAllNotes()`, que es por
 * puntaje y por cuánto hay para leer.
 */
export default async function NotesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations("NotesPage")
  const tNote = await getTranslations("NotePage")
  const tNav = await getTranslations("Navbar")
  const notes = getAllNotes()

  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [{ key: "notes", path: "/notes" }]),
  )

  return (
    <main data-surface="light" className="min-h-screen bg-[#FAFAF9] text-[#12100E]">
      <JsonLd data={breadcrumbs} />
      <Navbar />

      <Reading back={{ href: "/reading", label: tNav("reading") }} meta={String(notes.length)} title={t("title")} intro={t("description")}>
        <Rows className="mt-10">
          {notes.map((note) => (
            <Row
              key={note.slug}
              as="span"
              href={`/notes/${note.slug}`}
              name={
                <>
                  {note.title} <span className="block text-small leading-[1.35] text-[#6B6560]">{note.author}</span>
                </>
              }
              value={
                <>
                  {noteConceptCount(note)}
                  <span className="sr-only sm:not-sr-only"> {noteConceptCount(note) === 1 ? tNote("concept") : t("concepts")}</span>
                </>
              }
            />
          ))}
        </Rows>
      </Reading>
    </main>
  )
}
