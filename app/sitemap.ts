import type { MetadataRoute } from "next"
import { getAllPosts } from "@/lib/blog"
import { getAllNotes, getIndexableConceptParams } from "@/lib/notes"
import { getAllReflexiones } from "@/lib/reflexiones"
import { products } from "@/data/products"
import { SITE_URL } from "@/lib/seo"

const STATIC_ROUTES: { path: string; changeFrequency: "weekly" | "monthly"; priority: number }[] = [
  { path: "/", changeFrequency: "weekly", priority: 1.0 },
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
  { path: "/projects", changeFrequency: "weekly", priority: 0.9 },
  { path: "/reading", changeFrequency: "monthly", priority: 0.6 },
  { path: "/notes", changeFrequency: "weekly", priority: 0.6 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.9 },
  { path: "/press", changeFrequency: "monthly", priority: 0.8 },
  { path: "/plan", changeFrequency: "monthly", priority: 0.8 },
  // /building-in-public queda despublicada por ahora (2026-12-16): la pagina y sus
  // graficos siguen en el repo, sin enlazar y fuera del sitemap. No lleva 301 porque
  // nunca llego a produccion — no hay URL indexada que proteger. Volver es sumar
  // esta linea de nuevo.
  { path: "/reflexiones", changeFrequency: "weekly", priority: 0.7 },
]

/**
 * Los case studies viven como rutas propias, no como data, asi que se listan a mano.
 * Tenian 172 impresiones entre los tres y el sitemap no los ofrecia.
 */
const CASE_STUDIES = ["tegu", "docta-valley", "ai-expense-tracker"]

/**
 * Las superficies en espanol no llevan par de idiomas — D-03, cerrada el 2026-12-16.
 * El corte es por tipo de pagina: el blog, las reflexiones, las notas y los conceptos
 * estan escritos en espanol y se servian identicos en las dos rutas, asi que para
 * Google eran un duplicado y no un par. Van con una sola `loc`, la sin prefijo, que
 * es la que tiene las impresiones.
 */
function singleLanguageEntry(
  path: string,
  lastModified: Date,
  priority: number,
  changeFrequency: "weekly" | "monthly",
): MetadataRoute.Sitemap[number] {
  return { url: `${SITE_URL}${path}`, lastModified, changeFrequency, priority }
}

function localized(path: string): { en: string; es: string } {
  if (path === "/") {
    return { en: `${SITE_URL}/`, es: `${SITE_URL}/es` }
  }
  return { en: `${SITE_URL}${path}`, es: `${SITE_URL}/es${path}` }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  const entries: MetadataRoute.Sitemap = []

  for (const route of STATIC_ROUTES) {
    const urls = localized(route.path)
    entries.push({
      url: urls.en,
      lastModified: now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      alternates: {
        languages: {
          "en-US": urls.en,
          "es-AR": urls.es,
          "x-default": urls.en,
        },
      },
    })
  }

  for (const post of getAllPosts()) {
    entries.push(
      singleLanguageEntry(`/${post.slug}`, new Date(post.date), 0.7, "monthly"),
    )
  }

  for (const reflexion of getAllReflexiones()) {
    entries.push(
      singleLanguageEntry(
        `/reflexiones/${reflexion.slug}`,
        new Date(reflexion.date),
        0.6,
        "monthly",
      ),
    )
  }

  // El Wrapped esta escrito en espanol: una sola `loc`, como el blog (D-03).
  entries.push(singleLanguageEntry("/wrapped-2026", new Date("2026-12-26"), 0.6, "monthly"))

  for (const note of getAllNotes()) {
    entries.push(singleLanguageEntry(`/notes/${note.slug}`, now, 0.6, "monthly"))
  }

  // Solo los que pasan el umbral de D-08: 60 de 166. Los otros 106 se publican con
  // `noindex` y no se ofrecen aca.
  for (const { slug, concept } of getIndexableConceptParams()) {
    entries.push(
      singleLanguageEntry(`/notes/${slug}/${concept}`, now, 0.4, "monthly"),
    )
  }

  for (const slug of CASE_STUDIES) {
    const urls = localized(`/case-study/${slug}`)
    entries.push({
      url: urls.en,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
      alternates: {
        languages: { "en-US": urls.en, "es-AR": urls.es, "x-default": urls.en },
      },
    })
  }

  for (const product of products) {
    const urls = localized(`/projects/${product.slug}`)
    entries.push({
      url: urls.en,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
      alternates: {
        languages: {
          "en-US": urls.en,
          "es-AR": urls.es,
          "x-default": urls.en,
        },
      },
    })
  }

  return entries
}
