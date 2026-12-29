import type { Metadata } from "next"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Link } from "@/i18n/navigation"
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
 * El cuaderno abierto: una lista numerada a mano y nada más.
 *
 * Antes eran cards con tapa, estrellas y una sección por carpeta del vault —
 * tres niveles de estructura para catorce notas. Acá la estructura es el orden:
 * `getAllNotes()` ya las ordena por puntaje y por cuánto hay para leer, así que
 * el número de cada fila *es* el ranking. La carpeta quedó como texto al pie de
 * cada título, que es todo el peso que tiene.
 *
 * El naranja aparece sólo en el número que estás tocando: es el único acento de
 * la página, y a ese tamaño hace de cursor.
 */
export default async function NotesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations("NotesPage")
  const notes = getAllNotes()

  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [{ key: "notes", path: "/notes" }]),
  )

  return (
    <main
      data-surface="light"
      className="flex min-h-screen flex-col bg-[#FAFAF9] text-[#12100E]"
    >
      <JsonLd data={breadcrumbs} />
      <Navbar />

      <div className="mx-auto w-full max-w-[1080px] px-4 pt-24 md:pt-32 lg:px-8">
        <div className="flex items-baseline justify-between gap-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6560]">
            {t("label")}
          </span>
          <span className="font-mono text-[11px] tabular-nums text-[#6B6560]">
            {notes.length}
          </span>
        </div>

        <h1 className="mt-8 max-w-[16ch] font-hand text-[clamp(2.75rem,9vw,5.5rem)] leading-[1.02]">
          {t("title")}
        </h1>
        <p className="mt-7 max-w-[52ch] font-mono text-[12px] leading-relaxed text-[#57534E]">
          {t("description")}
        </p>

        <ul className="mt-16 md:mt-20">
          {notes.map((note, i) => (
            <li key={note.slug} className="border-t border-[#12100E]/10 last:border-b">
              <Link
                href={`/notes/${note.slug}`}
                className="group flex items-center gap-5 py-5 md:gap-9 md:py-7"
              >
                {/* Escrito a mano y a dos dígitos: con el cero adelante todas
                    las filas arrancan en la misma columna sin tabular-nums,
                    que en Caveat no existe. */}
                <span
                  aria-hidden="true"
                  className="shrink-0 font-hand text-[clamp(2.1rem,6vw,3.5rem)] leading-none text-[#12100E]/25 transition-colors duration-200 group-hover:text-[#B84D1E] w-[2.2ch]"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>

                <span className="min-w-0 flex-1 transition-transform duration-300 ease-out group-hover:translate-x-1">
                  <span className="block font-serif text-[19px] leading-[1.15] tracking-[-0.02em] md:text-[26px]">
                    {note.title}
                  </span>
                  <span className="mt-2 block font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6560]">
                    {note.author}
                    {note.category && (
                      <>
                        <span aria-hidden="true" className="px-2 text-[#A8A29E]">
                          ·
                        </span>
                        {note.category}
                      </>
                    )}
                  </span>
                </span>

                <span className="hidden shrink-0 font-mono text-[11px] tabular-nums text-[#A8A29E] transition-colors duration-200 group-hover:text-[#57534E] sm:block">
                  {noteConceptCount(note)} {t("concepts")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-auto">
        <Footer />
      </div>
    </main>
  )
}
