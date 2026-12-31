import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Image from "next/image"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { FootLink, Reading } from "@/components/reading"
import { LINK, SOFT } from "@/components/row"
import { Link } from "@/i18n/navigation"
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
  const tShare = await getTranslations("NoteShare")
  const concepts = noteConceptCount(note)
  const url = absoluteUrl(`${locale === "es" ? "/es" : ""}/notes/${note.slug}`)
  const share = `https://x.com/intent/tweet?${new URLSearchParams({ text: tShare("text", { title: note.title, author: note.author }), url })}`

  return (
    <main data-surface="light" className="min-h-screen bg-[#FAFAF9] text-[#12100E]">
      <Navbar />

      <Reading
        back={{ href: "/notes", label: t("back") }}
        meta={`${concepts} ${concepts === 1 ? t("concept") : t("concepts")}`}
        title={note.title}
        intro={note.author}
        html={note.html || undefined}
        foot={
          <>
            {note.bookId !== null && (
              <Link href="/reading" className="-my-3 py-3 transition-colors duration-200 hover:text-[#12100E]">
                {t("seeInReading")}
              </Link>
            )}
            {/* El .zip trae el índice del libro y cada concepto en su propio archivo, que es
                lo que sirve para tirar la carpeta adentro de un vault. */}
            <FootLink href={`/notes/${note.slug}.zip`} download>
              {tShare("download")}
            </FootLink>
            <FootLink href={share}>{tShare("x")}</FootLink>
          </>
        }
        after={
          note.sections.length > 0 && (
            <section className="mt-14">
              <h2 className={SOFT}>{t("conceptIndex")}</h2>
              {note.resolved.map((section, i) => (
                <div key={`${section.heading}-${i}`} className="mt-6">
                  {section.heading && <h3 className="text-body font-semibold leading-[1.3]">{section.heading}</h3>}
                  <ul className="mt-2 flex flex-col gap-2 text-body leading-[1.5] text-[#44403C]">
                    {section.items.map((item, j) => (
                      <li key={`${item.label}-${j}`}>
                        {/* El que tiene nota escrita se abre; el que no, se lee y ya. */}
                        {item.slug ? (
                          <Link href={`/notes/${note.slug}/${item.slug}`} className={LINK}>
                            {item.label}
                          </Link>
                        ) : (
                          <span className="text-[#6B6560]">{item.label}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <p className="mt-8 text-small text-[#6B6560]">{t("conceptsNote")}</p>
            </section>
          )
        }
      >
        {(note.cover || note.rate > 0) && (
          <div className="mt-8 flex items-end gap-6">
            {note.cover && (
              <Image src={note.cover} alt={`${note.title} — ${note.author}`} width={248} height={372} sizes="124px" className="aspect-[2/3] w-[124px] rounded-[3px] object-cover ring-1 ring-[#12100E]/10" />
            )}
            {note.rate > 0 && (
              <span role="img" aria-label={`${note.rate} de 5`} className="text-body leading-none tracking-[0.12em] text-[#B84D1E]">
                {"★".repeat(note.rate)}
                <span className="text-[#12100E]/25">{"★".repeat(5 - note.rate)}</span>
              </span>
            )}
          </div>
        )}
        {note.focused && <p className="mt-8 font-serif text-lead tracking-[-0.01em]">{note.focused}</p>}
      </Reading>
    </main>
  )
}
