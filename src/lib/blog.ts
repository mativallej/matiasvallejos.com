import fs from "fs"
import path from "path"
import { cache } from "react"
import matter from "gray-matter"
import { unified } from "unified"
import remarkParse from "remark-parse"
import remarkGfm from "remark-gfm"
import remarkRehype from "remark-rehype"
import rehypeSlug from "rehype-slug"
import rehypeAutolinkHeadings from "rehype-autolink-headings"
import rehypeStringify from "rehype-stringify"
import { rehypeOptimizeImages } from "./rehype-images"

const BLOG_DIR = path.join(process.cwd(), "content/blog")
const WORDS_PER_MINUTE = 200

export type PostAudio = {
  src: string
  title?: string
  duration?: string
  note?: string
  sourceUrl?: string
  sourceLabel?: string
}

export type PostCover = {
  src: string
  alt: string
  caption?: string
  width: number
  height: number
}

export type BlogPost = {
  slug: string
  title: string
  description: string
  date: string
  /** Frontmatter `updated`. Ausente = nunca se edito, y entonces no se declara. */
  updated?: string
  tags: string[]
  category: string
  featured: boolean
  twitterUrl: string | null
  audio: PostAudio | null
  cover: PostCover | null
  content: string
}

export type BlogPostWithHtml = BlogPost & {
  html: string
  readTime: string
}

// `audio` is an optional frontmatter block; a post without a `src` has no player.
function parseAudio(raw: unknown): PostAudio | null {
  if (!raw || typeof raw !== "object") return null
  const { src, title, duration, note, sourceUrl, sourceLabel } = raw as Record<string, unknown>
  if (typeof src !== "string" || src.length === 0) return null
  return {
    src,
    title: typeof title === "string" ? title : undefined,
    duration: typeof duration === "string" ? duration : undefined,
    note: typeof note === "string" ? note : undefined,
    sourceUrl: typeof sourceUrl === "string" ? sourceUrl : undefined,
    sourceLabel: typeof sourceLabel === "string" ? sourceLabel : undefined,
  }
}

// `cover` is an optional frontmatter block. `alt` is required at parse time, not by
// convention: a cover without alt text is a mute image for a screen reader and for Google,
// so it is treated as no cover at all.
function parseCover(raw: unknown): PostCover | null {
  if (!raw || typeof raw !== "object") return null
  const { src, alt, caption, width, height } = raw as Record<string, unknown>
  if (typeof src !== "string" || src.length === 0) return null
  if (typeof alt !== "string" || alt.length === 0) return null
  // 1200x630 es el default porque es la relacion de la tarjeta de OG, pero una portada
  // puede venir en otra: la del articulo del marketplace es 5:2, la de la tarjeta de X.
  // Sin las medidas reales el navegador reserva el alto equivocado y la pagina salta.
  return {
    src,
    alt,
    caption: typeof caption === "string" ? caption : undefined,
    width: typeof width === "number" ? width : 1200,
    height: typeof height === "number" ? height : 630,
  }
}

function calculateReadTime(content: string): string {
  const words = content.trim().split(/\s+/).length
  const minutes = Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))
  return `${minutes} min read`
}

export const getAllPostSlugs = cache((): string[] => {
  const files = fs.readdirSync(BLOG_DIR)
  return files
    .filter((file) => file.endsWith(".md"))
    .map((file) => file.replace(/\.md$/, ""))
})

export const getAllPosts = cache((): BlogPost[] => {
  const slugs = getAllPostSlugs()
  const posts = slugs.map((slug) => {
    const filePath = path.join(BLOG_DIR, `${slug}.md`)
    const fileContent = fs.readFileSync(filePath, "utf-8")
    const { data, content } = matter(fileContent)

    return {
      slug,
      title: data.title,
      description: data.description,
      date: data.date,
      updated: typeof data.updated === "string" ? data.updated : undefined,
      tags: data.tags || [],
      category: data.category || "general",
      featured: data.featured || false,
      twitterUrl: data.twitterUrl || null,
      audio: parseAudio(data.audio),
      cover: parseCover(data.cover),
      content,
    }
  })

  return posts.sort((a, b) => (a.date > b.date ? -1 : 1))
})

export const getFeaturedPosts = cache((): BlogPost[] => {
  return getAllPosts().filter((post) => post.featured)
})

export type BlogStats = {
  posts: number
  words: number
  minutes: number
}

// El conteo es de prosa, no de markdown. Los bloques de código, el HTML embebido
// y las URLs de los links no son palabras escritas, así que se descartan antes de
// contar; del link queda el texto visible, que sí se escribió.
function countWords(markdown: string): number {
  const prose = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}>\s?/gm, " ")
    .replace(/^#{1,6}\s+/gm, " ")
    .replace(/^\s*[-*+]\s+/gm, " ")
    .replace(/[*_~|]/g, " ")

  return prose.split(/\s+/).filter(Boolean).length
}

export const getBlogStats = cache((): BlogStats => {
  const posts = getAllPosts()
  const words = posts.reduce((total, post) => total + countWords(post.content), 0)

  return {
    posts: posts.length,
    words,
    minutes: Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)),
  }
})

export const getAllTags = cache((): string[] => {
  const posts = getAllPosts()
  const tagSet = new Set<string>()
  posts.forEach((post) => post.tags.forEach((tag) => tagSet.add(tag)))
  return Array.from(tagSet).sort()
})

export const getPostBySlug = cache(async (slug: string): Promise<BlogPostWithHtml> => {
  const filePath = path.join(BLOG_DIR, `${slug}.md`)
  const fileContent = fs.readFileSync(filePath, "utf-8")
  const { data, content } = matter(fileContent)

  // `allowDangerousHtml` on both ends lets raw HTML blocks in a post pass through
  // verbatim — without it remark-rehype silently drops them, which is what was swallowing
  // the YouTube embed. Blog content is first-party Markdown committed to this repo, never
  // user input, so there is nothing here to sanitize against.
  const result = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeSlug)
    .use(rehypeAutolinkHeadings, { behavior: "wrap" })
    .use(rehypeOptimizeImages)
    .use(rehypeStringify, { allowDangerousHtml: true })
    .process(content)

  return {
    slug,
    title: data.title,
    description: data.description,
    date: data.date,
    updated: typeof data.updated === "string" ? data.updated : undefined,
    tags: data.tags || [],
    category: data.category || "general",
    featured: data.featured || false,
    twitterUrl: data.twitterUrl || null,
    audio: parseAudio(data.audio),
    cover: parseCover(data.cover),
    content,
    html: String(result),
    readTime: calculateReadTime(content),
  }
})
