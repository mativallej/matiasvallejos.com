import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { FootLink, Reading } from "@/components/reading"
import { Row, Rows } from "@/components/row"
import { buildAlternates, metaDescription, shareImage } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"

type AELocale = "en" | "es"

const GITHUB = "https://github.com/mativallej/ai-expense-tracker-n8n"
const X_POST = "https://x.com/mativallejosdev/status/1979669047622209758"
const VIDEO = "/images/projects/ai-expense-tracker/demo.mp4"

const CONTENT: Record<AELocale, {
  label: string
  tagline: string
  intro: string
  meta: { role: string; year: string; loc: string }
  metrics: { value: string; label: string }[]
  body: string[]
  videoHeading: string
  cta: { github: string; x: string }
}> = {
  en: {
    label: "Open-source case study",
    tagline: "AI that turns your bank statements into a finance dashboard — on autopilot.",
    intro:
      "AI Expense Tracker reads your PDF statements and receipts, categorizes every expense with GPT-4o, and fills a Google Sheets dashboard for you. Upload from the web or drop a file in Google Drive — the automation does the rest.",
    meta: { role: "Creator", year: "2025", loc: "Open source" },
    metrics: [
      { value: "+50", label: "stars" },
      { value: "+8", label: "forks" },
      { value: "+118K", label: "views" },
    ],
    body: [
      "Tracking expenses by hand is the reason nobody does it. So I automated the boring part: forward a statement or a receipt and it gets read, categorized and logged — no spreadsheet gymnastics.",
      "Under the hood it's an n8n workflow wired to GPT-4o, a Next.js upload app and Google Sheets. Self-hostable with Docker, open source, and shared publicly so anyone can fork it and run their own.",
    ],
    videoHeading: "The demo",
    cta: { github: "View on GitHub", x: "See the thread on X" },
  },
  es: {
    label: "Caso de estudio · open source",
    tagline: "IA que convierte tus resúmenes bancarios en un dashboard de finanzas — solo.",
    intro:
      "AI Expense Tracker lee tus PDF de resúmenes y tickets, categoriza cada gasto con GPT-4o y completa un dashboard en Google Sheets por vos. Subís desde la web o dejás el archivo en Google Drive — la automatización hace el resto.",
    meta: { role: "Creador", year: "2025", loc: "Open source" },
    metrics: [
      { value: "+50", label: "stars" },
      { value: "+8", label: "forks" },
      { value: "+118K", label: "vistas" },
    ],
    body: [
      "Registrar gastos a mano es la razón por la que nadie lo hace. Así que automaticé la parte aburrida: mandás un resumen o un ticket y queda leído, categorizado y cargado — sin pelearte con una planilla.",
      "Por dentro es un workflow de n8n conectado a GPT-4o, una app de subida en Next.js y Google Sheets. Self-hosteable con Docker, open source y publicado para que cualquiera lo forkee y corra el suyo.",
    ],
    videoHeading: "El demo",
    cta: { github: "Ver en GitHub", x: "Ver el hilo en X" },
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
      images: [shareImage(locale as Locale, title)],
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

  const t = await getTranslations("Navbar")

  return (
    <main data-surface="light" className="min-h-screen bg-[#FAFAF9] text-[#12100E]">
      <Navbar />

      <Reading
        back={{ href: "/products", label: t("products") }}
        meta={c.meta.year}
        title={c.tagline}
        intro={c.intro}
        line={`${c.meta.role} · ${c.meta.loc}`}
        foot={
          <>
            <FootLink href={GITHUB}>{c.cta.github}</FootLink>
            <FootLink href={X_POST}>{c.cta.x}</FootLink>
          </>
        }
        body={c.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      >
        <video
          src={VIDEO}
          className="mt-10 w-full rounded-md bg-[#EFEDEA]"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-label={c.videoHeading}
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
