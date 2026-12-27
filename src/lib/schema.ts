import { SITE_URL, absoluteUrl } from "@/lib/seo"
import type { BlogPostWithHtml } from "@/lib/blog"
import { press } from "@/data/press"
import { products, type Product } from "@/data/products"
import { books, type Book } from "@/data/books"

export type PersonMeta = { jobTitle: string; identity: string }

export const PERSON_ID = `${SITE_URL}/#person`
// El `@id` que cada organizacion publica de si misma en su propio sitio. Con uno
// inventado aca, los tres grafos hablaban de entidades distintas con el mismo nombre.
export const ORG_ID = "https://tegu.ar/#organization"
export const DOCTA_VALLEY_ID = "https://www.doctavalley.com.ar/#org"
export const WEBSITE_ID = `${SITE_URL}/#website`

const SAME_AS = [
  "https://x.com/mativallej_",
  "https://github.com/mativallej",
  "https://www.linkedin.com/in/mativallej/",
  "https://instagram.com/mativallej_",
  "https://tegu.ar",
  "https://www.doctavalley.com.ar",
]

/**
 * `jobTitle` y `description` son la entidad: es lo que Google muestra debajo del
 * nombre y lo que un modelo cita al describirlo. Salen de `messages/<locale>.json`
 * namespace `Meta`, que es la unica fuente — el mismo hecho en un solo lugar.
 * Ver docs/seo/DECISIONES.md D-05.
 */
export function personSchema(meta: PersonMeta) {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: "Matias Vallejos",
    /**
     * Las variantes con las que se lo busca — D-06, cerrada el 2026-12-16.
     *
     * No son decorativas: `matias vallejo`, sin la s final, junta **70 impresiones
     * propias en posicion 7,31**, cuatro posiciones peor que la forma canonica, y
     * sin esto Google no tiene como saber que son la misma persona.
     *
     * **Solo van las que Matias confirmo.** Un `alternateName` inventado es una
     * afirmacion falsa sobre una persona real, en el formato que Google lee como
     * verdad declarada.
     */
    alternateName: ["Matías Vallejos", "Matias Vallejo"],
    url: SITE_URL,
    image: absoluteUrl("/images/me.webp"),
    jobTitle: meta.jobTitle,
    description: meta.identity,
    worksFor: { "@id": ORG_ID },
    affiliation: { "@id": DOCTA_VALLEY_ID },
    homeLocation: {
      "@type": "Place",
      name: "Córdoba, Argentina",
    },
    nationality: { "@type": "Country", name: "Argentina" },
    knowsAbout: [
      "Entrepreneurship",
      "Next.js",
      "TypeScript",
      "Marketplaces",
      "AI",
      "Indie Hacking",
      "LatAm SaaS",
    ],
    sameAs: SAME_AS,
  }
}

export function organizationSchema() {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: "Tegu",
    url: "https://tegu.ar",
    founder: { "@id": PERSON_ID },
    sameAs: [
      "https://tegu.ar",
      "https://x.com/tegu_app",
      "https://instagram.com/tegu_app",
      "https://linkedin.com/company/teguapp",
    ],
  }
}

/** El nodo minimo: la descripcion completa la publica doctavalley.com.ar en su home. */
export function doctaValleyOrganization() {
  return {
    "@type": "Organization",
    "@id": DOCTA_VALLEY_ID,
    name: "Docta Valley",
    url: "https://www.doctavalley.com.ar",
    founder: { "@id": PERSON_ID },
    sameAs: ["https://x.com/doctavalley", "https://www.linkedin.com/company/doctavalley"],
  }
}

export function doctaValleySchema(description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Docta Valley",
    description,
    author: { "@id": PERSON_ID },
    about: { "@id": DOCTA_VALLEY_ID },
  }
}

export function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: "Matias Vallejos",
    inLanguage: ["en-US", "es-AR"],
    publisher: { "@id": PERSON_ID },
  }
}

/**
 * Root graph rendered in the locale layout — single JSON-LD payload with
 * stable `@id`s so other pages can reference Person/Organization/WebSite by id.
 */
