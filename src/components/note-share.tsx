import { getTranslations } from "next-intl/server"

/**
 * Llevarse la nota y compartirla.
 *
 * El .zip trae el índice del libro y cada concepto en su propio archivo, que es lo
 * que sirve para tirar la carpeta adentro de un vault sin partir a mano un markdown
 * gigante.
 *
 * Para compartir hay sólo X: tiene una URL de intención que abre el compositor con
 * el texto puesto. No hay estado ni browser APIs acá, así que esto se renderiza en
 * el server y no baja un gramo de JavaScript.
 */
export async function NoteShare({
  slug,
  title,
  author,
  url,
}: {
  slug: string
  title: string
  author: string
  /** La URL absoluta de esta nota, ya con el prefijo de locale que corresponda. */
  url: string
}) {
  const t = await getTranslations("NoteShare")

  const text = t("text", { title, author })
  const x = `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`

  const pill =
    "inline-flex items-center gap-2 rounded-full border border-[#12100E]/15 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#57534E] transition-colors duration-200 hover:border-[#12100E]/40 hover:text-[#12100E]"

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      <a href={`/notes/${slug}.zip`} download className={`group/dl ${pill}`}>
        <span
          aria-hidden="true"
          className="transition-transform duration-200 group-hover/dl:translate-y-0.5"
        >
          ↓
        </span>
        {t("download")}
      </a>

      <a href={x} target="_blank" rel="noopener noreferrer" className={pill}>
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3 w-3 fill-current">
          <path d="M18.9 2.2h3.3l-7.2 8.2 8.5 11.3h-6.7l-5.2-6.8-6 6.8H2.3l7.7-8.8L1.9 2.2h6.8l4.7 6.2 5.5-6.2Zm-1.2 17.6h1.8L7.4 4.1H5.5l12.2 15.7Z" />
        </svg>
        {t("x")}
      </a>
    </div>
  )
}
