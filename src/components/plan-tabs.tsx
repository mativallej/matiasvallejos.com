"use client"

import { useTranslations } from "next-intl"
import { InnerNav, useHash } from "@/components/inner-nav"
import { Group, Row, To } from "@/components/row"
import { plan } from "@/data/plan"

/**
 * El plan en tres partes, de a una: de dónde viene, dónde está y a dónde va. Abre en la
 * del medio, que es la que cambia. Cuál se ve lo dice el `#`, igual que en `/blog`, y lo
 * que no se ve va escondido pero en el HTML.
 *
 * `updated` y `warning` llegan resueltos de la página: la antigüedad se calcula en el
 * servidor, donde vive el `revalidate`. Acá haría un mismatch de hidratación.
 */
export function PlanTabs({ updated, warning }: { updated: string; warning?: string }) {
  const t = useTranslations("Plan")
  const { past, present, future, article } = plan

  const tabs = [
    {
      id: "vengo",
      label: t("pastLabel"),
      body: past.map(({ key, when, links = [] }) => (
        <Row key={key} name={t(`content.past.${key}.title`)} value={when}>
          <p>{t(`content.past.${key}.note`)}</p>
          {links.length ? (
            <p className="flex flex-wrap gap-x-5 gap-y-1 pt-2">
              {links.map((link) => (
                <To key={link.href} href={link.href}>
                  {t(`content.past.${key}.links.${link.key}`)}
                </To>
              ))}
            </p>
          ) : null}
        </Row>
      )),
    },
    {
      id: "estoy",
      label: t("presentLabel"),
      body: (
        <>
          <p className="px-3 pt-3 font-serif text-lead tracking-[-0.01em]">{t("content.present.convergence")}</p>
          <Group title={t("hoursTitle")}>
            {present.hours.map((key) => {
              const note = `content.hours.${key}.note`
              const value = t(`content.hours.${key}.value`)
              return <Row key={key} name={t(`content.hours.${key}.label`)} value={t.has(note) ? `${value} · ${t(note)}` : value} />
            })}
          </Group>
          <Group title={t("blocksTitle")}>
            {present.blocks.map((key) => (
              <Row key={key} name={t(`content.blocks.${key}.label`)} value={t(`content.blocks.${key}.value`)}>
                <p>{t(`content.blocks.${key}.note`)}</p>
              </Row>
            ))}
          </Group>
          <Group title={t("loopTitle")}>
            <p className="px-3 pt-2 font-serif text-body">{t("content.present.loop")}</p>
          </Group>
        </>
      ),
    },
    {
      id: "voy",
      label: t("futureLabel"),
      body: (
        <>
          <p className="px-3 pt-3 font-serif text-lead tracking-[-0.01em]">{t("content.future.destination")}</p>
          <Group title={t("principlesTitle")}>
            {future.principles.map((key) => (
              <Row key={key} name={t(`content.principles.${key}`)} />
            ))}
          </Group>
          <Group title={t("metricsTitle")}>
            {future.metrics.map((key) => (
              <Row key={key} name={t(`content.metrics.${key}.label`)} value={t(`content.metrics.${key}.note`)}>
                <p>{t(`content.metrics.${key}.value`)}</p>
              </Row>
            ))}
          </Group>
          {/* La vuelta al artículo que cuenta el método en largo. */}
          <div className="mt-8">
            <Row as="span" href={article.href} name={t("articleCta")} value={<span aria-hidden="true">→</span>} />
          </div>
        </>
      ),
    },
  ]

  const hash = useHash()
  const active = tabs.find((tab) => tab.id === hash)?.id ?? "estoy"

  return (
    <div className="relative">
      <InnerNav label={t("label")} path="/plan" tabs={tabs} active={active}>
        {/* La antigüedad es parte del contenido: va con la navegación, no al final. */}
        <p className="pt-2 text-label text-[#6B6560] lg:pt-4">{updated}</p>
      </InnerNav>
      {warning ? (
        <p role="status" className="mb-6 px-3 text-small text-[#B84D1E]">
          {warning}
        </p>
      ) : null}
      {tabs.map((tab) => (
        <section key={tab.id} id={tab.id} aria-label={tab.label} hidden={tab.id !== active} className="scroll-mt-[100vh]">
          {tab.body}
        </section>
      ))}
    </div>
  )
}
