import { Fragment, type CSSProperties } from "react"
import { useTranslations } from "next-intl"
import { CAFECITO, EMAIL, inspiration, socialLinks, SOURCE } from "@/data/links"

/**
 * La hoja de los vínculos: cada uno es una palabra grande contra un borde, y el mail va
 * en el medio, con la dirección abajo. Cada palabra entra desde el borde que le toca.
 *
 * Es el pie de la home. Las páginas de adentro siguen con `Footer`, que es lo mismo en
 * una columna de texto chico.
 */
export function Links() {
  const t = useTranslations("Footer")
  const tBook = useTranslations("Book")
  const [x, github, linkedin, instagram] = socialLinks.map((l) => ({ ...l, name: t("followOn", { label: l.label }) }))
  // De a tres por renglón: izquierda, medio y derecha. Los huecos son aire.
  const grid = [
    x,
    null,
    linkedin,
    { label: t("source"), href: SOURCE, name: undefined },
    { label: "Email", href: `mailto:${EMAIL}`, name: undefined },
    { label: t("cafecito"), href: CAFECITO, name: undefined },
    instagram,
    null,
    github,
  ]

  return (
    <footer data-surface="light" className="relative h-full text-[#12100E] [container-type:size]">
      <h2>{tBook("links")}</h2>
      <div className="bk-links">
        <ul>
          {grid.map((link, i) => {
            if (!link) return null
            const mail = link.href.startsWith("mailto:")
            const at = { gridArea: `${Math.floor(i / 3) + 1} / ${(i % 3) + 1}`, "--x": `${((i % 3) - 1) * 45}cqw`, "--lag": 0.1 * (i % 3), justifyContent: ["flex-start", "center", "flex-end"][i % 3] }
            return (
              <li key={link.label} style={at as CSSProperties}>
                <a href={link.href} aria-label={link.name} data-door {...(mail ? {} : { target: "_blank", rel: "noopener noreferrer" })}>
                  <span className="bk-enter">
                    {link.label}
                    {mail ? <small>{EMAIL}</small> : null}
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
        <div>
          <p>
            {t("inspired")}{" "}
            {inspiration.map(({ label, href }, i) => (
              <Fragment key={label}>
                {i > 0 ? ", " : null}
                {href ? (
                  <a href={href} target="_blank" rel="noopener noreferrer" data-door>
                    {label}
                  </a>
                ) : (
                  label
                )}
              </Fragment>
            ))}
          </p>
          <p>
            © {t("credit")}, {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </footer>
  )
}
