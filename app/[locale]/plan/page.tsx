import type { Metadata } from "next"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"
import { Footer } from "@/components/footer"
import { Mantra } from "@/components/mantra"
import { PlanTimeline } from "@/components/plan-timeline"
import { PlanUpdatedAt } from "@/components/plan-updated-at"
import { JsonLd } from "@/components/json-ld"
import { plan } from "@/data/plan"
import { formatUpdatedAt, planFreshness } from "@/lib/plan"
import { breadcrumbSchema } from "@/lib/schema"
import { buildAlternates, buildBreadcrumbs, metaDescription } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"

/**
 * Recalcular una vez por día sin requerir deploy.
 *
 * La página es estática, así que sin esto "hoy" se congela en el momento del build
 * y el aviso de antigüedad nunca avanzaría si el sitio no se deploya en meses.
 */
export const revalidate = 86400

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const isEs = locale === "es"
  return {
    title: "Plan",
    description: metaDescription(isEs
      ? "El plan de convergencia que estoy corriendo: las horas, los bloques, el loop de 30 días, los principios con los que decido qué entra y cómo me mido. Publicado mientras corre, no cuando termine."
      : "The convergence plan I'm running right now: the hours, the blocks, the 30-day loop, the principles behind what gets in, and how I measure it. Published while it runs, not once it's done."),
    alternates: buildAlternates("/plan", locale as Locale),
  }
}

export default async function PlanPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations("Plan")

  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [{ key: "plan", path: "/plan" }]),
  )

  // El tramo de antigüedad se calcula acá, en el server, porque es donde vive el
  // `revalidate`. Pasarlo ya resuelto evita el mismatch de hidratación.
  const freshness = planFreshness(plan.updatedAt)

  return (
    <main className="min-h-screen bg-[#080706]">
      <JsonLd data={breadcrumbs} />
      <Navbar />
      <PageHeader
        label={t("label")}
        title={t("title")}
        titleAccent={t("titleAccent")}
        description={t("description")}
        meta={
          // Mismo par que los otros hero: contacto como accion principal, y el
          // about como la secundaria para el que todavia no sabe quien escribe esto.
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <Link
              href="/#contact"
              className="group inline-flex items-center gap-2 rounded-full border border-[#FB923C]/40 bg-[#FB923C]/[0.07] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#FB923C] transition-colors duration-200 hover:border-[#FB923C] hover:bg-[#FB923C]/[0.12]"
            >
              {t("contactCta")}
              <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
                →
              </span>
            </Link>
            <Link
              href="/about"
              className="group inline-flex items-center gap-2 rounded-full border border-[#3D3935]/60 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E] transition-colors duration-200 hover:border-[#57534E] hover:text-white"
            >
              {t("aboutCta")}
              <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">
                →
              </span>
            </Link>
          </div>
        }
      />

      {/* La fecha va arriba, antes de la línea de tiempo: la antigüedad es parte
          del contenido y no se gana leyéndola al final. */}
      <div className="px-4 lg:px-8 pb-10 max-w-[1080px] mx-auto">
        <PlanUpdatedAt
          level={freshness.level}
          dateLabel={t("updated", { date: formatUpdatedAt(plan.updatedAt, locale) })}
          agoLabel={t("staleAgo", { months: freshness.months })}
          warning={t("outdatedWarning")}
        />
      </div>

      <PlanTimeline />
      <Mantra />
      <Footer />
    </main>
  )
}
