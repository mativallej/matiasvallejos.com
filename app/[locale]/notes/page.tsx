import type { Metadata } from "next"
import Image from "next/image"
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

export default async function NotesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations("NotesPage")
  const notes = getAllNotes()

  // Una sección por carpeta del vault, en el orden en que pesan.
  const categories = [...new Set(notes.map((n) => n.category))].sort((a, b) => {
    const count = (c: string) => notes.filter((n) => n.category === c).length
    return count(b) - count(a) || a.localeCompare(b)
  })

  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [{ key: "notes", path: "/notes" }]),
  )

  return (
    <main className="min-h-screen bg-[#080706]">
      <JsonLd data={breadcrumbs} />
      <Navbar />

      <div className="mx-auto max-w-[1080px] px-4 py-10 md:py-16 lg:px-8">
        <div className="flex items-baseline justify-between gap-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
            {t("label")}
          </span>
          <span className="font-mono text-[11px] text-[#57534E] tabular-nums">
            {notes.length}
          </span>
        </div>

        <h1 className="mt-6 max-w-[18ch] font-serif text-[32px] font-bold leading-[1.08] tracking-[-0.02em] text-white md:text-[44px]">
          {t("title")}
        </h1>
        <p className="mt-4 max-w-[58ch] text-body-sm leading-relaxed text-[#78716C]">
          {t("description")}
        </p>

        <div className="mt-12 flex flex-col gap-12">
          {categories.map((category) => (
            <section key={category}>
              <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#FB923C]">
                {category}
              </h2>

              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {notes
                  .filter((note) => note.category === category)
                  .map((note) => (
                    <li key={note.slug}>
                      <Link
                        href={`/notes/${note.slug}`}
                        className="group flex h-full gap-4 rounded-2xl border border-[#3D3935]/60 bg-[#0C0A09] p-4 transition-colors duration-200 hover:border-[#57534E]"
                      >
                        {note.cover ? (
                          <div className="relative h-[84px] w-[56px] shrink-0 overflow-hidden rounded-[2px] ring-1 ring-white/10">
                            <Image
                              src={note.cover}
                              alt=""
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          </div>
                        ) : (
                          <div className="h-[84px] w-[56px] shrink-0 rounded-[2px] bg-[#1C1917]" />
                        )}

                        <div className="flex min-w-0 flex-col">
                          <span className="text-body-sm font-semibold leading-snug text-[#E7E5E4] transition-colors duration-200 group-hover:text-white">
                            {note.title}
                          </span>
                          <span className="mt-1 font-mono text-[11px] text-[#57534E]">
                            {note.author}
                          </span>
                          <span className="mt-auto flex items-center gap-3 pt-2 font-mono text-[11px] text-[#3D3935]">
                            {note.rate > 0 && (
                              <span
                                className="text-[22px] leading-none tracking-[0.08em] text-[#FB923C]"
                                aria-label={`${note.rate} de 5`}
                              >
                                {"★".repeat(note.rate)}
                                <span className="text-[#57534E]">{"☆".repeat(5 - note.rate)}</span>
                              </span>
                            )}
                            <span className="tabular-nums">
                              {noteConceptCount(note)} {t("concepts")}
                            </span>
                          </span>
                        </div>
                      </Link>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </div>

      <Footer />
    </main>
  )
}
