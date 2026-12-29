import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

export type WritingEntry = {
  href: string
  title: string
  kind: "blog" | "reflexion"
}

/**
 * Lo último escrito, en dos celdas de la misma grilla que las métricas: el
 * artículo a un lado, la reflexión al otro.
 *
 * Antes era una sola celda a todo el ancho que rotaba entre las dos cada 4,2s.
 * Rotar escondía una de las dos la mitad del tiempo y obligaba a leer la
 * etiqueta para saber qué estabas mirando; partidas, cada una está siempre.
 */
function Cell({ entry, label, wide }: { entry: WritingEntry; label: string; wide: boolean }) {
  return (
    <li className={wide ? "sm:col-span-6" : "sm:col-span-3"}>
      <Link
        href={entry.href}
        className="group flex h-full min-h-[96px] flex-col justify-center gap-2 bg-[#EFEDEA] px-5 py-6 transition-colors duration-300 hover:bg-[#E7E4E0] md:min-h-[112px] md:px-6"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B6560]">
          {label}
        </span>
        <span className="flex items-center justify-between gap-5">
          <span className="font-serif text-[18px] leading-snug text-[#12100E] md:text-[22px]">
            {entry.title}
          </span>
          <span
            aria-hidden="true"
            className="shrink-0 font-mono text-[13px] text-[#6B6560] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#12100E]"
          >
            →
          </span>
        </span>
      </Link>
    </li>
  )
}

export function WritingLatest({ entries }: { entries: WritingEntry[] }) {
  const t = useTranslations("WritingCard")

  // La primera de cada tipo: `entries` ya viene en orden, lo último adelante.
  const blog = entries.find((e) => e.kind === "blog")
  const reflexion = entries.find((e) => e.kind === "reflexion")
  const alone = !blog || !reflexion

  return (
    <>
      {blog && <Cell entry={blog} label={t("kindBlog")} wide={alone} />}
      {reflexion && <Cell entry={reflexion} label={t("kindReflexion")} wide={alone} />}
    </>
  )
}
