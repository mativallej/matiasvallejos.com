import type { CSSProperties } from "react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

/** Lo que hay en `/blog`. La del medio es la pelota del libro (`data-ball`); las otras dos
 *  salen de ella cuando la hoja llega y vuelven cuando se va (`book.tsx`). Los colores son
 *  los acentos del sistema de diseño: cielo, mate y pampa. */
const DOORS = [
  { id: "articulos", label: "navArticles", tint: "#7ca5c4" },
  { id: "reflexiones", label: "navReflexiones", tint: "#a3b86c" },
  { id: "prensa", label: "navPress", tint: "#d4a76a" },
] as const

/**
 * La puerta de `/blog`: por qué escribe, firmado, y una pelota por cada cosa que hay ahí.
 * Toda la hoja es el link; cada pelota va directo a su lista.
 *
 * La frase entra de izquierda a derecha con el scroll y la firma se escribe al final. No es
 * una firma escaneada: es "Matias Vallejos" compuesto en Caveat.
 *
 * Había dos hojas, una con los artículos y otra con las reflexiones. Los títulos están en
 * `/blog`.
 */
export function Writing() {
  const t = useTranslations("Writing")
  const tPhrase = useTranslations("Reflexiones")
  const tBlog = useTranslations("BlogPage")
  // El corte de renglón va en el mensaje: cada idioma se parte donde respira.
  const lines = tPhrase("tree").split("\n")
  const letters = Math.max(...lines.map((l) => l.length))

  return (
    <section data-surface="light" className="relative h-full text-[#12100E] [container-type:size]">
      <h2>{t("title")}</h2>
      <div className="bk-phrase" style={{ "--letters": letters } as CSSProperties}>
        <Link href="/blog" data-door>
          <p data-piece="all">
            {lines.map((line, i) => (
              <span key={line}>
                {/* Adelante va la última palabra, así ninguna le pasa por encima a otra. */}
                {line.split(" ").map((word, j, all) => (
                  <span key={word} className="bk-enter" style={{ "--lag": 0.12 + 0.24 * ((j + 1) / all.length) - i * 0.1 } as CSSProperties}>
                    {word}{" "}
                  </span>
                ))}
              </span>
            ))}
          </p>
        </Link>
        <p data-piece="all">
          <span className="bk-enter">{tPhrase("signature")}</span>
        </p>
        <ul>
          {DOORS.map(({ id, label, tint }) => (
            <li key={id} data-piece="all">
              <Link href={`/blog#${id}`} data-door data-tint={tint} {...(id === "reflexiones" ? { "data-ball": "" } : { "data-twin": "" })}>
                <span className="bk-enter">{tBlog(label)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
