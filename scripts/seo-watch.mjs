#!/usr/bin/env node
// seo-watch — el trip-wire semanal.
//
// Mide lo que es publico y gratis: el sitemap servido, los canarios, robots.txt,
// la metadata de cada URL y el grafo de entidad de la home. Corre sin credenciales
// a proposito, asi anda en cualquier checkout y no puede filtrar nada.
//
// Lo que NO hace: leer Search Console (necesita service account, ver
// docs/seo/DECISIONES.md D-01) y interpretar. Interpretar es la skill mv-seo-audit.
//
//   node scripts/seo-watch.mjs            # imprime el resumen
//   node scripts/seo-watch.mjs --json     # el objeto crudo
//   node scripts/seo-watch.mjs --append   # ademas escribe las filas en measure/
//   node scripts/seo-watch.mjs --base http://localhost:3000
//
// Sale con codigo 1 si se dispara cualquier invariante. Las clases que vigila estan
// en docs/seo/ANTIPATRONES.md y la columna "Guardia: trip-wire" apunta aca.

import { readdir, readFile, writeFile } from "node:fs/promises"
import { argv, exit } from "node:process"

const args = argv.slice(2)
const flag = (name) => args.includes(`--${name}`)
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback
}

const BASE = (opt("base", "https://www.matiasvallejos.com")).replace(/\/$/, "")
const WATCH_FILE = "docs/seo/measure/weekly-seo-watch.md"

// Los cortes. No son opinion del script: salen de ANTIPATRONES.md B2 y B3, y el de
// title incluye el sufijo " · Matias Vallejos" que el template del layout agrega.
const MAX_TITLE = 60
const MAX_DESCRIPTION = 155

// El tope de un segmento de URL, que tampoco es opinion: Vercel escribe un archivo
// por ruta prerenderizada y le pega sufijos de hasta 24 caracteres, contra un limite
// de 255 bytes por nombre de archivo. Un slug largo no rompe su pagina — rompe el
// build entero, y un build que falla no deja nada en produccion que medir.
// ANTIPATRONES.md C12. El generador recorta en el mismo numero (sync-notes.mjs).
const MAX_SLUG = 120
const CONTENT_DIRS = ["content/blog", "content/notes", "content/reflexiones", "content/concepts"]

// Canarios: una URL fija por tipo de pagina. Fijas a proposito — un canario elegido
// de nuevo cada semana no puede detectar que el de la semana pasada desaparecio.
// El 2026-12-29 se mudaron tres: /projects -> /crafts (el 30, /products), y /press y /reflexiones
// pasaron a ser secciones de /blog. Los canarios siguen a la URL viva, no a la
// que redirige — de la redireccion se encarga el 301 de next.config.mjs.
const CANARIES = [
  "/",
  "/es",
  "/about",
  "/blog",
  "/products",
  "/open-source",
  "/reading",
  "/plan",
  "/notes",
]

// El status es lo unico que no es una sugerencia. Un 200 con cuerpo de "no encontrado"
// no cuenta: eso es una granja de soft-404.
const NOT_FOUND_CANARIES = [
  "/no-existe-fake-12345",
  "/es/no-existe-fake-12345",
  "/notes/no-existe-fake-12345",
  "/products/no-existe-fake-12345",
]

const failures = []
const fail = (clase, mensaje) => failures.push({ clase, mensaje })

async function get(url) {
  const res = await fetch(url, { redirect: "manual" })
  const body = res.status >= 200 && res.status < 300 ? await res.text() : ""
  return { status: res.status, location: res.headers.get("location"), body }
}

// El HTML de Next viene en una sola linea y el payload RSC del final reserializa el
// head entero. Sin sacar los <script>, todo numero se duplica. ANTIPATRONES.md D3/D4.
const stripScripts = (html) => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, " ")

const pick = (html, re) => {
  const m = html.match(re)
  return m ? m[1] : null
}

// React emite hrefLang, no hreflang. Un grep sensible a mayusculas devuelve cero
// sobre un sitio que los tiene los tres. ANTIPATRONES.md D5.
const countHreflang = (head) => (head.match(/rel="alternate"\s+hrefLang=/gi) || []).length

function decodeEntities(s) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
}

