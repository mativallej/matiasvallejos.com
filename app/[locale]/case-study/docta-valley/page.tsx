import type { Metadata } from "next"
import Image from "next/image"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { FootLink, Reading } from "@/components/reading"
import { Row, Rows } from "@/components/row"
import { buildAlternates, metaDescription } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"
import { JsonLd } from "@/components/json-ld"
import { doctaValleySchema } from "@/lib/schema"
import { MEMBERS, STARTUPS } from "@/data/docta-valley"
import { ArrowOut } from "@/components/arrow-out"

type DVLocale = "en" | "es"

const IMAGES = {
  gallery: [
    "/images/projects/docta-valley/event-001.jpeg",
    "/images/projects/docta-valley/event-002.jpeg",
  ],
}

const CONTENT: Record<DVLocale, {
  label: string
  tagline: string
  intro: string
  meta: { role: string; year: string; loc: string }
  metrics: { value: string; label: string }[]
  body: string[]
  galleryHeading: string
  cta: { visit: string; x: string }
}> = {
  en: {
    label: "Community case study",
    tagline: "The community building Córdoba's tech scene.",
    intro:
      "Docta Valley connects founders, builders and makers across Córdoba, Argentina — a space to share ideas, make real connections, and launch startups from the interior of the country.",
    meta: { role: "Co-Founder", year: "2025", loc: "Córdoba, Argentina" },
    metrics: [
      { value: "+300", label: "builders" },
      { value: "6", label: "events" },
      { value: "11", label: "startups" },
    ],
    body: [
      "Great startups don't come from a single genius — they come from a scene: people who share what they're building, help each other, and raise the bar.",
      "Docta Valley is that scene for Córdoba. We create the space — events, meetups and connections — so founders and builders can spread ideas and launch companies from here, not from somewhere else.",
    ],
    galleryHeading: "The events",
    cta: { visit: "Visit doctavalley.com.ar", x: "Follow on X" },
  },
  es: {
    label: "Caso de estudio · comunidad",
    tagline: "La comunidad que está construyendo la escena tech de Córdoba.",
    intro:
      "Docta Valley conecta a founders, builders y makers de Córdoba, Argentina — un espacio para compartir ideas, generar conexiones reales y lanzar startups desde el interior del país.",
    meta: { role: "Co-Founder", year: "2025", loc: "Córdoba, Argentina" },
    metrics: [
      { value: "+300", label: "builders" },
      { value: "6", label: "eventos" },
      { value: "11", label: "startups" },
    ],
    body: [
      "Las buenas startups no salen de un genio solo — salen de una escena: gente que comparte lo que construye, se ayuda y sube la vara.",
      "Docta Valley es esa escena para Córdoba. Creamos el espacio —eventos, meetups y conexiones— para que founders y builders difundan ideas y lancen empresas desde acá, no desde otro lado.",
    ],
    galleryHeading: "Los eventos",
    cta: { visit: "Visitar doctavalley.com.ar", x: "Seguir en X" },
  },
}

/** Una foto o un logo con el nombre al lado, de a dos por renglón. */
function People({ dir, items }: { dir: string; items: { name: string; line: string; img: string }[] }) {
  const round = dir === "members"
  return (
    <div className="not-prose my-6">
      <ul className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
        {items.map((it) => (
          <li key={it.name} className="flex items-center gap-3">
            <Image
              src={`/images/case-study/docta-valley/${dir}/${it.img}`}
              alt=""
              width={80}
              height={80}
              className={`size-10 shrink-0 ${round ? "rounded-full object-cover" : "rounded-lg object-contain"}`}
            />
            <span className="min-w-0 text-body leading-[1.25]">
              {it.name}
              <span className="mt-0.5 block text-small leading-[1.3] text-[#6B6560]">{it.line}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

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

  const t = await getTranslations("Navbar")

  return (
    <main data-surface="light" className="min-h-screen bg-[#FAFAF9] text-[#12100E]">
      <JsonLd data={doctaValleySchema(c.intro)} />
      <Navbar />

      <Reading
        back={{ href: "/products", label: t("products") }}
        meta={c.meta.year}
        title={c.tagline}
        intro={c.intro}
        line={`${c.meta.role} · ${c.meta.loc}`}
        foot={
          <>
            <FootLink href="https://www.doctavalley.com.ar">{c.cta.visit}</FootLink>
            <FootLink href="https://x.com/DoctaValley">{c.cta.x}</FootLink>
          </>
        }
        body={
          <>
            {c.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <Image
              src={IMAGES.gallery[1]}
              alt={c.galleryHeading}
              width={1600}
              height={900}
              sizes="(max-width: 664px) 100vw, 640px"
              className="aspect-[16/9] w-full rounded-md object-cover"
            />
            <h2 id="miembros">
              <a href="https://www.doctavalley.com.ar/members" target="_blank" rel="noopener noreferrer">
                {locale === "es" ? "Miembros" : "Members"} <ArrowOut />
              </a>
            </h2>
            <People dir="members" items={MEMBERS.map((m) => ({ ...m, line: m.role }))} />
            <h2 id="startups">
              <a href="https://www.doctavalley.com.ar/startups" target="_blank" rel="noopener noreferrer">
                Startups <ArrowOut />
              </a>
            </h2>
            <People dir="startups" items={STARTUPS.map((s) => ({ ...s, line: s.kind }))} />
          </>
        }
      >
        <Image
          src={IMAGES.gallery[0]}
          alt={c.galleryHeading}
          width={1600}
          height={900}
          priority
          sizes="(max-width: 664px) 100vw, 640px"
          className="mt-10 aspect-[16/9] w-full rounded-md object-cover"
        />
        <Rows>
          {c.metrics.map((m) => (
            <Row key={m.label} as="span" name={m.label} value={m.value} />
          ))}
        </Rows>
      </Reading>
    </main>
  )
}
