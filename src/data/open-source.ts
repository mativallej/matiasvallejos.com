import type { Localized } from "@/data/products"

export interface OpenSource {
  title: string
  what: Localized
  href: string
  /** Cuándo se creó el repo. */
  date: string
}

/** Lo que cualquiera puede usar y modificar: sólo entra lo que tiene licencia. De lo último a lo primero. */
export const openSource: OpenSource[] = [
  {
    title: "building-in-public-template",
    what: { en: "Next.js template to build in public, with Claude Code skills", es: "Template de Next.js para construir en público, con skills de Claude Code" },
    href: "https://github.com/mativallej/building-in-public-template",
    date: "2026-07-21",
  },
  {
    title: "shipstats",
    what: { en: "Weekly metrics → brand poster for X", es: "Las métricas de la semana → un póster para X" },
    href: "https://github.com/mativallej/shipstats",
    date: "2026-05-12",
  },
  {
    title: "incident-ops",
    what: { en: "Incident-ops toolkit", es: "Toolkit para incidentes" },
    href: "https://github.com/mativallej/incident-ops",
    date: "2026-01-07",
  },
  {
    title: "ai-expense-tracker",
    what: { en: "Statements and receipts → a dashboard in Google Sheets", es: "Resúmenes y tickets → un dashboard en Google Sheets" },
    href: "https://github.com/mativallej/ai-expense-tracker-n8n",
    date: "2025-10-18",
  },
]
