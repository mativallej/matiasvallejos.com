import type { Metadata } from "next"
import dynamic from "next/dynamic"
import { setRequestLocale } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"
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
import { Footer } from "@/components/footer"

const ShipStatus = dynamic(() =>
  import("@/components/ship-status").then((m) => m.ShipStatus),
)
import { JsonLd } from "@/components/json-ld"
import { pressItemListSchema } from "@/lib/schema"
import { buildAlternates } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"
import { getFeaturedPosts } from "@/lib/blog"
import { getLatestReflexiones } from "@/lib/reflexiones"
import { plan } from "@/data/plan"
import { books } from "@/data/books"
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

  const milestones = plan.past.map((m) => ({
    when: m.when,
    title: m.title,
    note: m.note,
  }))

  // Al estante solo van los destacados; el resto vive en /books.
  const shelf = books
    .filter((b) => b.destacado)
    .map((b) => ({ id: b.id, title: b.title, author: b.author, category: b.category }))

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
  const posts = featured.map((post) => ({
    slug: post.slug,
    title: post.title,
    date: format(parseISO(post.date), "MMM yyyy"),
    tags: post.tags,
  }))

  return (
    <main className="min-h-screen bg-[#080706]">
      <JsonLd data={pressItemListSchema()} />
      <Navbar />
      <Hero writing={writing} />
      <Now />
      <Products />
      <Writing posts={posts} />
      <PlanSection milestones={milestones} />
      <ReflexionesHome reflexiones={latestReflexiones} />
      <Library books={shelf} total={books.length} />
      <OpenSource />
      <Press locale={locale} />
      <Contact />
      <Mantra />
      <Footer />
      <ShipStatus />
    </main>
  )
}
