import { useTranslations } from "next-intl"
import { BrandFoot } from "@/components/brand-foot"
import { products } from "@/data/products"

/**
 * La segunda hoja: Tegu, a un click. Toda la hoja abre tegu.ar.
 *
 * Tiene su propia pelota, verde y con el logo. No es la del libro: la naranja sigue de
 * largo y para en el `data-ball`, como punto final de la palabra.
 */
export function Tegu() {
  const t = useTranslations("Tegu")
  const tegu = products.find((p) => p.slug === "tegu")!

  return (
    <section data-surface="light" className="relative flex h-full flex-col justify-end text-[#12100E] [container-type:size]">
      <h2>{tegu.title}</h2>
      <a href={tegu.link} target="_blank" rel="noopener noreferrer" aria-label={t("visit")} className="bk-door bk-tegu" data-door>
        <span data-piece="all" className="bk-enter" />
        <span data-piece="all">
          tegu
          <i data-ball />
        </span>
      </a>
      <BrandFoot brand={tegu} what={t("what")} how={t("how")} />
    </section>
  )
}
