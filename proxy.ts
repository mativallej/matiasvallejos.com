import createMiddleware from "next-intl/middleware"
import { routing } from "./src/i18n/routing"

/**
 * `routing.alternateLinks: false` (en `src/i18n/routing.ts`) apaga el `Link:` con
 * `rel="alternate"` que next-intl emite por defecto desde aca, en **toda** ruta
 * que matchea el matcher.
 *
 * Google lee el header `Link` y el `<link>` del HTML como la misma declaracion, y
 * acá decían cosas distintas:
 *
 * - En las paginas bilingues el header decia `hreflang="en"` / `"es"` y el HTML
 *   `hrefLang="en-US"` / `"es-AR"`. Dos codigos de idioma para el mismo par.
 * - Peor: en blog, reflexiones, notas y conceptos **D-03 saco el hreflang del
 *   HTML a proposito** —es el mismo texto en espanol servido en dos URLs, y
 *   Google ya habia desindexado 3 y cambiado la canonica a 2—. El header lo
 *   seguia declarando igual, asi que la decision quedaba aplicada a medias.
 *
 * El hreflang sale ahora de un solo lugar: `buildAlternates` en `src/lib/seo.ts`,
 * que ya conoce el corte por tipo de pagina. Ver docs/seo/DECISIONES.md#d-03 y
 * docs/seo/ANTIPATRONES.md#c4.
 */
export default createMiddleware(routing)

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
}
