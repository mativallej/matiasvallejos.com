import { Link } from "@/i18n/navigation"
import type { Product } from "@/data/products"
import { ArrowOut } from "@/components/arrow-out"

const NAME = "pointer-events-auto relative transition-colors duration-200 hover:text-[#57534E]"

/** El pie de la hoja de una marca: qué es, la historia y el sitio. */
export function BrandFoot({ brand, what, how }: { brand: Product; what: string; how: string }) {
  return (
    <div className="bk-foot pointer-events-none flex justify-between gap-6 px-9 pb-3 pt-3 font-mono text-[13px] lowercase">
      <p>{what}</p>
      <Link href={brand.caseStudy!} className={NAME}>
        {how} <span aria-hidden="true">→</span>
      </Link>
      <a href={brand.link} target="_blank" rel="noopener noreferrer" className={NAME}>
        {new URL(brand.link).host.replace("www.", "")} <ArrowOut />
      </a>
    </div>
  )
}