async function sitemapUrls() {
  const { status, body } = await get(`${BASE}/sitemap.xml`)
  if (status !== 200) {
    fail("C-sitemap", `sitemap.xml devolvio ${status}`)
    return []
  }
  // El sitemap emite URLs absolutas de produccion. Si se corre con --base contra un
  // build local, hay que reescribirlas o se termina midiendo produccion y reportando
  // como rotas las rutas que todavia no se desplegaron.
  return [...body.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1])
    .map((u) => u.replace(/^https?:\/\/[^/]+/, BASE))
}

function prefixOf(url) {
  const path = url.replace(BASE, "") || "/"
  if (path === "/") return "/"
  const seg = path.split("/").filter(Boolean)
  if (seg[0] === "es") return "/es"
  return ["about", "blog", "projects", "press", "plan", "books", "reading", "notes", "reflexiones"].includes(seg[0])
    ? `/${seg[0]}`
    : "/posts"
}

async function inspect(url) {
  const { status, body, location } = await get(url)
  if (status !== 200) return { url, status, location }
  const head = stripScripts(body)
  const title = decodeEntities(pick(head, /<title>([\s\S]*?)<\/title>/) ?? "")
  const description = decodeEntities(
    pick(head, /<meta name="description" content="([\s\S]*?)"\/>/) ?? "",
  )
  return {
    url,
    status,
    title,
    titleLength: title.length,
    description,
    descriptionLength: description.length,
    canonical: pick(head, /rel="canonical" href="([^"]+)"/),
    hreflang: countHreflang(head),
    h1: (head.match(/<h1[\s>]/g) || []).length,
  }
}

async function robots() {
  const { status, body } = await get(`${BASE}/robots.txt`)
  if (status !== 200) {
    fail("C5", `robots.txt devolvio ${status}`)
    return { groups: 0, misaligned: [], sitemap: false }
  }
  // Un robot que encuentra su propio nombre ignora el grupo * por completo. Un grupo
  // nombrado sin los Disallow de * es un permiso que nadie otorgo. ANTIPATRONES.md C5.
  const blocks = body.split(/\n(?=User-agent:)/i).filter((b) => /User-agent:/i.test(b))
  const groups = blocks.map((b) => ({
    agent: (b.match(/User-agent:\s*(\S+)/i) || [])[1],
    disallow: [...b.matchAll(/Disallow:\s*(\S*)/gi)].map((m) => m[1]).filter(Boolean),
  }))
  const star = groups.find((g) => g.agent === "*")
  const misaligned = star
    ? groups
        .filter((g) => g.agent !== "*")
        .filter((g) => star.disallow.some((d) => !g.disallow.includes(d)))
        .map((g) => g.agent)
    : []
  if (misaligned.length) {
    fail("C5", `${misaligned.length} grupos no repiten el Disallow de *: ${misaligned.join(", ")}`)
  }
  const sitemap = /^Sitemap:\s*\S+/im.test(body)
  if (!sitemap) fail("C5", "robots.txt no referencia el sitemap")
  return { groups: groups.length, misaligned, sitemap }
}

