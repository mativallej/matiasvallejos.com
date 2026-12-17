/**
 * Sincroniza las notas de libros del vault de Obsidian a `content/notes/`.
 *
 *   node scripts/sync-notes.mjs [ruta-al-vault]
 *
 * El vault es privado y vive fuera del repo, así que el sitio nunca lo lee en
 * runtime: este script corre a mano, deja markdown limpio en `content/notes/` y
 * eso es lo que se commitea y se publica. Si el vault no está, el build igual
 * funciona con lo último que se sincronizó.
 *
 * Lo que NO cruza la frontera, a propósito:
 *   - Las FLASHCARDS (son para estudiar, no para leer).
 *   - `notebooklm`, `links`, `next`, `reading_goal`, `daily_goal` — links privados
 *     y planificación personal.
 *   - Las secciones que en el vault están sin escribir (un ".." de placeholder):
 *     se omiten en vez de publicarse vacías.
 *
 * Los `[[wikilinks]]` del índice apuntan a notas atómicas que no se publican, así
 * que se guardan como texto: son el índice de conceptos del libro, no links rotos.
 */

import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { execFileSync } from "node:child_process"

const VAULT =
  process.argv[2] ?? "/Users/matiasvallejos/Desktop/obsidian/brain-mativallej"
const LIBRARY = path.join(VAULT, "Bibliography/Library")
const ROOT = path.resolve(import.meta.dirname, "..")
const OUT = path.join(ROOT, "content/notes")
const EXTRACTS = path.join(VAULT, "Bibliography/Extracts")
const CONCEPTS = path.join(ROOT, "content/concepts")
// Las copias que se bajan desde la web, servidas tal cual desde `public/`.
const DOWNLOADS = path.join(ROOT, "public/notes")

/** Campos del frontmatter que se quedan en el vault. */
const PRIVATE_KEYS = new Set([
  "notebooklm",
  "links",
  "next",
  "reading_goal",
  "daily_goal",
  "tags",
  "difficulty",
])

/** Una sección con "..", o vacía, es una nota sin escribir todavía. */
const isPlaceholder = (value) => {
  // Un campo del frontmatter sin valor llega como [] desde el parser.
  const text = Array.isArray(value) ? value.join(" ") : value
  return typeof text !== "string" || !text.trim() || /^\.{1,3}$/.test(text.trim())
}

/**
 * Lo que NO sale del vault aunque esté en Extracts.
 *
 * Son notas archivadas bajo un libro pero que no hablan del libro: contexto
 * interno de Tegu, nombres del equipo, empresas reales criticadas, links privados
 * y planificación de vida propia. El criterio no es "sensible" en abstracto — es
 * que publicarlas expone a terceros o cuenta algo que no es mío para contar.
 */
const PRIVATE_RE = new RegExp(
  [
    "\\bTegu\\b", "\\bDocta Valley\\b", "\\bLOIs?\\b",
    "\\bLucas\\b", "\\bEze\\b", "\\bEzequiel\\b", "\\bRafaela\\b",
    "\\bMegatone\\b", "\\bFr[áa]vega\\b",
    "claude\\.ai/chat", "notebooklm",
    "\\bmis? (padres|hermanos|familia|perro)\\b",
    "deprm", "deprimid", "sueldo para vivir", "conseguir pareja", "no tener amigos",
    "yo del futuro", "Hola Mati",
  ].join("|"),
  "i",
)

/**
 * Libros que no se publican. Esto NO es privacidad —es una decisión editorial de
 * Matías sobre qué entra a su biblioteca pública—, y por eso vive en su propia
 * lista en vez de mezclarse con `PRIVATE_RE`: los dos filtros sacan cosas, pero
 * por razones distintas y se revisan por separado.
 *
 * "365 dias estoico" sale porque no está en `books.ts`: no tiene tapa ni entrada
 * en /reading, y una nota suelta sin libro detrás queda coja.
 */
