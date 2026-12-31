import { routing, type Locale } from "@/i18n/routing"

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.matiasvallejos.com"

export const LOCALE_HTML_LANG: Record<Locale, string> = {
  en: "en-US",
  es: "es-AR",
}

export const LOCALE_OG_LOCALE: Record<Locale, string> = {
  en: "en_US",
  es: "es_AR",
}

function stripLocalePrefix(pathname: string): string {
  for (const locale of routing.locales) {
    if (locale === routing.defaultLocale) continue
    if (pathname === `/${locale}`) return "/"
    if (pathname.startsWith(`/${locale}/`)) return pathname.slice(`/${locale}`.length)
  }
  return pathname
}

function joinPath(base: string, path: string): string {
  if (path === "/") return base
  return `${base}${path.startsWith("/") ? path : `/${path}`}`
}

/**
 * Canonica + hreflang de una ruta.
 *
 * Pasale el pathname sin prefijo de locale ("/", "/about", "/blog/foo").
 *
 * Por defecto devuelve la canonica del locale actual mas el par en-US / es-AR /
 * x-default. Con `{ singleLanguage: true }` devuelve **una sola canonica, la sin
 * prefijo, para los dos locales, y ningun hreflang**.
 *
 * El corte entre los dos modos es por **tipo de pagina, no por idioma**, y lo
 * cerro Matias el 2026-12-16 — docs/seo/DECISIONES.md#d-03:
 *
 * - **Bilingue de verdad**: home, about, projects, press, plan, los indices y los
 *   case studies. El chrome y el copy estan traducidos, asi que el par existe.
 * - **`singleLanguage`**: blog, reflexiones, notas y conceptos. El texto esta
 *   escrito en espanol y se servia identico en las dos rutas, asi que para Google
 *   no eran un par de idiomas sino el mismo texto duplicado: desindexo 3 y le
 *   cambio la canonica a 2 (coverage-*-2026-12-14).
 *
 * La canonica es la **sin prefijo** y no la `/es/` a proposito: es la que tiene
 * las impresiones y el historial —28 contra 1 en `/la-marca-es-producto`— y es la
 * que Google ya venia eligiendo por su cuenta. Canonicalizar al reves tiraba eso.
 */
export function buildAlternates(
  pathname: string,
  currentLocale: Locale,
  options: { singleLanguage?: boolean } = {},
): {
  canonical: string
  languages?: Record<string, string>
} {
  const cleanPath = stripLocalePrefix(pathname)

  if (options.singleLanguage) {
    return { canonical: joinPath(SITE_URL, cleanPath) }
  }

  const enPath = cleanPath
  const esPath = cleanPath === "/" ? "/es" : `/es${cleanPath}`

  const canonicalPath = currentLocale === "es" ? esPath : enPath

  return {
    canonical: joinPath(SITE_URL, canonicalPath),
    languages: {
      "en-US": joinPath(SITE_URL, enPath),
      "es-AR": joinPath(SITE_URL, esPath),
      "x-default": joinPath(SITE_URL, enPath),
    },
  }
}

/**
 * Recorta una description al corte de ~155 caracteres, en el ultimo limite de
 * palabra, para la etiqueta `<meta>` **y solo para ella**.
 *
 * El texto completo se sigue mostrando en la pagina: el frontmatter de un post es
 * de Matias y no se edita. Lo unico que se arregla aca es que Google deje de
 * cortarlo donde quiera y elegir el solo que fragmento mostrar — 18 de 25 URLs
 * pasaban el corte, la peor con 311 caracteres. docs/seo/ANTIPATRONES.md#b2
 *
 * Es un parche mecanico y reversible: la forma buena es reescribirlas mas cortas,
 * y eso lo hace Matias cuando quiera.
 */
export function metaDescription(text: string, max = 155): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  const at = cut.lastIndexOf(" ")
  return `${(at > max * 0.6 ? cut.slice(0, at) : cut).trimEnd()}…`
}

export function absoluteUrl(path: string): string {
  return joinPath(SITE_URL, path)
}

/**
 * La imagen que sale al compartir un link: la tapa del libro, en el idioma de la pagina.
 *
 * Una pagina que declara su propio `openGraph` pisa entero el del layout, imagen incluida,
 * asi que tiene que volver a pasarla: `/blog` y `/open-source` se compartian sin imagen.
 */
export function shareImage(locale: Locale, alt = "Matias Vallejos") {
  return { url: absoluteUrl(`/og-${locale}.jpg`), width: 1200, height: 630, alt }
}

const BREADCRUMB_LABELS: Record<Locale, Record<string, string>> = {
  en: {
    home: "Home",
    about: "About",
    products: "Products",
    "open-source": "Open source",
    reading: "What I read",
    notes: "Notes",
    blog: "Blog",
    press: "Press",
    plan: "Plan",
    reflexiones: "Reflexiones",
  },
  es: {
    home: "Inicio",
    about: "Sobre mí",
    products: "Productos",
    "open-source": "Open source",
    reading: "Lo que leo",
    notes: "Notas",
    blog: "Blog",
    press: "Prensa",
    plan: "Plan",
    reflexiones: "Reflexiones",
  },
}

/**
 * Locale-aware breadcrumb labels + absolute URLs.
 * Pass the path *without* locale prefix (e.g. "/about", "/products/tegu").
 * Locale prefix and `Home` root are added automatically.
 */
export function buildBreadcrumbs(
  locale: Locale,
  segments: { key: "about" | "products" | "open-source" | "reading" | "notes" | "blog" | "press" | "plan" | "reflexiones"; path: string; nameOverride?: string }[],
): { name: string; url: string }[] {
  const labels = BREADCRUMB_LABELS[locale]
  const localePrefix = locale === "es" ? "/es" : ""
  const trail: { name: string; url: string }[] = [
    { name: labels.home, url: absoluteUrl(localePrefix || "/") },
  ]
  for (const seg of segments) {
    trail.push({
      name: seg.nameOverride ?? labels[seg.key],
      url: absoluteUrl(`${localePrefix}${seg.path}`),
    })
  }
  return trail
}
