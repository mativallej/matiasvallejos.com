import type { Metadata } from "next"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { PlanTabs } from "@/components/plan-tabs"
import { Messages } from "@/components/messages"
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
    <main data-surface="light" className="min-h-screen bg-[#FAFAF9] text-[#12100E]">
      <JsonLd data={breadcrumbs} />
      <Navbar />
      <h1 className="sr-only">
        {t("title")} {t("titleAccent")}
      </h1>

      <div className="mx-auto max-w-[760px] px-3 pb-40 pt-8 md:pt-[14vh]">
        <Messages also={["Plan"]}>
          <PlanTabs
            updated={[
              t("updated", { date: formatUpdatedAt(plan.updatedAt, locale) }),
              freshness.level !== "fresh" ? t("staleAgo", { months: freshness.months }) : "",
            ]
              .filter(Boolean)
              .join(" · ")}
            warning={freshness.level === "outdated" ? t("outdatedWarning") : undefined}
          />
        </Messages>
      </div>
    </main>
  )
}