const EXCLUDED_BOOKS = ["365 dias estoico"]

/** Una conversación de planificación personal fechada, archivada bajo un libro. */
const PRIVATE_DIRS = ["Objetivos, sentido y el norte"]

/** El valor de un campo que puede venir como string o como lista de un elemento. */
const first = (value) => (Array.isArray(value) ? value[0] : value) ?? ""

const slugify = (s) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

/**
 * El tope de un segmento de URL — y acá no es una preferencia de estilo.
 *
 * Un concepto se llama como la cita que guarda, y una cita puede tener 240
 * caracteres. Vercel escribe un archivo por ruta prerenderizada y le pega sufijos
 * (`.prerender-fallback.html`, 24 caracteres), así que un segmento largo pasa el
 * límite de 255 bytes por nombre de archivo del filesystem y **el build entero
 * falla** con ENAMETOOLONG, no esa página sola. El techo real es 231; 120 deja
 * margen para cualquier sufijo nuevo y para un title que se pueda leer.
 * docs/seo/ANTIPATRONES.md#c12
 */
const MAX_SLUG = 120

/** El slug de un concepto: el del título, recortado en el último guión que entra. */
const conceptSlug = (title) => {
  const full = slugify(title)
  if (full.length <= MAX_SLUG) return full
  const cut = full.slice(0, MAX_SLUG)
  const at = cut.lastIndexOf("-")
  return at > MAX_SLUG * 0.6 ? cut.slice(0, at) : cut
}

const normalize = (s) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")

/** Parser de frontmatter mínimo: alcanza para la forma que usa Obsidian. */
function parseFrontmatter(raw) {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?/)
  if (!match) return { data: {}, body: raw }

  const data = {}
  let key = null
  for (const line of match[1].split("\n")) {
    const listItem = line.match(/^\s+-\s*(.*)$/)
    if (listItem && key) {
      if (!Array.isArray(data[key])) data[key] = []
      if (listItem[1].trim()) data[key].push(listItem[1].trim())
      continue
    }
    const pair = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/)
    if (pair) {
      key = pair[1]
      const value = pair[2].trim()
      data[key] = value === "" || value === "|-" ? [] : value
    }
  }
  return { data, body: raw.slice(match[0].length) }
}

/** Devuelve el texto que va debajo de un encabezado `**Titulo**`, hasta el próximo. */
function section(body, names) {
  const lines = body.split("\n")
  const heads = []
  lines.forEach((line, i) => {
    const h = line.match(/^\*\*\[?([^*\]]+?)\]?(\([^)]*\))?\*\*\s*$/)
    if (h) heads.push({ i, name: h[1].trim().toLowerCase() })
  })
  for (const [at, head] of heads.entries()) {
    if (!names.some((n) => head.name === n.toLowerCase())) continue
    const end = heads[at + 1]?.i ?? lines.length
    return lines.slice(head.i + 1, end).join("\n").trim()
  }
  return ""
}

/**
 * El índice del libro: los `*grupos en itálica*` con sus conceptos debajo.
 * Un `[[wikilink]]` puede venir con la ruta entera del vault; se queda la hoja.
 */
