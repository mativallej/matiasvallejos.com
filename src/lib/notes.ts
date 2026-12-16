import fs from "fs"
import path from "path"
import { cache } from "react"
import matter from "gray-matter"
import { unified } from "unified"
import remarkParse from "remark-parse"
import remarkGfm from "remark-gfm"
import remarkRehype from "remark-rehype"
import rehypeSlug from "rehype-slug"
import rehypeStringify from "rehype-stringify"

/**
 * Las notas de libros. El origen es el vault de Obsidian, pero acá nunca se lo
 * lee: `scripts/sync-notes.mjs` deja markdown ya limpio en `content/notes/` y
 * esta capa sólo lo levanta, igual que `blog.ts` con los posts.
 */
const NOTES_DIR = path.join(process.cwd(), "content/notes")
const CONCEPTS_DIR = path.join(process.cwd(), "content/concepts")

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")

/** Una sub-nota: el concepto suelto que cuelga del índice de un libro. */
export type Concept = {
  slug: string
  book: string
  title: string
  group: string
  content: string
}

export const getConceptsForNote = cache((book: string): Concept[] => {
  const dir = path.join(CONCEPTS_DIR, book)
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const { data, content } = matter(fs.readFileSync(path.join(dir, f), "utf-8"))
      return {
        slug: f.replace(/\.md$/, ""),
        book,
        title: typeof data.title === "string" ? data.title : f,
        group: typeof data.group === "string" ? data.group : "",
        content,
      }
    })
})

export const getAllConceptParams = cache((): { slug: string; concept: string }[] => {
  if (!fs.existsSync(CONCEPTS_DIR)) return []
  return fs
    .readdirSync(CONCEPTS_DIR)
    .flatMap((book) =>
      getConceptsForNote(book).map((c) => ({ slug: book, concept: c.slug })),
    )
})

export const getConcept = cache(
  async (book: string, slug: string): Promise<(Concept & { html: string }) | null> => {
    const concept = getConceptsForNote(book).find((c) => c.slug === slug)
    if (!concept) return null
    const file = await unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkRehype)
      .use(rehypeSlug)
      .use(rehypeStringify)
      .process(concept.content)
    return { ...concept, html: String(file) }
  },
)

/** Un grupo del índice del libro — el "*Vision*", "*Steer*" de la nota original. */
export type NoteSection = {
  heading: string
  items: string[]
}

/** Un ítem del índice, ya resuelto: con slug si esa sub-nota se publicó. */
export type ResolvedItem = { label: string; slug: string | null }
export type ResolvedSection = { heading: string; items: ResolvedItem[] }

export type Note = {
  slug: string
  title: string
  author: string
  /** La carpeta del vault: Startup, Psychology, Personal Development. */
  category: string
  /** Las estrellas que les puso Matías, de 0 a 5. */
  rate: number
  /** Con qué enfoque lo leyó. Puede estar vacío. */
  focused: string
  /** El libro en `/reading`, cuando la nota tiene uno. */
  bookId: number | null
  cover: string | null
  syncedAt: string
  sections: NoteSection[]
  content: string
}

export type NoteWithHtml = Note & { html: string; resolved: ResolvedSection[] }

function parseSections(raw: unknown): NoteSection[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((entry) => {
      const { heading, items } = (entry ?? {}) as Record<string, unknown>
      return {
        heading: typeof heading === "string" ? heading : "",
        items: Array.isArray(items) ? items.filter((i): i is string => typeof i === "string") : [],
      }
    })
    .filter((section) => section.items.length > 0)
}

export const getAllNoteSlugs = cache((): string[] => {
  if (!fs.existsSync(NOTES_DIR)) return []
  return fs
    .readdirSync(NOTES_DIR)
    .filter((file) => file.endsWith(".md"))
    .map((file) => file.replace(/\.md$/, ""))
})

export const getAllNotes = cache((): Note[] => {
  const notes = getAllNoteSlugs().map((slug) => {
    const { data, content } = matter(
      fs.readFileSync(path.join(NOTES_DIR, `${slug}.md`), "utf-8"),
    )

    return {
      slug,
      title: typeof data.title === "string" ? data.title : slug,
      author: typeof data.author === "string" ? data.author : "",
      category: typeof data.category === "string" ? data.category : "",
      rate: typeof data.rate === "number" ? data.rate : 0,
      focused: typeof data.focused === "string" ? data.focused : "",
      bookId: typeof data.bookId === "number" ? data.bookId : null,
      cover: typeof data.cover === "string" ? data.cover : null,
      syncedAt: typeof data.syncedAt === "string" ? data.syncedAt : "",
      sections: parseSections(data.sections),
      content,
    }
  })

  // Primero las mejor puntuadas, y entre iguales la que más tiene para leer:
  // una nota con treinta conceptos cargados vale más que un índice de dos líneas.
  return notes.sort((a, b) => {
    if (a.rate !== b.rate) return b.rate - a.rate
    const ca = a.sections.reduce((n, s) => n + s.items.length, 0)
    const cb = b.sections.reduce((n, s) => n + s.items.length, 0)
    if (ca !== cb) return cb - ca
    return a.title.localeCompare(b.title)
  })
})

export function noteConceptCount(note: Note): number {
  return note.sections.reduce((total, section) => total + section.items.length, 0)
}

export const getNoteBySlug = cache(async (slug: string): Promise<NoteWithHtml | null> => {
  const note = getAllNotes().find((n) => n.slug === slug)
  if (!note) return null

  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(rehypeStringify)
    .process(note.content)

  // El índice se cruza con las sub-notas publicadas: lo que existe queda enlazado,
  // lo que no, queda como texto. Nunca un link roto.
  const concepts = getConceptsForNote(note.slug)
  const byTitle = new Map(concepts.map((c) => [normalize(c.title), c.slug]))
  const resolved: ResolvedSection[] = note.sections.map((section) => ({
    heading: section.heading,
    items: section.items.map((label) => ({
      label,
      slug: byTitle.get(normalize(label)) ?? null,
    })),
  }))

  return { ...note, html: String(file), resolved }
})
