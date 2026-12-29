import type { Metadata } from "next"
import { setRequestLocale } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Link } from "@/i18n/navigation"
import { buildAlternates, metaDescription } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"

type AELocale = "en" | "es"

const GITHUB = "https://github.com/mativallej/ai-expense-tracker-n8n"
const X_POST = "https://x.com/mativallejosdev/status/1979669047622209758"
const VIDEO = "/images/projects/ai-expense-tracker/demo.mp4"

const CONTENT: Record<AELocale, {
  label: string
  tagline: string
  intro: string
  meta: { roleL: string; role: string; yearL: string; year: string; locL: string; loc: string; catL: string; cat: string }
  metrics: { value: string; label: string }[]
  bodyHeading: string
  body: string[]
  videoHeading: string
  cta: { github: string; x: string; back: string }
}> = {
  en: {
    label: "Open-source case study",
    tagline: "AI that turns your bank statements into a finance dashboard — on autopilot.",
    intro:
      "AI Expense Tracker reads your PDF statements and receipts, categorizes every expense with GPT-4o, and fills a Google Sheets dashboard for you. Upload from the web or drop a file in Google Drive — the automation does the rest.",
    meta: { roleL: "Role", role: "Creator", yearL: "Since", year: "2025", locL: "Where", loc: "Open source", catL: "What", cat: "AI finance automation" },
    metrics: [
      { value: "+50", label: "stars" },
      { value: "+8", label: "forks" },
      { value: "+118K", label: "views" },
    ],
    bodyHeading: "What it is",
    body: [
      "Tracking expenses by hand is the reason nobody does it. So I automated the boring part: forward a statement or a receipt and it gets read, categorized and logged — no spreadsheet gymnastics.",
      "Under the hood it's an n8n workflow wired to GPT-4o, a Next.js upload app and Google Sheets. Self-hostable with Docker, open source, and shared publicly so anyone can fork it and run their own.",
    ],
    videoHeading: "The demo",
    cta: { github: "View on GitHub", x: "See the thread on X", back: "Back home" },
  },
  es: {
    label: "Caso de estudio · open source",
    tagline: "IA que convierte tus resúmenes bancarios en un dashboard de finanzas — solo.",
    intro:
      "AI Expense Tracker lee tus PDF de resúmenes y tickets, categoriza cada gasto con GPT-4o y completa un dashboard en Google Sheets por vos. Subís desde la web o dejás el archivo en Google Drive — la automatización hace el resto.",
    meta: { roleL: "Rol", role: "Creador", yearL: "Desde", year: "2025", locL: "Dónde", loc: "Open source", catL: "Qué", cat: "Automatización de finanzas con IA" },
    metrics: [
      { value: "+50", label: "stars" },
      { value: "+8", label: "forks" },
      { value: "+118K", label: "vistas" },
    ],
    bodyHeading: "Qué es",
    body: [
      "Registrar gastos a mano es la razón por la que nadie lo hace. Así que automaticé la parte aburrida: mandás un resumen o un ticket y queda leído, categorizado y cargado — sin pelearte con una planilla.",
      "Por dentro es un workflow de n8n conectado a GPT-4o, una app de subida en Next.js y Google Sheets. Self-hosteable con Docker, open source y publicado para que cualquiera lo forkee y corra el suyo.",
    ],
    videoHeading: "El demo",
    cta: { github: "Ver en GitHub", x: "Ver el hilo en X", back: "Volver al inicio" },
  },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const c = CONTENT[(locale as AELocale)] ?? CONTENT.en
  const title = `AI Expense Tracker — ${c.label}`
  return {
    title,
    description: metaDescription(c.intro),
    alternates: buildAlternates("/case-study/ai-expense-tracker", locale as Locale),
    openGraph: {
      title,
      description: metaDescription(c.intro),
      type: "article",
      url: "https://www.matiasvallejos.com/case-study/ai-expense-tracker",
    },
    twitter: { card: "summary_large_image", title, description: c.intro },
  }
}

export default async function AiExpenseTrackerCaseStudyPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const c = CONTENT[(locale as AELocale)] ?? CONTENT.en

  // Las métricas eran tres cards con borde; como línea son los mismos números.
  const metrics = c.metrics.map((m) => `${m.value} ${m.label}`).join("  ·  ")

  return (
    <main
      data-surface="light"
      className="flex min-h-screen flex-col bg-[#FAFAF9] text-[#12100E]"
    >
      <Navbar />

      {/* Artículo: titular, media, prosa. Sin encabezados de sección. */}
      <article className="mx-auto w-full max-w-[1080px] px-4 lg:px-8">
        <header className="pt-24 md:pt-32">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6560]">
            {c.label}
          </p>
          <h1 className="mt-5 max-w-[900px] text-balance font-serif text-[36px] font-normal leading-[1.06] tracking-[-0.03em] sm:text-[52px] md:text-[62px]">
            {c.tagline}
          </h1>
          <p className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.1em] text-[#57534E]">
            <span className="text-[#12100E]">AI Expense Tracker</span>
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

        <figure className="mt-10 w-full overflow-hidden bg-[#EFEDEA] md:mt-14">
          <video
            src={VIDEO}
            className="h-full w-full object-contain"
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            aria-label={c.videoHeading}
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

        <div className="mx-auto mt-14 flex max-w-[680px] flex-wrap items-center gap-x-7 gap-y-3 font-mono text-[12px] uppercase tracking-[0.1em] md:mt-20">
          <a
            href={GITHUB}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#12100E] underline decoration-[#12100E]/25 underline-offset-4 transition-colors hover:decoration-[#12100E]"
          >
            {c.cta.github}
          </a>
          <a
            href={X_POST}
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
