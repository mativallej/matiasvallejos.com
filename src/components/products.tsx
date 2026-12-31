import type { CSSProperties, ReactNode } from "react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import type { SheetId } from "@/components/book/sheets"
import { products } from "@/data/products"

/**
 * Una hoja que es una puerta: una palabra de punta a punta, y toda la hoja es el link.
 * La letra `ball` es la pelota del libro: viene rodando, se mete en la palabra y sigue.
 */
function Door({ id, href, title, word, ball, children }: { id: SheetId; href: string; title: string; word: string; ball: number; children?: ReactNode }) {
  return (
    <section id={id} data-surface="light" className="relative flex h-full flex-col justify-end text-[#12100E]">
      <h2>{title}</h2>
      <Link href={href} className="bk-door" data-door style={{ "--letters": word.length } as CSSProperties}>
        <span data-piece="all">
          {word.slice(0, ball)}
          <i data-ball>{word[ball]}</i>
          {word.slice(ball + 1)}
        </span>
      </Link>
      {children}
    </section>
  )
}

/**
 * La puerta de `/products`. Antes era una grilla con las fotos de los proyectos, que es lo
 * mismo que está adentro. Acá quedan sólo los nombres, al pie, para poder ir directo a uno.
 */
export function Products() {
  const t = useTranslations("Products")
  const word = useTranslations("Navbar")("products")

  return (
    <Door id="products" href="/products" title={t("title")} word={word} ball={word.indexOf("o")}>
      <ul className="pointer-events-none flex justify-between gap-6 px-9 pb-3 font-mono text-[13px] lowercase [&_a]:pointer-events-auto">
        {products.map((p) => (
          <li key={p.slug}>
            <Link
              href={p.caseStudy ?? `/products/${p.slug}`}
              className="relative transition-colors duration-200 hover:text-[#57534E]"
            >
              {p.title}
            </Link>
          </li>
        ))}
      </ul>
    </Door>
  )
}

/** La puerta de `/open-source`: la palabra sola. La pelota va en la última "o", para que se mueva desde la de productos. */
export function Projects() {
  const t = useTranslations("Projects")
  const word = t("word")

  return <Door id="open-source" href="/open-source" title={t("title")} word={word} ball={word.lastIndexOf("o")} />
}
