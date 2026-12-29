import type { Metadata } from "next"
import { setRequestLocale } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { ReadingClient } from "./reading-client"
import { JsonLd } from "@/components/json-ld"
import { booksItemListSchema, breadcrumbSchema } from "@/lib/schema"
import { getAllNotes } from "@/lib/notes"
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
    title: isEs ? "Lo que leo" : "What I read",
    description: isEs
      ? "Los libros que leí — con veredicto honesto: must-read, worth-it, skim o skip. Lo que aprendí y dónde lo apliqué."
      : "Books I've read — with honest verdicts: must-read, worth-it, skim or skip. What I took from each and where I applied it.",
    alternates: buildAlternates("/reading", locale as Locale),
  }
}

export default async function ReadingPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [{ key: "reading", path: "/reading" }]),
  )

  // Qué libro tiene nota escrita, para que el reel pueda ofrecer leerla.
  const noteByBook: Record<number, string> = {}
  for (const note of getAllNotes()) {
    if (note.bookId !== null) noteByBook[note.bookId] = note.slug
  }

  return (
    <main data-surface="light" className="min-h-screen bg-[#FAFAF9] text-[#12100E]">
      <JsonLd data={breadcrumbs} />
      <JsonLd data={booksItemListSchema()} />
      <Navbar />
      <ReadingClient noteByBook={noteByBook} />
    </main>
  )
}
