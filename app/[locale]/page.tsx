import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"
import { Statement } from "@/components/statement"
import { Building } from "@/components/building"
import { Products } from "@/components/products"
import { Writing } from "@/components/writing"
import { ReflexionesHome } from "@/components/reflexiones-home"
import { Tree } from "@/components/tree"
import { Press } from "@/components/press"
import { NowRows } from "@/components/now-rows"
import { Contact } from "@/components/contact"
import { Mantra } from "@/components/mantra"
import { PlanSection } from "@/components/plan-section"
import { FieldNotes } from "@/components/field-notes"
import { Footer } from "@/components/footer"

import { JsonLd } from "@/components/json-ld"
import { pressItemListSchema, profilePageSchema } from "@/lib/schema"
import { buildAlternates } from "@/lib/seo"
import { routing, type Locale } from "@/i18n/routing"
import { getFeaturedPosts } from "@/lib/blog"
import { getLatestReflexiones } from "@/lib/reflexiones"
import { plan } from "@/data/plan"
import { books } from "@/data/books"
import { getAllNotes, noteConceptCount } from "@/lib/notes"
import { type WritingEntry } from "@/components/writing-latest"
import { format, parseISO } from "date-fns"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  return {
    alternates: buildAlternates("/", locale as Locale),
  }
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  // El texto de los hitos vive en `Plan.content.past`; `plan.ts` pone el orden y el
  // año. PlanSection los recibe ya resueltos y no necesita saber de claves.
  const tPlan = await getTranslations("Plan")
  // Una selección de hitos, no todos: el listado completo vive en /plan.
  const KEPT_MILESTONES = ["futbol", "cursillo", "codigo", "libre", "dejar", "cafe", "tegu"]
  const milestones = plan.past
    .filter((m) => KEPT_MILESTONES.includes(m.key))
    .map((m) => ({
    when: m.when,
    title: tPlan(`content.past.${m.key}.title`),
    note: tPlan.has(`content.past.${m.key}.note`)
      ? tPlan(`content.past.${m.key}.note`)
      : undefined,
  }))

  const notes = getAllNotes()
  // De qué libro es cada nota, para que el lomo del estante lleve a lo que quedó
  // de leerlo y no al listado entero.
  const noteByBook = new Map(
    notes.filter((n) => n.bookId !== null).map((n) => [n.bookId, n.slug]),
  )

  // Al estante solo van los destacados; el resto vive en /reading.
  const shelf = books
    .filter((b) => b.destacado)
    .map((b) => ({
      id: b.id,
      title: b.title,
      author: b.author,
      category: b.category,
      cover: b.cover,
      noteSlug: noteByBook.get(b.id),
    }))

  // Las notas de libros viven justo debajo del estante: son lo que quedó de leerlos.
  const noteEntries = notes.map((note) => ({
    slug: note.slug,
    title: note.title,
    author: note.author,
    concepts: noteConceptCount(note),
  }))

  const reflexiones = getLatestReflexiones(3)
  const latestReflexiones = reflexiones.map((r) => ({
    slug: r.slug,
    title: r.title,
  }))

  const featured = getFeaturedPosts()

  // La card de "Escribo" alterna entre lo ultimo del blog y las reflexiones.
  const writing: WritingEntry[] = [
    ...featured.slice(0, 2).map((post) => ({
      href: `/${post.slug}`,
      title: post.title,
      kind: "blog" as const,
    })),
    ...reflexiones.slice(0, 2).map((r) => ({
      href: `/reflexiones/${r.slug}`,
      title: r.title,
      kind: "reflexion" as const,
    })),
  ]
  // En la home va solo una muestra de los destacados; el resto vive en /blog.
  const posts = featured.slice(0, 5).map((post) => ({
    slug: post.slug,
    title: post.title,
    description: post.description,
    date: format(parseISO(post.date), "MMM yyyy"),
    tags: post.tags,
  }))

  return (
    <main className="min-h-screen bg-[#080706]">
      <JsonLd data={pressItemListSchema()} />
      {/* La home es la URL que tiene que ganar el SERP del nombre — D-04.
          Solo el locale por defecto: si tambien lo emitiera /es, dos URLs
          reclamarian ser la pagina de la persona, que es la canibalizacion que
          esta decision viene a cerrar. */}
      {locale === routing.defaultLocale && <JsonLd data={profilePageSchema()} />}
      <Navbar />
      <Hero />
      <Statement />
      <Products />
      <Press />
      <NowRows />
      <Building entries={writing} />
      <Writing posts={posts} />
      <Tree />
      <ReflexionesHome reflexiones={latestReflexiones} />
      <PlanSection milestones={milestones} />
      <FieldNotes books={shelf} totalBooks={books.length} />
      <Contact />
      <Mantra />
      <Footer />
    </main>
  )
}