function parseIndex(text) {
  const groups = []
  let current = null

  for (const line of text.split("\n")) {
    const trimmed = line.trim()
    if (!trimmed) continue

    const heading = trimmed.match(/^\*([^*]+)\*$/)
    if (heading) {
      current = { heading: heading[1].trim(), items: [] }
      groups.push(current)
      continue
    }

    const item = trimmed
      .replace(/^>\s*/, "")
      .replace(/^-\s*/, "")
      .trim()
    if (!item || isPlaceholder(item)) continue

    const wiki = item.match(/^\[\[(.+?)\]\]$/)
    const label = wiki ? wiki[1].split("/").pop().split("|").pop().trim() : item
    // Las flashcards no se publican, así que su link tampoco.
    if (/^flashcards$/i.test(label)) continue
    // Y lo privado tampoco entra como título suelto en el índice.
    if (PRIVATE_RE.test(label)) continue
    if (/^\[\[/.test(label)) continue

    if (!current) {
      current = { heading: null, items: [] }
      groups.push(current)
    }
    current.items.push(label)
  }

  return groups.filter((g) => g.items.length > 0)
}

/** Las estrellas del vault son el puntaje. */
const stars = (value) => {
  const text = Array.isArray(value) ? value.join("") : String(value ?? "")
  return (text.match(/⭐/g) || []).length
}

/** Para enlazar la nota con su libro en `/reading` y poder mostrar la tapa. */
function loadBooks() {
  const src = fs.readFileSync(path.join(ROOT, "src/data/books.ts"), "utf8")
  const re =
    /id:\s*(\d+),\s*\n\s*title:\s*"([^"]+)",\s*\n\s*author:\s*"([^"]+)",\s*\n(?:\s*cover:\s*"([^"]+)",\s*\n)?/g
  const books = []
  let m
  while ((m = re.exec(src)))
    books.push({ id: +m[1], title: m[2], author: m[3], cover: m[4] ?? null })
  return books
}

const sharedPrefix = (a, b) => {
  let n = 0
  while (n < a.length && n < b.length && a[n] === b[n]) n++
  return n
}

/**
 * El título de la nota y el del libro no siempre coinciden — el vault dice
 * "Despertando al gigante que llevas dentro" y `books.ts` "Despertando al gigante
 * interior". Por eso el último recurso pide mismo autor *y* un prefijo largo en
 * común: con sólo el autor, "365 dias estoico" se pegaría a "El obstaculo es el
 * camino" nada más que por ser los dos de Ryan Holiday.
 */
function findBook(books, title, author) {
  const t = normalize(title)
  const a = normalize(author ?? "")
  return (
    books.find((b) => normalize(b.title) === t) ??
    books.find((b) => normalize(b.title).startsWith(t) && t.length > 6) ??
    books.find(
      (b) => a && normalize(b.author) === a && sharedPrefix(normalize(b.title), t) >= 10,
    ) ??
    null
  )
}

const yaml = (value) => JSON.stringify(value ?? "")

/**
 * La versión descargable: markdown para leer, no frontmatter para parsear. Es lo
 * que se baja de la web, así que va con el título, el puntaje, de qué va el libro
 * y el índice de conceptos — listo para tirar en cualquier editor o vault.
 */
function renderDownload({ title, author, category, rate, focused, purpose, about, index }) {
  const out = [`# ${title}`, "", `**${author}** · ${category}`]
  if (rate > 0) out.push("", `${"★".repeat(rate)}${"☆".repeat(5 - rate)}`)
  if (focused) out.push("", `> ${focused}`)
  if (purpose) out.push("", "## De qué va", "", purpose)
  if (about) out.push("", "## El autor", "", about)
  if (index.length > 0) {
    out.push("", "## Índice de conceptos")
    for (const group of index) {
      if (group.heading) out.push("", `### ${group.heading}`, "")
      else out.push("")
      for (const item of group.items) out.push(`- ${item}`)
    }
  }
  out.push("")
  return out.join("\n")
}


function isPrivate(relPath, text) {
  if (PRIVATE_DIRS.some((d) => relPath.includes(d))) return "planificación personal"
  const m = PRIVATE_RE.exec(text)
  return m ? m[0] : null
}

/** Limpia un extracto para publicarlo. */
function cleanExtract(body, resolve) {
  return (
    body
      // Las imágenes embebidas viven en el vault y no se publican.
      .replace(/!\[\[[^\]]*\]\]/g, "")
      .replace(/!\[\]\([^)]*\)/g, "")
      // Los tags de Obsidian son para buscar adentro del vault, no para leer acá.
      .replace(/^\s*#[\w/-]+(\s+#[\w/-]+)*\s*$/gm, "")
      // Un wikilink se vuelve link si su destino se publicó; si no, texto pelado.
      .replace(/\[\[([^\]]+?)\]\]/g, (_, raw) => {
        const name = raw.split("|")[0].split("#")[0].split("/").pop().trim()
        const label = raw.includes("|") ? raw.split("|").pop().trim() : name
        const href = resolve(name)
        return href ? `[${label}](${href})` : label
      })
      // Una etiqueta en negrita sola en su línea es un encabezado: en markdown un
      // salto simple no corta el párrafo y "**Concepto**" terminaba pegado al texto.
      .replace(/^\*\*([^*\n]{2,70})\*\*\s*$/gm, "#### $1")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
  )
}