async function entity() {
  const { status, body } = await get(`${BASE}/`)
  if (status !== 200) {
    fail("A-entity", `la home devolvio ${status}`)
    return null
  }
  // Aca SI se mira dentro de los <script>: el JSON-LD vive ahi. Se toma solo el
  // bloque ld+json, no el payload RSC, que repite todo.
  const blocks = [...body.matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
  )].map((m) => m[1])
  const graph = blocks.join(" ")

  // Control positivo: si el grafo vino vacio, el roto es el comando, no el sitio.
  // ANTIPATRONES.md D1 — nunca se reporta un vacio sin validarlo.
  if (!graph.includes('"Person"')) {
    fail("A-entity", "no se encontro ningun nodo Person — revisa el parser antes que el sitio")
    return null
  }

  const has = (needle) => graph.includes(needle)
  const sameAs = (graph.match(/"sameAs":\s*\[([\s\S]*?)\]/) || [])[1]
  const result = {
    person: true,
    profilePage: has('"ProfilePage"'),
    mainEntity: has('"mainEntity"'),
    alternateName: has('"alternateName"'),
    website: has('"WebSite"'),
    organization: has('"Organization"'),
    sameAsCount: sameAs ? (sameAs.match(/"https?:/g) || []).length : 0,
  }
  if (!result.website) fail("A-entity", "la home no declara WebSite")
  return result
}

/**
 * La unica invariante que no se mide contra la red, a proposito: cuando se rompe,
 * no hay deploy. Se mide sobre el repo, que es donde todavia se puede arreglar.
 */
async function slugs() {
  const files = []
  for (const dir of CONTENT_DIRS) {
    const entries = await readdir(dir, { recursive: true }).catch(() => [])
    for (const entry of entries) {
      if (entry.endsWith(".md")) files.push(`${dir}/${entry}`)
    }
  }
  const long = files.filter((f) => f.split("/").pop().replace(/\.md$/, "").length > MAX_SLUG)
  for (const f of long) {
    const slug = f.split("/").pop().replace(/\.md$/, "")
    fail("C12", `${f} — slug de ${slug.length} caracteres, el tope es ${MAX_SLUG}`)
  }
  return { checked: files.length, long: long.length, worst: Math.max(0, ...files.map((f) => f.split("/").pop().replace(/\.md$/, "").length)) }
}

async function run() {
  const urls = await sitemapUrls()
  // De a 8: en serie eran mas de cien requests encadenados.
  const pages = []
  for (let i = 0; i < urls.length; i += 8) {
    pages.push(...(await Promise.all(urls.slice(i, i + 8).map(inspect))))
  }

  // Ninguna URL del sitemap puede devolver 3xx: el sitemap ofrece destinos, no saltos.
  const redirecting = pages.filter((p) => p.status >= 300 && p.status < 400)
  for (const p of redirecting) fail("C3", `el sitemap ofrece ${p.url} y devuelve ${p.status}`)
  const broken = pages.filter((p) => p.status >= 400)
  for (const p of broken) fail("C-sitemap", `${p.url} devuelve ${p.status}`)

  const ok = pages.filter((p) => p.status === 200)
  const longTitles = ok.filter((p) => p.titleLength > MAX_TITLE)
  const longDescriptions = ok.filter((p) => p.descriptionLength > MAX_DESCRIPTION)
  const noDescription = ok.filter((p) => p.descriptionLength === 0)
  const badH1 = ok.filter((p) => p.h1 !== 1)
  const noHreflang = ok.filter((p) => p.hreflang < 3)
  for (const p of badH1) fail("C9", `${p.url} tiene ${p.h1} h1`)
  for (const p of noDescription) fail("B2", `${p.url} no sirve description`)

  // Titulos repetidos entre URLs indexables. ANTIPATRONES.md B4.
  const byTitle = new Map()
  for (const p of ok) byTitle.set(p.title, [...(byTitle.get(p.title) || []), p.url])
  const duplicateTitles = [...byTitle.entries()].filter(([, v]) => v.length > 1)
  for (const [t, v] of duplicateTitles) fail("B4", `titulo repetido en ${v.length}: "${t}"`)

  // Una description repetida casi siempre es una ruta que hereda la del layout: asi
  // sirvieron seis reflexiones en espanol la bio en ingles de la home. ANTIPATRONES.md B1.
  const byDescription = new Map()
  for (const p of ok) if (p.description) byDescription.set(p.description, [...(byDescription.get(p.description) || []), p.url])
  for (const [d, v] of byDescription) {
    if (v.length > 1) fail("B1", `description repetida en ${v.length} (${v.join(", ")}): "${d.slice(0, 60)}"`)
  }

  const canaries = []
  for (const path of CANARIES) {
    const { status } = await get(`${BASE}${path}`)
    canaries.push({ path, status })
    if (status !== 200) fail("C-canary", `${path} devolvio ${status}`)
  }

  const notFound = []
  for (const path of NOT_FOUND_CANARIES) {
    const { status } = await get(`${BASE}${path}`)
    notFound.push({ path, status })
    if (status !== 404) fail("C8", `${path} devolvio ${status} en vez de 404`)
  }

  const prefixes = {}
  for (const u of urls) prefixes[prefixOf(u)] = (prefixes[prefixOf(u)] || 0) + 1

  return {
    date: new Date().toISOString().slice(0, 10),
    base: BASE,
    sitemap: { total: urls.length, prefixes, redirecting: redirecting.length },
    metadata: {
      checked: ok.length,
      longTitles: longTitles.length,
      longDescriptions: longDescriptions.length,
      noDescription: noDescription.length,
      duplicateTitles: duplicateTitles.length,
      noHreflang: noHreflang.length,
      worstTitle: Math.max(0, ...ok.map((p) => p.titleLength)),
      worstDescription: Math.max(0, ...ok.map((p) => p.descriptionLength)),
    },
    canaries,
    notFound,
    slugs: await slugs(),
    robots: await robots(),
    entity: await entity(),
    failures,
    detail: { longTitles, longDescriptions, duplicateTitles },
  }
}

// --- escritura en measure/ -------------------------------------------------------
// appendRow busca la tabla por el texto exacto de su seccion. Renombrar un encabezado
// rompe la escritura sin fallar la corrida: por eso el aviso esta en el archivo.
async function appendRow(md, section, row) {
  const head = `## ${section}`
  const at = md.indexOf(head)
  if (at < 0) throw new Error(`no existe la seccion "${head}" en ${WATCH_FILE}`)
  const after = md.slice(at)
  const lines = after.split("\n")
  let last = 0
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith("|")) last = i
    else if (last && !lines[i].startsWith("|")) break
  }
  lines.splice(last + 1, 0, row)
  return md.slice(0, at) + lines.join("\n")
}

