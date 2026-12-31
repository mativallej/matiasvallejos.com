import type { Metadata, Viewport } from "next"
import { setRequestLocale } from "next-intl/server"
import { Book, type BookPage } from "@/components/book/book"
import { Hero } from "@/components/hero"
import { Tegu } from "@/components/tegu"
import { Docta } from "@/components/docta"
import { Statement } from "@/components/statement"
import { Building } from "@/components/building"
import { Products, Projects } from "@/components/products"
import { Writing } from "@/components/writing"
import { Press } from "@/components/press"
import { Contact } from "@/components/contact"
import { Board } from "@/components/board"
import { Mantra } from "@/components/mantra"
import { Plan } from "@/components/plan"
import { FieldNotes } from "@/components/field-notes"
import { Links } from "@/components/links"
import { Messages } from "@/components/messages"

import { JsonLd } from "@/components/json-ld"
import { pressItemListSchema, profilePageSchema } from "@/lib/schema"
import { buildAlternates } from "@/lib/seo"
import { routing, type Locale } from "@/i18n/routing"
import { books } from "@/data/books"

export const viewport: Viewport = {
  themeColor: "#efedea",
}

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

  // Cada sección es una hoja y la última es un tablero donde se dejan notas. Los nombres están en `sheets.ts`.
  // `ball` es dónde para la pelota en cada una: detrás de una card o en el blanco, nunca
  // debajo de texto gris chico. Donde no está, la hoja le guarda un lugar con `data-ball`:
  // una letra, el play del video, la puerta del medio en el blog, el centro del grafo.
  // Después de las notas se achica hasta irse, y en las últimas cuatro hojas ya no está.
  const gone = [0, 0.5, 0] as const
  const pages: BookPage[] = [
    { id: "cover", node: <Hero />, full: true },
    { id: "tegu", node: <Tegu />, full: true },
    { id: "docta", node: <Docta />, full: true, ball: [0.8, 0.19, 0.24] },
    { id: "who", node: <Statement />, full: true, ball: [0.67, 0.4, 0.68] },
    { id: "products", node: <Products />, full: true },
    { id: "open-source", node: <Projects />, full: true },
    { id: "press", node: <Press /> },
    { id: "numbers", node: <Building />, full: true },
    { id: "writing", node: <Writing />, full: true },
    { id: "plan", node: <Plan />, full: true },
    { id: "notes", node: <FieldNotes totalBooks={books.length} />, full: true },
    { id: "contact", node: <Contact />, full: true, ball: gone },
    { id: "links", node: <Links />, full: true, ball: gone },
    { id: "mantra", node: <Mantra />, orange: true, ball: gone },
    { id: "board", node: <Board />, full: true, ball: gone },
  ]

  return (
    <>
      <JsonLd data={pressItemListSchema()} />
      {/* La home es la URL que tiene que ganar el SERP del nombre — D-04.
          Solo el locale por defecto: si tambien lo emitiera /es, dos URLs
          reclamarian ser la pagina de la persona, que es la canibalizacion que
          esta decision viene a cerrar. */}
      {locale === routing.defaultLocale && <JsonLd data={profilePageSchema()} />}
      <Messages also={["Hero", "Launcher", "Meta", "Reader", "Building", "Contact", "Reflexiones", "Board"]}>
        <Book pages={pages} />
      </Messages>
    </>
  )
}
