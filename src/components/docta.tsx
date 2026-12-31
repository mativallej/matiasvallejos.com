import { useTranslations } from "next-intl"
import { BrandFoot } from "@/components/brand-foot"
import { DoctaBalls } from "@/components/docta-balls"
import { products } from "@/data/products"

/** La tercera hoja: Docta Valley es la gente, así que la hoja es una pila de gente. */
export function Docta() {
  const t = useTranslations("Docta")
  const docta = products.find((p) => p.slug === "docta-valley")!

  return (
    <section data-surface="light" className="relative flex h-full flex-col text-[#12100E] [container-type:size]">
      <h2>{docta.title}</h2>
      <DoctaBalls href={docta.link} label={t("visit")} photos={docta.images!} />
      <BrandFoot brand={docta} what={t("what")} how={t("how")} />
    </section>
  )
}
