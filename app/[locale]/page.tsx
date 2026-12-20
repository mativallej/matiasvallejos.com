import type { Metadata } from "next"
import dynamic from "next/dynamic"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"
import { BadgeSection } from "@/components/badge-section"
import { Now } from "@/components/now"
import { Products } from "@/components/products"
import { Writing } from "@/components/writing"
import { ReflexionesHome } from "@/components/reflexiones-home"
import { Press } from "@/components/press"
import { OpenSource } from "@/components/open-source"
import { Contact } from "@/components/contact"
import { Mantra } from "@/components/mantra"
import { PlanSection } from "@/components/plan-section"
import { Library } from "@/components/library"
import { NotesIndex } from "@/components/notes-index"
import { Footer } from "@/components/footer"

// La puerta a /building-in-public: solo en la home y solo mientras se ve el hero.
const BipLauncher = dynamic(() =>
  import("@/components/bip-launcher").then((m) => m.BipLauncher),
)
import { JsonLd } from "@/components/json-ld"
import { pressItemListSchema, profilePageSchema } from "@/lib/schema"
import { buildAlternates } from "@/lib/seo"
import { routing, type Locale } from "@/i18n/routing"
import { getFeaturedPosts } from "@/lib/blog"
import { getLatestReflexiones } from "@/lib/reflexiones"
import { plan } from "@/data/plan"
import { books } from "@/data/books"
import { getAllNotes, noteConceptCount } from "@/lib/notes"
import { type WritingEntry } from "@/components/writing-card"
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
  const milestones = plan.past.map((m) => ({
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
  const posts = featured.slice(0, 4).map((post) => ({
    slug: post.slug,
    title: post.title,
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
      <Hero writing={writing} />
      {/* La credencial cuelga justo debajo de las cards del hero. */}
      <section className="px-4 lg:px-8 pb-8 max-w-[1080px] mx-auto">
        <BadgeSection />
      </section>
      <Now />
      <Products />
      <Writing posts={posts} />
      <PlanSection milestones={milestones} />
      <ReflexionesHome reflexiones={latestReflexiones} />
      <Library books={shelf} total={books.length} />
      <NotesIndex notes={noteEntries} />
      <OpenSource />
      <Press locale={locale} />
      <Contact />
      <Mantra />
      <Footer />
      <BipLauncher />
    </main>
  )
}
