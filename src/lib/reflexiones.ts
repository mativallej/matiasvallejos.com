import fs from "fs"
import path from "path"
import { cache } from "react"
import matter from "gray-matter"
import { unified } from "unified"
import remarkParse from "remark-parse"
import remarkGfm from "remark-gfm"
import remarkRehype from "remark-rehype"
import rehypeStringify from "rehype-stringify"
import { rehypeOptimizeImages } from "./rehype-images"

const REFLEXIONES_DIR = path.join(process.cwd(), "content/reflexiones")

// Una reflexión no es un post: no tiene tags, ni categoría, ni tiempo de lectura,
// ni descripción. Título, fecha y texto. Eso es todo lo que acepta el frontmatter.
export type Reflexion = {
  slug: string
  title: string
  date: string
  content: string
}

export type ReflexionWithHtml = Reflexion & {
  html: string
}

// El directorio puede no existir todavía o estar vacío: una reflexión se publica
// agregando un .md, no tocando código, así que la ausencia no es un error.
function readSlugs(): string[] {
  if (!fs.existsSync(REFLEXIONES_DIR)) return []
  return fs
    .readdirSync(REFLEXIONES_DIR)
    .filter((file) => file.endsWith(".md"))
    .map((file) => file.replace(/\.md$/, ""))
}

export const getAllReflexionSlugs = cache((): string[] => readSlugs())

export const getAllReflexiones = cache((): Reflexion[] => {
  const reflexiones = readSlugs().map((slug) => {
    const fileContent = fs.readFileSync(path.join(REFLEXIONES_DIR, `${slug}.md`), "utf-8")
    const { data, content } = matter(fileContent)

    return {
      slug,
      title: data.title,
      date: data.date,
      content,
    }
  })

  return reflexiones.sort((a, b) => (a.date > b.date ? -1 : 1))
})

export const getLatestReflexiones = cache((limit: number): Reflexion[] =>
  getAllReflexiones().slice(0, limit),
)

export const getReflexionBySlug = cache(async (slug: string): Promise<ReflexionWithHtml | null> => {
  const filePath = path.join(REFLEXIONES_DIR, `${slug}.md`)
  if (!fs.existsSync(filePath)) return null

  const { data, content } = matter(fs.readFileSync(filePath, "utf-8"))

  // Sin rehype-slug ni autolink-headings: una reflexión es un texto corrido de
  // unos pocos párrafos, no un artículo con índice y anclas.
  const result = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeOptimizeImages)
    .use(rehypeStringify)
    .process(content)

  return {
    slug,
    title: data.title,
    date: data.date,
    content,
    html: String(result),
  }
})

// Primer párrafo en texto plano. Lo usa la home para las burbujas, donde entra
// un fragmento y no la reflexión entera.
export function getExcerpt(content: string, maxChars = 180): string {
  const firstParagraph = content.trim().split(/\n\s*\n/)[0] ?? ""
  const plain = firstParagraph
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`>#]/g, "")
    .replace(/\s+/g, " ")
    .trim()

  if (plain.length <= maxChars) return plain
  return `${plain.slice(0, maxChars).replace(/[\s,;:.]+\S*$/, "")}…`
}