export function rootGraph(meta: PersonMeta) {
  return {
    "@context": "https://schema.org",
    "@graph": [personSchema(meta), organizationSchema(), doctaValleyOrganization(), websiteSchema()],
  }
}

export const PROFILE_PAGE_ID = `${SITE_URL}/#profilepage`

/**
 * `ProfilePage` con `mainEntity` apuntando a la `Person`.
 *
 * Es la diferencia entre *"esta pagina menciona a alguien"* y *"esta pagina **es**
 * la pagina de esta persona"*, que es la senal de la que sale un Knowledge Panel.
 *
 * **Va solo en la home**, no en el layout: D-04, cerrada por Matias el 2026-12-16.
 * Si viajara a todas las rutas, las diez URLs que hoy se pelean el SERP del nombre
 * dirian las diez lo mismo, que es justo el problema que esto viene a resolver.
 */
export function profilePageSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": PROFILE_PAGE_ID,
    url: SITE_URL,
    mainEntity: { "@id": PERSON_ID },
    isPartOf: { "@id": WEBSITE_ID },
  }
}

export function blogPostingSchema(
  post: BlogPostWithHtml,
  locale: string,
): Record<string, unknown> {
  const url = absoluteUrl(`/${post.slug}`)
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#post`,
    mainEntityOfPage: url,
    url,
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    // `dateModified` solo si el post declara `updated` en su frontmatter.
    //
    // Antes era `post.date`, o sea: el schema afirmaba que ningun post se toco nunca
    // desde que salio. Eso es falso en cuanto editas uno, y es la clase A5.
    //
    // No se deriva del mtime ni del ultimo commit a proposito: en un deploy limpio
    // los dos dan la fecha del checkout, que seria otra fecha inventada. Si el dato
    // no existe, el campo no va — misma regla que el resto del sitio.
    ...(post.updated ? { dateModified: post.updated } : {}),
    inLanguage: locale === "es" ? "es-AR" : "en-US",
    keywords: post.tags.join(", "),
    author: { "@id": PERSON_ID },
    publisher: { "@id": PERSON_ID },
    image: absoluteUrl(`/og-1536x1024.jpg`),
  }
}

export function breadcrumbSchema(
  items: { name: string; url: string }[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  }
}

export function creativeWorkSchema(product: Product): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": absoluteUrl(`/projects/${product.slug}`),
    name: product.title,
    headline: product.title,
    description: product.description,
    url: absoluteUrl(`/projects/${product.slug}`),
    sameAs: product.link,
    dateCreated: product.date,
    creator: { "@id": PERSON_ID },
    keywords: product.tags.join(", "),
    image: product.logo ? absoluteUrl(product.logo) : undefined,
  }
}

export function projectsItemListSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Products built by Matias Vallejos",
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "CreativeWork",
        "@id": absoluteUrl(`/projects/${p.slug}`),
        name: p.title,
        description: p.description,
        url: absoluteUrl(`/projects/${p.slug}`),
        sameAs: p.link,
        dateCreated: p.date,
        creator: { "@id": PERSON_ID },
      },
    })),
  }
}

export function booksItemListSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Books read by Matias Vallejos with honest verdicts",
    itemListElement: books.map((b: Book, i: number) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Book",
        name: b.title,
        author: { "@type": "Person", name: b.author },
        about: b.category,
        reviewedBy: { "@id": PERSON_ID },
      },
    })),
  }
}

/**
 * ItemList of Matias's press hits — surfaces the off-page entity moat
 * (Cadena 3, Perfil, iProUP, etc.) as machine-readable NewsArticle refs.
 */
export function pressItemListSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Press coverage of Matias Vallejos",
    itemListElement: press.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "NewsArticle",
        headline: item.title,
        url: item.url,
        datePublished: item.date,
        inLanguage: item.language === "es" ? "es-AR" : "en-US",
        publisher: {
          "@type": "Organization",
          name: item.outlet,
        },
        about: { "@id": PERSON_ID },
      },
    })),
  }
}
