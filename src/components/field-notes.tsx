import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { NotesGraph } from "@/components/notes-graph"
import { getNotesGraph, GRAPH } from "@/lib/notes-graph"

const NAME = "relative transition-colors duration-200 hover:text-[#57534E]"

/**
 * La hoja de las notas de los libros, dibujadas como el grafo de Obsidian. La pelota es la nota del medio y lleva a todas; cada libro, a la
 * suya. Abajo queda la puerta a la biblioteca, que antes era un estante de tapas.
 */
export function FieldNotes({ totalBooks }: { totalBooks: number }) {
  const t = useTranslations("FieldNotes")
  const tLibrary = useTranslations("Library")
  const graph = getNotesGraph()

  return (
    <section id="notes" data-surface="light" className="relative flex h-full flex-col text-[#12100E] [container-type:size]">
      <h2>{t("title")}</h2>
      <NotesGraph graph={graph} frame={GRAPH} title={t("title")}>
        <Link href="/notes" data-door data-title aria-label={t("cta")}>
          <text x={GRAPH.x} y={GRAPH.y + 84} textAnchor="middle">
            <tspan>[[</tspan>
            {t("title")}
            <tspan>]]</tspan>
          </text>
        </Link>
      </NotesGraph>
      <div className="bk-foot flex justify-between gap-6 px-9 pb-3 pt-3 font-mono text-[13px] lowercase">
        <p>{t("count", { notes: graph.books.length, concepts: graph.books.reduce((n, b) => n + b.concepts.length, 0) })}</p>
        <Link href="/notes" className={NAME}>
          {t("cta")} <span aria-hidden="true">→</span>
        </Link>
        <Link href="/reading" className={NAME}>
          {tLibrary("cta")} ({totalBooks}) <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}
