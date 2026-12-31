/**
 * Las hojas del libro, en orden. De acá salen el mapa de la home y el de las páginas
 * de adentro, para que sean el mismo.
 *
 * `title` es la clave completa del mensaje. Las que tienen una página propia atrás
 * llevan `href` y, en `nav`, el nombre corto de esa página en `Navbar`.
 */
export const SHEETS = [
  { id: "cover", title: "Book.cover" },
  { id: "tegu", title: "Navbar.tegu", nav: "tegu", href: "/case-study/tegu" },
  { id: "docta", title: "Navbar.docta", nav: "docta", href: "/case-study/docta-valley" },
  { id: "who", title: "Book.whoIAm", nav: "about", href: "/about" },
  { id: "products", title: "Products.title", nav: "products", href: "/products" },
  { id: "open-source", title: "Projects.title", nav: "openSource", href: "/open-source" },
  { id: "press", title: "Press.title" },
  { id: "numbers", title: "Book.numbers" },
  { id: "writing", title: "Writing.title", nav: "blog", href: "/blog" },
  { id: "plan", title: "PlanSection.label", nav: "plan", href: "/plan" },
  { id: "notes", title: "NotesPage.label", nav: "reading", href: "/reading" },
  { id: "contact", title: "Contact.label" },
  { id: "links", title: "Book.links" },
  { id: "mantra", title: "Book.mantra" },
  { id: "board", title: "Book.board" },
] as const satisfies readonly { id: string; title: string; nav?: string; href?: string }[]

export type SheetId = (typeof SHEETS)[number]["id"]
