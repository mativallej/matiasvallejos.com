import type { Metadata } from "next"
import Image from "next/image"
import { setRequestLocale } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Link } from "@/i18n/navigation"
import { buildAlternates, metaDescription } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"
import { JsonLd } from "@/components/json-ld"
import { doctaValleySchema } from "@/lib/schema"

type DVLocale = "en" | "es"

const IMAGES = {
  logo: "/images/projects/docta-valley/logo.jpg",
  gallery: [
    "/images/projects/docta-valley/event-001.jpeg",
    "/images/projects/docta-valley/event-002.jpeg",
  ],
}

const CONTENT: Record<DVLocale, {
  label: string
  tagline: string
  intro: string
  meta: { roleL: string; role: string; yearL: string; year: string; locL: string; loc: string; catL: string; cat: string }
  metrics: { value: string; label: string }[]
  bodyHeading: string
  body: string[]
  galleryHeading: string
  cta: { visit: string; x: string; back: string }
}> = {
  en: {
    label: "Community case study",
    tagline: "The community building Córdoba's tech scene.",
    intro:
      "Docta Valley connects founders, builders and makers across Córdoba, Argentina — a space to share ideas, make real connections, and launch startups from the interior of the country.",
    meta: { roleL: "Role", role: "Co-Founder", yearL: "Since", year: "2025", locL: "Where", loc: "Córdoba, Argentina", catL: "What", cat: "Tech community" },
    metrics: [
      { value: "+300", label: "builders" },
      { value: "6", label: "events" },
      { value: "11", label: "startups" },
    ],
    bodyHeading: "What it is",
    body: [
      "Great startups don't come from a single genius — they come from a scene: people who share what they're building, help each other, and raise the bar.",
      "Docta Valley is that scene for Córdoba. We create the space — events, meetups and connections — so founders and builders can spread ideas and launch companies from here, not from somewhere else.",
    ],
    galleryHeading: "The events",
    cta: { visit: "Visit doctavalley.com.ar", x: "Follow on X", back: "Back home" },
  },
  es: {
    label: "Caso de estudio · comunidad",
    tagline: "La comunidad que está construyendo la escena tech de Córdoba.",
    intro:
      "Docta Valley conecta a founders, builders y makers de Córdoba, Argentina — un espacio para compartir ideas, generar conexiones reales y lanzar startups desde el interior del país.",
    meta: { roleL: "Rol", role: "Co-Founder", yearL: "Desde", year: "2025", locL: "Dónde", loc: "Córdoba, Argentina", catL: "Qué", cat: "Comunidad tech" },
    metrics: [
      { value: "+300", label: "builders" },
      { value: "6", label: "eventos" },
      { value: "11", label: "startups" },
    ],
    bodyHeading: "Qué es",
    body: [
      "Las buenas startups no salen de un genio solo — salen de una escena: gente que comparte lo que construye, se ayuda y sube la vara.",
      "Docta Valley es esa escena para Córdoba. Creamos el espacio —eventos, meetups y conexiones— para que founders y builders difundan ideas y lancen empresas desde acá, no desde otro lado.",
    ],
    galleryHeading: "Los eventos",
    cta: { visit: "Visitar doctavalley.com.ar", x: "Seguir en X", back: "Volver al inicio" },
  },
}

/** Tomados de doctavalley.com.ar/members — nombre y rol tal cual los publica
 *  la comunidad. Las fotos viven en este repo para no depender de su CDN. */