const yes = (b) => (b ? "si" : "**no**")

async function main() {
  const r = await run()

  if (flag("json")) {
    console.log(JSON.stringify(r, null, 2))
  } else {
    console.log(`seo-watch ${r.date} — ${r.base}\n`)
    console.log(`Sitemap       ${r.sitemap.total} URLs · ${r.sitemap.redirecting} redirigen`)
    console.log(`Metadata      ${r.metadata.checked} revisadas · ${r.metadata.longTitles} titles >${MAX_TITLE} · ${r.metadata.longDescriptions} descriptions >${MAX_DESCRIPTION} · ${r.metadata.duplicateTitles} titles repetidos`)
    console.log(`Canarios      ${r.canaries.filter((c) => c.status === 200).length}/${r.canaries.length} en 200`)
    console.log(`404           ${r.notFound.filter((c) => c.status === 404).length}/${r.notFound.length} correctos`)
    console.log(`Slugs         ${r.slugs.checked} archivos · el mas largo ${r.slugs.worst} de ${MAX_SLUG}`)
    console.log(`robots.txt    ${r.robots.groups} grupos · ${r.robots.misaligned.length} desalineados`)
    if (r.entity) {
      console.log(`Entidad       ProfilePage ${yes(r.entity.profilePage)} · alternateName ${yes(r.entity.alternateName)} · sameAs ${r.entity.sameAsCount}`)
    }
    console.log(`\nSearch Console — no medido: necesita credenciales (docs/seo/DECISIONES.md D-01).`)
    if (r.failures.length) {
      console.log(`\n${r.failures.length} invariantes rotas:`)
      for (const f of r.failures) console.log(`  [${f.clase}] ${f.mensaje}`)
    } else {
      console.log(`\nSin invariantes rotas.`)
    }
  }

  if (flag("append")) {
    let md = await readFile(WATCH_FILE, "utf8")
    const p = r.sitemap.prefixes
    md = await appendRow(
      md,
      "Superficies",
      `| ${r.date} | ${r.sitemap.total} | ${p["/es"] || 0} | ${p["/posts"] || 0} | ${p["/projects"] || 0} | ${r.sitemap.redirecting} | ${r.canaries.filter((c) => c.status === 200).length}/${r.canaries.length} | ${r.notFound.filter((c) => c.status === 404).length}/${r.notFound.length} | ${r.robots.misaligned.length} |`,
    )
    md = await appendRow(
      md,
      "Metadata",
      `| ${r.date} | ${r.metadata.checked} | ${r.metadata.longTitles} | ${r.metadata.longDescriptions} | ${r.metadata.noDescription} | ${r.metadata.duplicateTitles} | ${r.metadata.worstTitle} | ${r.metadata.worstDescription} |`,
    )
    if (r.entity) {
      md = await appendRow(
        md,
        "Entidad",
        `| ${r.date} | ${yes(r.entity.person)} | ${yes(r.entity.profilePage)} | ${yes(r.entity.mainEntity)} | ${yes(r.entity.alternateName)} | ${r.entity.sameAsCount} | ${yes(r.entity.website)} |`,
      )
    }
    await writeFile(WATCH_FILE, md)
    console.log(`\nEscrito en ${WATCH_FILE}`)
  }

  exit(r.failures.length ? 1 : 0)
}

main().catch((e) => {
  console.error(e)
  exit(2)
})
