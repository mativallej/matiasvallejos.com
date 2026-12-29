import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { Library } from "@/components/library"

/**
 * La puerta a las notas, escrita a mano y a tamaño de cartel.
 *
 * Arriba lleva el estante de la biblioteca, integrado en la misma sección.
 *
 * Reemplaza el índice de notas que vivía acá —un árbol de carpetas con rubros
 * y contadores— que explicaba la estructura antes de que a nadie le importara.
 * El listado completo sigue estando, pero del otro lado del link.
 */
export function FieldNotes({
  books,
  totalBooks,
}: {
  books: React.ComponentProps<typeof Library>["books"]
  totalBooks: number
}) {
  const t = useTranslations("FieldNotes")

  return (
    <section id="notes" data-surface="light" className="bg-[#FAFAF9] px-4 py-20 md:py-28 lg:px-8">
      <div className="mx-auto max-w-[1080px]">
        {/* El estante, arriba a la derecha y sobre el cartel: biblioteca y
            notas son la misma idea —lo que leo y lo que me queda. */}
        <Library books={books} total={totalBooks} />

        <Link
          href="/notes"
          className="group block bg-[#EFEDEA] px-6 py-20 text-center transition-colors duration-300 hover:bg-[#E7E4E0]  md:py-28"
        >
          <span className="font-hand text-[clamp(2.5rem,9vw,6.5rem)] leading-[1.05] text-[#B84D1E]">
            {t("title")}
          </span>
          <span className="mt-6 block font-mono text-[11px] uppercase tracking-[0.12em] text-[#57534E] transition-colors duration-200 group-hover:text-[#12100E]">
            {t("cta")} →
          </span>
        </Link>
      </div>
    </section>
  )
}
