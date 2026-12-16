import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Image from "next/image"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Link } from "@/i18n/navigation"
import { NoteShare } from "@/components/note-share"
import { getAllNoteSlugs, getNoteBySlug, noteConceptCount } from "@/lib/notes"
import { absoluteUrl, buildAlternates, metaDescription } from "@/lib/seo"
import { routing, type Locale } from "@/i18n/routing"

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    getAllNoteSlugs().map((slug) => ({ locale, slug })),
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const note = await getNoteBySlug(slug)
  if (!note) return {}

  return {
    // 60 caracteres incluido el sufijo " · Matias Vallejos" que agrega el layout,
    // que son 18 fijos. Si el autor no entra, se cae: ya esta en la pagina y en el
    // h1. docs/seo/ANTIPATRONES.md#b3
    title:
      `${note.title} — ${note.author}`.length <= 60 - 18
        ? `${note.title} — ${note.author}`
        : note.title.length <= 60 - 18
          ? note.title
          : `${note.title.slice(0, 60 - 19).trimEnd()}…`,
    description: metaDescription(
      note.focused ||
        `Mis notas de ${note.title}, de ${note.author}: de qué va el libro y el índice de conceptos que me llevé.`,
    ),
    alternates: buildAlternates(`/notes/${slug}`, locale as Locale, { singleLanguage: true }),
  }
}

export default async function NotePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  setRequestLocale(locale)

  const note = await getNoteBySlug(slug)
  if (!note) notFound()

  const t = await getTranslations("NotePage")
  const concepts = noteConceptCount(note)

  return (
    <main className="min-h-screen bg-[#080706]">
      <Navbar />

      <article className="px-4 lg:px-8 py-10 md:py-16 max-w-[760px] mx-auto">
        <Link
          href="/notes"
          className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E] transition-colors hover:text-[#FAFAF9]"
        >
          <span
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:-translate-x-0.5"
          >
            ←
          </span>
          {t("back")}
        </Link>

        <header className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-8">
          {note.cover && (
            <div className="relative h-[186px] w-[124px] shrink-0 overflow-hidden rounded-[3px] shadow-xl shadow-black/60 ring-1 ring-white/10">
              <Image
                src={note.cover}
                alt={`${note.title} — ${note.author}`}
                fill
                sizes="124px"
                className="object-cover"
              />
            </div>
          )}

          <div className="min-w-0">
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#57534E]">
              {note.category}
            </span>
            <h1 className="mt-2 font-serif text-[30px] md:text-[40px] font-bold leading-[1.08] tracking-[-0.02em] text-white">
              {note.title}
            </h1>
            <p className="mt-2 text-[16px] text-[#A8A29E]">{note.author}</p>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] text-[#57534E]">
              {note.rate > 0 && (
                <span
                  className="text-[26px] leading-none tracking-[0.08em] text-[#FB923C]"
                  aria-label={`${note.rate} de 5`}
                >
                  {"★".repeat(note.rate)}
                  <span className="text-[#57534E]">{"☆".repeat(5 - note.rate)}</span>
                </span>
              )}
              <span className="tabular-nums">
                {concepts} {concepts === 1 ? t("concept") : t("concepts")}
              </span>
              {note.bookId !== null && (
                <Link
                  href="/reading"
                  className="text-[#A8A29E] underline-offset-4 transition-colors hover:text-[#FAFAF9] hover:underline"
                >
                  {t("seeInReading")} →
                </Link>
              )}
            </div>

            <NoteShare
              slug={note.slug}
              title={note.title}
              author={note.author}
              url={absoluteUrl(`${locale === "es" ? "/es" : ""}/notes/${note.slug}`)}
            />

          </div>
        </header>

        {note.focused && (
          <p className="mt-8 border-l-2 border-[#3D3935] pl-4 font-serif text-[17px] italic leading-relaxed text-[#D6D3D1]">
            {note.focused}
          </p>
        )}

        {note.html && (
          <div
            className="prose prose-invert mt-10 max-w-none prose-headings:font-serif prose-headings:tracking-tight prose-h2:text-[20px] prose-h2:mb-2 prose-p:text-[#A8A29E] prose-p:leading-relaxed prose-a:text-[#FB923C]"
            dangerouslySetInnerHTML={{ __html: note.html }}
          />
        )}

        {/* El índice de conceptos: cada ítem es una nota atómica del vault. Las que se
            publicaron se abren; las que quedaron fuera se leen como texto. */}
        {note.sections.length > 0 && (
          <section className="mt-12">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
              {t("conceptIndex")}
            </h2>

            <div className="mt-5 flex flex-col gap-7">
              {note.resolved.map((section, i) => (
                <div key={`${section.heading}-${i}`}>
                  {section.heading && (
                    <h3 className="font-serif text-[15px] italic text-[#A8A29E]">
                      {section.heading}
                    </h3>
                  )}
                  <ul className="mt-2 flex flex-col gap-1.5">
                    {section.items.map((item, j) => (
                      <li
                        key={`${item.label}-${j}`}
                        className="flex items-baseline gap-2.5 text-body-sm leading-relaxed"
                      >
                        <span aria-hidden="true" className="font-mono text-[11px] text-[#3D3935]">
                          ↳
                        </span>
                        {/* El que tiene nota escrita se abre; el que no, se lee y ya. */}
                        {item.slug ? (
                          <Link
                            href={`/notes/${note.slug}/${item.slug}`}
                            className="min-w-0 text-[#D6D3D1] underline decoration-[#3D3935] decoration-1 underline-offset-4 transition-colors duration-200 hover:text-white hover:decoration-[#FB923C]"
                          >
                            {item.label}
                          </Link>
                        ) : (
                          <span className="min-w-0 text-[#78716C]">{item.label}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <p className="mt-8 font-mono text-[11px] text-[#3D3935]">{t("conceptsNote")}</p>
          </section>
        )}
      </article>

      <Footer />
    </main>
  )
}
