import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { now } from "@/data/now"

/**
 * "Qué estoy haciendo ahora", en filas: a la izquierda el qué, a la derecha
 * el detalle alineado al margen opuesto, separados por una línea de 1px.
 *
 * Las filas salen de `now.items`, partidas por el guion largo que ya traen.
 * Si un item no lo tiene, va entero del lado izquierdo y no se inventa texto.
 */
function split(text: string): [string, string] {
  const i = text.indexOf("—")
  if (i === -1) return [text.trim(), ""]
  return [text.slice(0, i).trim(), text.slice(i + 1).trim()]
}

export function NowRows() {
  const t = useTranslations("Now")
  const tNav = useTranslations("Navbar")

  return (
    <section data-surface="light" className="bg-[#FAFAF9] px-4 py-12 md:py-16 lg:px-8">
      <div className="mx-auto max-w-[1080px]">
        <h2 className="max-w-[420px] font-serif text-[22px] leading-[1.2] tracking-[-0.02em] text-[#12100E] md:text-[26px]">
          {t("whatNow")}
        </h2>

        <ul className="mt-10 md:mt-14">
          {now.items.map((item) => {
            const [what, detail] = split(item.text)
            return (
              <li
                key={item.id}
                className="flex flex-col gap-2 border-t border-[#12100E]/10 py-7 sm:flex-row sm:items-start sm:justify-between sm:gap-10 md:py-9"
              >
                <span className="text-[15px] leading-snug text-[#12100E] sm:max-w-[42%]">
                  {what}
                </span>
                <span className="flex flex-col gap-1 text-[15px] leading-snug text-[#6B6560] sm:max-w-[46%] sm:text-right">
                  {detail ? <span>{detail}</span> : null}
                  {item.link ? (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#57534E] underline decoration-[#12100E]/20 underline-offset-4 transition-colors hover:text-[#12100E] hover:decoration-[#12100E]"
                    >
                      {item.linkLabel ?? item.link}
                    </a>
                  ) : null}
                </span>
              </li>
            )
          })}
        </ul>

        <div className="mt-10 flex flex-col gap-1 border-t border-[#12100E]/10 pt-7 font-mono text-[11px] uppercase tracking-[0.12em] text-[#6B6560]">
          <span>{t("updated", { date: now.updatedAt })}</span>
          <Link
            href="/plan"
            className="w-fit text-[#57534E] transition-colors duration-200 hover:text-[#12100E]"
          >
            {tNav("plan")} →
          </Link>
        </div>
      </div>
    </section>
  )
}
