/** Lo que se lee va en los dos idiomas. */
export type Localized = { en: string; es: string }

export const localized = (text: Localized, locale: string) => (locale === "es" ? text.es : text.en)

export interface Product {
  id: number
  title: string
  subtitle: Localized
  logo?: string
  emoji?: string
  logoBg?: string
  slug: string
  description: Localized
  tags: string[]
  link: string
  github?: string
  video?: string
  videoFit?: "cover" | "contain"
  imagesFit?: "cover" | "contain"
  image?: string
  images?: string[]
  caseStudy?: string
  date: string
  metrics?: { value: string; label: Localized }[]
  instagram?: string
  tiktok?: string
  twitter?: string
  linkedin?: string
}

export const products: Product[] = [
  {
    id: 1,
    title: "Tegu",
    subtitle: { en: "AI home services marketplace", es: "Marketplace de servicios para el hogar con IA" },
    logo: "/images/projects/tegu/logo-green.webp",
    logoBg: "#4F9A69",
    slug: "tegu",
    caseStudy: "/case-study/tegu",
    description: {
      en: "Marketplace connecting homeowners with verified professionals for home services in Argentina. AI-powered matching and WhatsApp integration. Free for clients, with a pay-per-lead model for pros.",
      es: "Marketplace que conecta hogares con profesionales verificados para servicios del hogar en Argentina. Matching con IA e integración con WhatsApp. Gratis para el cliente, con un modelo pay-per-lead para los profesionales.",
    },
    tags: ["Marketplace", "Homeservices", "Mobile", "Web", "AI", "WhatsApp"],
    link: "https://tegu.ar",
    images: [
      "/images/projects/tegu/mock-assistant.webp",
      "/images/projects/tegu/mock-client.webp",
      "/images/projects/tegu/mock-map.webp",
      "/images/projects/tegu/mock-pro.webp",
    ],
    imagesFit: "contain",
    date: "2026",
    instagram: "https://instagram.com/tegu_app",
    tiktok: "https://tiktok.com/@tegu_app",
    twitter: "https://x.com/tegu_app",
    linkedin: "https://linkedin.com/company/teguapp",
    metrics: [
      // Los 7 pros y los 50 de la waitlist eran del prelanzamiento. El numero
      // vivo es el mismo que sirven el hero y la card de Tegu updates.
      { value: "5.020", label: { en: "users", es: "usuarios" } },
    ],
  },
  {
    id: 2,
    title: "Docta Valley",
    subtitle: { en: "Tech community in Córdoba", es: "Comunidad tech de Córdoba" },
    logo: "/images/projects/docta-valley/logo.jpg",
    logoBg: "#F5E6B0",
    slug: "docta-valley",
    caseStudy: "/case-study/docta-valley",
    description: {
      en: "Community connecting tech founders and builders in Córdoba. We create the space to spread ideas, make connections, and launch Córdoba-based startups.",
      es: "Comunidad que conecta a founders y builders tech de Córdoba. Creamos el espacio para difundir ideas, generar conexiones y lanzar startups desde acá.",
    },
    tags: ["Community", "Startups", "Networking", "Córdoba"],
    link: "https://www.doctavalley.com.ar",
    github: "https://github.com/mativallej/docta-valley",
    images: ["/images/projects/docta-valley/event-001.jpeg", "/images/projects/docta-valley/event-002.jpeg"],
    date: "2025",
    metrics: [
      { value: "+300", label: { en: "people", es: "personas" } },
      { value: "6", label: { en: "events", es: "eventos" } },
      { value: "11", label: { en: "startups", es: "startups" } },
    ],
    twitter: "https://x.com/DoctaValley",
  },
  {
    id: 3,
    title: "AI Expense Tracker",
    subtitle: { en: "Smart personal finance tracking", es: "Tus gastos, ordenados con IA" },
    emoji: "💸",
    logoBg: "#1C1917",
    slug: "ai-expense-tracker",
    caseStudy: "/case-study/ai-expense-tracker",
    description: {
      en: "Open-source automation that processes bank statements and receipts with GPT-4o, categorizes expenses, and populates Google Sheets dashboards. Upload via web or Google Drive.",
      es: "Automatización open source que lee resúmenes bancarios y tickets con GPT-4o, categoriza cada gasto y completa un dashboard en Google Sheets. Se sube desde la web o desde Google Drive.",
    },
    tags: ["n8n", "OpenAI", "Next.js", "Google Sheets", "Docker"],
    link: "https://x.com/mativallejosdev/status/1979669047622209758",
    github: "https://github.com/mativallej/ai-expense-tracker-n8n",
    video: "/images/projects/ai-expense-tracker/demo.mp4",
    videoFit: "contain",
    date: "2025",
    metrics: [
      { value: "+50", label: { en: "stars", es: "stars" } },
      { value: "+8", label: { en: "forks", es: "forks" } },
      { value: "+118K", label: { en: "views", es: "vistas" } },
    ],
  },
]