function main() {
  if (!fs.existsSync(LIBRARY)) {
    console.error(`No encuentro la biblioteca en ${LIBRARY}`)
    process.exit(1)
  }

  const books = loadBooks()
  const files = []
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (entry.name.endsWith(".md") && entry.name !== "FLASHCARDS.md") files.push(full)
    }
  }
  walk(LIBRARY)

  for (const dir of [OUT, DOWNLOADS]) {
    fs.mkdirSync(dir, { recursive: true })
    for (const stale of fs.readdirSync(dir)) {
      if (stale.endsWith(".md") || stale.endsWith(".zip")) fs.unlinkSync(path.join(dir, stale))
    }
  }
  fs.rmSync(CONCEPTS, { recursive: true, force: true })
  fs.mkdirSync(CONCEPTS, { recursive: true })

  const today = new Date().toISOString().slice(0, 10)
  const written = []
  const bundle = []

  for (const file of files.sort()) {
    const relative = path.relative(LIBRARY, file)
    const raw = fs.readFileSync(file, "utf8")
    const { data, body } = parseFrontmatter(raw)

    const author = first(data.author)
    // El nombre del archivo suele traer " - Autor" pegado al título.
    const filename = path.basename(file, ".md")
    const title = author
      ? filename.replace(new RegExp(`\\s*[-–]\\s*${author}\\s*$`, "i"), "").trim()
      : filename

    if (EXCLUDED_BOOKS.some((b) => normalize(b) === normalize(title))) {
      console.log(`  (omitido por decisión editorial: ${title})`)
      continue
    }

    const category = relative.split(path.sep)[0]
    const purpose = section(body, ["What is this book for?"])
    const about = section(body, ["Author"])
    const index = parseIndex(section(body, ["Index"]))
    const book = findBook(books, title, author)

    const dropped = Object.keys(data).filter((k) => PRIVATE_KEYS.has(k))

    const frontmatter = [
      "---",
      `title: ${yaml(title)}`,
      `author: ${yaml(author ?? "")}`,
      `category: ${yaml(category)}`,
      `rate: ${stars(data.rate)}`,
      `focused: ${yaml(isPlaceholder(data.focused) ? "" : first(data.focused))}`,
      book ? `bookId: ${book.id}` : null,
      book?.cover ? `cover: ${yaml(book.cover)}` : null,
      `source: ${yaml(relative)}`,
      `syncedAt: ${yaml(today)}`,
      "sections:",
      ...index.flatMap((group) => [
        `  - heading: ${yaml(group.heading ?? "")}`,
        "    items:",
        ...group.items.map((item) => `      - ${yaml(item)}`),
      ]),
      "---",
      "",
    ]
      .filter((line) => line !== null)
      .join("\n")

    const prose = [
      isPlaceholder(purpose) ? null : `## De qué va\n\n${purpose}`,
      isPlaceholder(about) ? null : `## El autor\n\n${about}`,
    ]
      .filter(Boolean)
      .join("\n\n")

    const slug = slugify(title)
    fs.writeFileSync(path.join(OUT, `${slug}.md`), `${frontmatter}${prose}\n`)

    // Y la copia descargable, que es la misma nota pero escrita para leerse.
    const download = renderDownload({
      title,
      author,
      category,
      rate: stars(data.rate),
      focused: isPlaceholder(data.focused) ? "" : first(data.focused),
      purpose: isPlaceholder(purpose) ? "" : purpose,
      about: isPlaceholder(about) ? "" : about,
      index,
    })
    fs.writeFileSync(path.join(DOWNLOADS, `${slug}.md`), download)
    bundle.push(download)
    written.push({ slug, title, author, category, concepts: index.reduce((n, g) => n + g.items.length, 0), book: book?.id ?? null, dropped })
  }

  // ── Los extractos ────────────────────────────────────────────────────────
  // Cada concepto del índice de un libro es su propia nota en el vault. Acá se
  // publican como sub-notas, saltando las que no hablan del libro.
  const concepts = []
  const skipped = []

  if (fs.existsSync(EXTRACTS)) {
    for (const bookDir of fs.readdirSync(EXTRACTS)) {
      const full = path.join(EXTRACTS, bookDir)
      if (!fs.statSync(full).isDirectory()) continue

      // "Lean Startup - Eric Ries" → la nota de ese libro.
      const bare = bookDir.replace(/\s*[-–]\s*[^-–]+$/, "").trim()
      const note =
        written.find((w) => normalize(w.title) === normalize(bare)) ??
        written.find((w) => sharedPrefix(normalize(w.title), normalize(bare)) >= 10)
      if (!note) {
        console.log(`  (sin nota de libro para "${bookDir}")`)
        continue
      }

      const files = []
      const walkBook = (dir) => {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
          const f = path.join(dir, e.name)
          if (e.isDirectory()) walkBook(f)
          else if (e.name.endsWith(".md")) files.push(f)
        }
      }
      walkBook(full)

      for (const file of files.sort()) {
        const rel = path.relative(EXTRACTS, file)
        const raw = fs.readFileSync(file, "utf8")
        const { body } = parseFrontmatter(raw)
        const title = path.basename(file, ".md")

        const why = isPrivate(rel, `${title}\n${raw}`)
        if (why) {
          skipped.push({ rel, why })
          continue
        }
        concepts.push({ book: note.slug, title, slug: conceptSlug(title), body, group: path.basename(path.dirname(file)) })
      }
    }
  }

  // Dos extractos del vault pueden ser la misma cita escrita dos veces —"...camino"
  // y "...camino."—. Eso no son dos conceptos: es uno duplicado, y publicarlo dos
  // veces sería contenido duplicado con dos URLs. Se queda el primero.
  const seen = new Set()
  const unique = []
  for (const c of concepts) {
    const key = `${c.book}/${normalize(c.title)}`
    if (seen.has(key)) {
      console.log(`  (duplicado en el vault, no se publica dos veces: ${c.title})`)
      continue
    }
    seen.add(key)
    unique.push(c)
  }
  concepts.length = 0
  concepts.push(...unique)

  // Y dos citas distintas que empiezan igual pueden recortarse al mismo slug. Ahí sí
  // hay dos conceptos: el desempate va al final y es estable mientras el vault no
  // cambie el orden de los archivos.
  const taken = new Set()
  for (const c of concepts) {
    let key = `${c.book}/${c.slug}`
    for (let n = 2; taken.has(key); n++) key = `${c.book}/${c.slug}-${n}`
    taken.add(key)
    c.slug = key.slice(c.book.length + 1)
  }

  // Un concepto publicado se puede enlazar; uno omitido queda como texto.
  const published = new Map(concepts.map((c) => [normalize(c.title), c]))
  const resolve = (name) => {
    const hit = published.get(normalize(name))
    if (hit) return `/notes/${hit.book}/${hit.slug}`
    const book = written.find((w) => normalize(w.title) === normalize(name))
    return book ? `/notes/${book.slug}` : null
  }

  for (const c of concepts) {
    const dir = path.join(CONCEPTS, c.book)
    fs.mkdirSync(dir, { recursive: true })
    const clean = cleanExtract(c.body, resolve)
    fs.writeFileSync(
      path.join(dir, `${c.slug}.md`),
      [
        "---",
        `title: ${yaml(c.title)}`,
        `book: ${yaml(c.book)}`,
        `group: ${yaml(c.group === path.basename(path.dirname(path.join(EXTRACTS, c.book))) ? "" : c.group)}`,
        `syncedAt: ${yaml(today)}`,
        "---",
        "",
        clean,
        "",
      ].join("\n"),
    )
  }

  // Cada descarga de libro se completa con sus sub-notas: bajar una nota trae todo
  // lo que cuelga de ella, que es lo que uno espera al llevarse "la nota".
  const byBook = {}
  for (const c of concepts) (byBook[c.book] ||= []).push(c)
  for (const [book, list] of Object.entries(byBook)) {
    const file = path.join(DOWNLOADS, `${book}.md`)
    if (!fs.existsSync(file)) continue
    const extra = list
      .map((c) => `## ${c.title}\n\n${cleanExtract(c.body, () => null)}`)
      .join("\n\n---\n\n")
    const full = `${fs.readFileSync(file, "utf8")}\n---\n\n# Notas\n\n${extra}\n`
    fs.writeFileSync(file, full)
  }

  // Y además un .zip con cada nota en su propio archivo, que es lo que sirve para
  // tirar la carpeta entera adentro de un vault de Obsidian sin tener que partir
  // un markdown gigante a mano.
  const stage = fs.mkdtempSync(path.join(os.tmpdir(), "notas-"))
  for (const note of written) {
    const list = byBook[note.slug] ?? []
    const dir = path.join(stage, note.slug)
    fs.mkdirSync(dir, { recursive: true })
    // El índice primero, para que quede arriba al ordenar por nombre.
    fs.copyFileSync(
      path.join(OUT, `${note.slug}.md`),
      path.join(dir, `00 — ${note.title}.md`),
    )
    for (const c of list) {
      fs.writeFileSync(
        path.join(dir, `${c.title.replace(/[/\\:]/g, "-").slice(0, 80)}.md`),
        `# ${c.title}\n\n${cleanExtract(c.body, () => null)}\n`,
      )
    }
    const zip = path.join(DOWNLOADS, `${note.slug}.zip`)
    fs.rmSync(zip, { force: true })
    execFileSync("zip", ["-r", "-q", zip, note.slug], { cwd: stage })
  }
  fs.rmSync(stage, { recursive: true, force: true })

  console.log(`\n${concepts.length} conceptos publicados, ${skipped.length} omitidos por privacidad`)
  const byWhy = {}
  for (const s of skipped) (byWhy[s.why] ||= []).push(s.rel)
  for (const [why, rows] of Object.entries(byWhy)) {
    console.log(`  [${why}] ${rows.length}`)
  }

  // El paquete entero, que es lo que baja el botón del índice.
  fs.writeFileSync(
    path.join(DOWNLOADS, "biblioteca.md"),
    [
      "# Biblioteca — notas de libros",
      "",
      `Las notas de los ${written.length} libros que leí, exportadas de mi vault de Obsidian.`,
      `Actualizado el ${today} · matiasvallejos.com`,
      "",
      "---",
      "",
      bundle.join("\n---\n\n"),
    ].join("\n"),
  )

  console.log(`${written.length} notas sincronizadas a content/notes/ y public/notes/\n`)
  for (const n of written) {
    console.log(
      `  ${n.slug.padEnd(34)} ${String(n.concepts).padStart(2)} conceptos  ${n.book ? `libro #${n.book}` : "sin libro en /reading"}`,
    )
  }
}

main()