const MEMBERS = [
  { name: "Matias Vallejos", role: "Founder de Tegu · Cofounder de Docta Valley", img: "matias-vallejos.jpg" },
  { name: "Lucas Nasich", role: "Founder de Mercantis · Cofounder de Docta Valley", img: "lucas-nasich.jpeg" },
  { name: "Leandro Pisaroni", role: "General Partner en Kalei Ventures", img: "leandro-pisaroni.jpeg" },
  { name: "Sebastián Rinaldi", role: "Founder y CEO de Laburen", img: "seba-rinaldi.jpeg" },
  { name: "Luciano Joaquín Alfonso", role: "Founder y CEO de Jobly", img: "luciano-joaquin-alfonso.jpeg" },
  { name: "Matias Sidler", role: "CTO y cofounder de Chatsell", img: "matias-sidler.jpeg" },
  { name: "Ivan Hadrowa", role: "CEO y cofounder de Chatsell", img: "ivan-hadrowa.jpeg" },
  { name: "Juan Rios", role: "COO de Phorus Group", img: "juan-rios.jpeg" },
  { name: "Carla Palmieri", role: "Córdoba, Argentina", img: "carla-palmieri.jpeg" },
  { name: "Luciano Juarez", role: "Córdoba, Argentina", img: "luciano-juarez.jpeg" },
]

/** Tomadas de doctavalley.com.ar/startups, con el rubro que publica cada una. */
const STARTUPS = [
  { name: "Tegu", kind: "Marketplace", img: "tegu-logo.jpeg" },
  { name: "Mercantis", kind: "E-commerce", img: "mercantis.png" },
  { name: "Laburen", kind: "IA", img: "laburen.jpeg" },
  { name: "Trama", kind: "IA", img: "trama.png" },
  { name: "SyncedBits", kind: "Software", img: "syncedbit_logo.jpeg" },
  { name: "Rocbird", kind: "Software", img: "rocbird_logo.jpeg" },
  { name: "Clickie", kind: "Marketplace", img: "clickie.jpeg" },
  { name: "Chatsell", kind: "IA", img: "chatsell.png" },
  { name: "Phorus Group", kind: "Software", img: "phorus.png" },
  { name: "INNO Prospect", kind: "Marketing B2B", img: "inno.jpeg" },
  { name: "Fidelando", kind: "Fidelización", img: "fidelando.jpeg" },
]

const DV_LABEL =
  "font-mono text-[11px] uppercase tracking-[0.14em] text-[#57534E] transition-colors hover:text-[#12100E]"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const c = CONTENT[(locale as DVLocale)] ?? CONTENT.en
  const title = `Docta Valley — ${c.label}`
  return {
    title,
    description: metaDescription(c.intro),
    alternates: buildAlternates("/case-study/docta-valley", locale as Locale),
    openGraph: {
      title,
      description: metaDescription(c.intro),
      type: "article",
      url: "https://www.matiasvallejos.com/case-study/docta-valley",
      images: [`https://www.matiasvallejos.com${IMAGES.gallery[0]}`],
    },
    twitter: { card: "summary_large_image", title, description: c.intro },
  }
}

export default async function DoctaValleyCaseStudyPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const c = CONTENT[(locale as DVLocale)] ?? CONTENT.en

  // Las métricas eran tres cards con borde. Como línea siguen siendo los mismos
  // números, sin tres cajas compitiendo con el texto.
  const metrics = c.metrics.map((m) => `${m.value} ${m.label}`).join("  ·  ")

  return (
    <main
      data-surface="light"
      className="flex min-h-screen flex-col bg-[#FAFAF9] text-[#12100E]"
    >
      <JsonLd data={doctaValleySchema(c.intro)} />
      <Navbar />

      {/* Un artículo, no una ficha: el titular es la frase, abajo la imagen y
          después prosa corrida. Sin encabezados de sección, sin grilla de meta
          y sin cards de métricas — el texto es el que manda. */}
      <article className="mx-auto w-full max-w-[1080px] px-4 lg:px-8">
        <header className="pt-24 md:pt-32">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6560]">
            {c.label}
          </p>
          <h1 className="mt-5 max-w-[900px] text-balance font-serif text-[36px] font-normal leading-[1.06] tracking-[-0.03em] sm:text-[52px] md:text-[62px]">
            {c.tagline}
          </h1>
          <p className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.1em] text-[#57534E]">
            <span className="text-[#12100E]">Docta Valley</span>
            <span aria-hidden="true" className="text-[#A8A29E]">·</span>
            <span>{c.meta.cat}</span>
            <span aria-hidden="true" className="text-[#A8A29E]">·</span>
            <span>{c.meta.role}</span>
            <span aria-hidden="true" className="text-[#A8A29E]">·</span>
            <span>{c.meta.year}</span>
            <span aria-hidden="true" className="text-[#A8A29E]">·</span>
            <span>{c.meta.loc}</span>
          </p>
        </header>

        <figure className="relative mt-10 aspect-[16/9] w-full overflow-hidden bg-[#EFEDEA] md:mt-14">
          <Image
            src={IMAGES.gallery[0]}
            alt={c.galleryHeading}
            fill
            priority
            sizes="(max-width: 1080px) 100vw, 1080px"
            className="object-cover"
          />
        </figure>

        <div className="mx-auto mt-14 flex max-w-[680px] flex-col gap-6 md:mt-20">
          <p className="text-[20px] leading-[1.55] tracking-[-0.01em] text-[#12100E] md:text-[23px]">
            {c.intro}
          </p>
          {c.body.map((paragraph, i) => (
            <p key={i} className="text-[17px] leading-[1.75] text-[#44403C]">
              {paragraph}
            </p>
          ))}
          <p className="mt-2 font-mono text-[12px] uppercase tracking-[0.1em] text-[#57534E]">
            {metrics}
          </p>
        </div>

        <figure className="relative mt-14 aspect-[16/9] w-full overflow-hidden bg-[#EFEDEA] md:mt-20">
          <Image
            src={IMAGES.gallery[1]}
            alt={c.galleryHeading}
            fill
            sizes="(max-width: 1080px) 100vw, 1080px"
            className="object-cover"
          />
        </figure>

        {/* Quiénes son y qué construyen. Sin encabezado de sección: la etiqueta
            es también el link a la página de la comunidad. */}
        <div className="mx-auto mt-16 max-w-[680px] md:mt-24">
          <a
            href="https://www.doctavalley.com.ar/members"
            target="_blank"
            rel="noopener noreferrer"
            className={DV_LABEL}
          >
            {locale === "es" ? "Miembros" : "Members"} ↗
          </a>
          <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-3">
            {MEMBERS.map((m) => (
              <li key={m.name} className="flex flex-col gap-2">
                <span className="relative h-14 w-14 overflow-hidden rounded-full bg-[#EFEDEA]">
                  <Image src={`/images/case-study/docta-valley/members/${m.img}`} alt={m.name} fill sizes="56px" className="object-cover" />
                </span>
                <span className="text-[14px] leading-tight text-[#12100E]">{m.name}</span>
                <span className="text-[12px] leading-snug text-[#6B6560]">{m.role}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mx-auto mt-16 max-w-[680px] md:mt-20">
          <a
            href="https://www.doctavalley.com.ar/startups"
            target="_blank"
            rel="noopener noreferrer"
            className={DV_LABEL}
          >
            Startups ↗
          </a>
          <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-3">
            {STARTUPS.map((st) => (
              <li key={st.name} className="flex items-center gap-3">
                <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-md bg-[#EFEDEA]">
                  <Image src={`/images/case-study/docta-valley/startups/${st.img}`} alt={st.name} fill sizes="36px" className="object-contain" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-[14px] leading-tight text-[#12100E]">{st.name}</span>
                  <span className="truncate text-[12px] leading-snug text-[#6B6560]">{st.kind}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mx-auto mt-14 flex max-w-[680px] flex-wrap items-center gap-x-7 gap-y-3 font-mono text-[12px] uppercase tracking-[0.1em] md:mt-20">
          <a
            href="https://www.doctavalley.com.ar"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#12100E] underline decoration-[#12100E]/25 underline-offset-4 transition-colors hover:decoration-[#12100E]"
          >
            {c.cta.visit}
          </a>
          <a
            href="https://x.com/DoctaValley"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#57534E] transition-colors hover:text-[#12100E]"
          >
            {c.cta.x}
          </a>
          <Link href="/" className="text-[#57534E] transition-colors hover:text-[#12100E]">
            ← {c.cta.back}
          </Link>
        </div>
      </article>

      <Footer />
    </main>
  )
}
