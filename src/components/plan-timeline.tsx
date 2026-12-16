"use client"

import { motion, type Variants } from "framer-motion"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"
import { plan } from "@/data/plan"
import { useActiveOnScroll } from "@/lib/use-active-on-scroll"

/**
 * Una sola línea de tiempo, tres zonas: de dónde vengo, dónde estoy, a dónde voy.
 *
 * La continuidad visual es el punto de la página: es lo único que tiene para decir
 * que un artículo no puede — que es la misma línea. Por eso el riel vertical es uno
 * y atraviesa las tres zonas, y lo único que cambia entre ellas es el color del nodo.
 */

const rowVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" as const, delay: Math.min(i, 8) * 0.05 },
  }),
}

/** Un link de hito: interno con el `Link` del locale, externo con `<a rel="noopener">`. */
function MilestoneLink({ href, label }: { href: string; label: string }) {
  const className =
    "font-mono text-[11px] text-[#A8A29E] border border-[#3D3935]/60 rounded-md px-2 py-1 hover:text-[#FB923C] hover:border-[#57534E] transition-colors duration-200"

  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className}>
        {label}
      </Link>
    )
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {label} ↗
    </a>
  )
}

/** El nodo del riel. `accent` marca la zona activa (presente) y la de futuro. */
function Node({
  tone,
  active,
}: {
  tone: "past" | "present" | "future"
  /** El hito que está pasando por el centro de la pantalla. */
  active?: boolean
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute left-0 top-[7px] size-[9px] rounded-full border-2 -translate-x-1/2 transition-all duration-300",
        tone === "past" && "border-[#57534E] bg-[#080706]",
        tone === "present" && "border-[#FB923C] bg-[#FB923C]",
        tone === "future" && "border-[#A3B86C] bg-[#080706]",
        active && "size-[13px] border-[#FB923C] bg-[#FB923C]",
      )}
    />
  )
}

/** El encabezado de zona, sobre el riel. */
function ZoneHeading({
  tone,
  index,
  label,
  title,
}: {
  tone: "past" | "present" | "future"
  index: string
  label: string
  title: string
}) {
  return (
    <div className="relative pl-6 sm:pl-8 pt-12 first:pt-0 pb-6">
      <Node tone={tone} />
      <span className="font-mono text-caption text-[#57534E] uppercase tracking-[0.08em]">
        {index}
      </span>
      <h2 className="font-serif text-[24px] sm:text-[28px] leading-[1.15] tracking-[-0.01em] font-bold text-white mt-1">
        {title}
      </h2>
      <p className="font-mono text-caption text-[#A8A29E] uppercase tracking-[0.08em] mt-2">
        {label}
      </p>
    </div>
  )
}

/**
 * Una tabla de pares etiqueta/valor. Sirve para horas, bloques y métricas.
 *
 * Recibe las claves, no el texto: el orden lo pone `plan.ts` y las tres cadenas de
 * cada fila salen de `Plan.content.<grupo>.<clave>`.
 */
function PlanRows({
  rows,
  group,
  title,
}: {
  rows: string[]
  group: "hours" | "blocks" | "metrics"
  title: string
}) {
  const t = useTranslations("Plan")
  if (rows.length === 0) return null
  return (
    <div className="mt-8">
      <h3 className="font-serif italic text-caption text-[#A8A29E] mb-3">{title}</h3>
      <dl className="rounded-2xl border border-[#3D3935]/60 bg-[#0C0A09] divide-y divide-[#3D3935]/60">
        {rows.map((row) => (
          <div
            key={row}
            className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 px-4 py-3"
          >
            <dt className="font-mono text-[12px] text-[#A8A29E] uppercase tracking-[0.04em] sm:w-[180px] sm:flex-shrink-0">
              {t(`content.${group}.${row}.label`)}
            </dt>
            <dd className="min-w-0 flex-1">
              <span className="text-body-sm text-[#FAFAF9]">
                {t(`content.${group}.${row}.value`)}
              </span>
              {/* La nota es opcional: "Total semanal" no lleva. */}
              {t.has(`content.${group}.${row}.note`) && (
                <span className="block text-body-sm text-[#78716C] mt-0.5">
                  {t(`content.${group}.${row}.note`)}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export function PlanTimeline() {
  const t = useTranslations("Plan")
  const { past, present, future, article } = plan

  // El mismo paso que la sección del plan en la home: baja el scroll y el año que
  // queda en el medio es el que se enciende. El criterio vive en el hook, así que
  // las dos líneas de tiempo se mueven igual.
  const { setItem, isActive } = useActiveOnScroll(past.length)

  return (
    <section className="px-4 lg:px-8 pb-24 max-w-[1080px] mx-auto">
      {/* El riel es uno y atraviesa las tres zonas. */}
      <div className="relative border-l border-[#3D3935]/60 ml-[5px] sm:ml-2 max-w-[720px]">
        {/* ── Zona 1 · De dónde vengo ──────────────────────────────────── */}
        {past.length > 0 && (
          <>
            <ZoneHeading
              tone="past"
              index="01"
              label={t("pastLabel")}
              title={t("pastTitle")}
            />
            <p className="pl-6 sm:pl-8 text-body-sm text-[#78716C] leading-relaxed max-w-[560px] -mt-2 mb-2">
              {t("pastIntro")}
            </p>
            <ol className="list-none">
              {past.map((milestone, i) => {
                const active = isActive(i)
                return (
                <motion.li
                  key={milestone.key}
                  ref={setItem(i)}
                  custom={i}
                  variants={rowVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "0px" }}
                  className="relative pl-6 sm:pl-8 py-4"
                >
                  <Node tone="past" active={active} />
                  {/* Acá el scroll sólo mueve el año y su nodo. El título y la nota
                      quedan siempre al mismo contraste: esta página es un texto que se
                      lee entero, no una sección que se escanea — apagar lo que no está
                      en el centro sería pedirle a la página que se comporte como el
                      resumen de la home.

                      Sin `cn()` a propósito: `text-caption` es un tamaño propio del
                      theme y tailwind-merge no lo reconoce — lo toma por clase de color
                      y lo descarta al ver `text-[#57534E]` al lado, con lo que el año
                      inactivo se quedaba sin tamaño. */}
                  <span
                    className={`block font-mono tabular-nums uppercase leading-none transition-all duration-300 ${
                      active
                        ? "text-[15px] md:text-[17px] tracking-[0.03em] text-[#FB923C]"
                        : "text-[12px] tracking-[0.04em] text-[#57534E]"
                    }`}
                  >
                    {milestone.when}
                  </span>
                  <h3 className="text-body text-[#FAFAF9] mt-1.5 leading-snug">
                    {t(`content.past.${milestone.key}.title`)}
                  </h3>
                  {t.has(`content.past.${milestone.key}.note`) && (
                    <p className="text-body-sm text-[#A8A29E] leading-relaxed mt-1 max-w-[560px]">
                      {t(`content.past.${milestone.key}.note`)}
                    </p>
                  )}
                  {milestone.links && milestone.links.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {milestone.links.map((link) => (
                        <MilestoneLink
                          key={link.href}
                          href={link.href}
                          label={t(`content.past.${milestone.key}.links.${link.key}`)}
                        />
                      ))}
                    </div>
                  )}
                </motion.li>
                )
              })}
            </ol>
          </>
        )}

        {/* ── Zona 2 · Dónde estoy ─────────────────────────────────────── */}
        <ZoneHeading
          tone="present"
          index="02"
          label={t("presentLabel")}
          title={t("presentTitle")}
        />
        <div className="relative pl-6 sm:pl-8 pb-4">
          <span className="font-mono text-caption text-[#FB923C] uppercase tracking-[0.04em]">
            {t("content.present.title")}
          </span>
          <p className="text-body text-[#FAFAF9] leading-relaxed mt-2 max-w-[600px]">
            {t("content.present.convergence")}
          </p>

          <PlanRows rows={present.hours} group="hours" title={t("hoursTitle")} />
          <PlanRows rows={present.blocks} group="blocks" title={t("blocksTitle")} />

          <div className="mt-8">
            <h3 className="font-serif italic text-caption text-[#A8A29E] mb-3">
              {t("loopTitle")}
            </h3>
            <p className="rounded-2xl border border-[#3D3935]/60 bg-[#0C0A09] px-4 py-4 text-body-sm text-[#FAFAF9] leading-relaxed">
              {t("content.present.loop")}
            </p>
          </div>
        </div>

        {/* ── Zona 3 · A dónde voy ─────────────────────────────────────── */}
        <ZoneHeading
          tone="future"
          index="03"
          label={t("futureLabel")}
          title={t("futureTitle")}
        />
        <div className="relative pl-6 sm:pl-8">
          <h3 className="font-serif italic text-caption text-[#A8A29E] mb-3">
            {t("destinationTitle")}
          </h3>
          <p className="font-serif text-[20px] sm:text-[22px] leading-[1.35] text-white max-w-[600px]">
            {t("content.future.destination")}
          </p>

          <div className="mt-8">
            <h3 className="font-serif italic text-caption text-[#A8A29E] mb-3">
              {t("principlesTitle")}
            </h3>
            <ul className="flex flex-col gap-0 rounded-2xl border border-[#3D3935]/60 bg-[#0C0A09] divide-y divide-[#3D3935]/60">
              {future.principles.map((principle) => (
                <li
                  key={principle}
                  className="flex items-baseline gap-3 px-4 py-3 text-body-sm text-[#FAFAF9]"
                >
                  <span aria-hidden="true" className="font-mono text-[#A3B86C] flex-shrink-0">
                    →
                  </span>
                  <span className="min-w-0">{t(`content.principles.${principle}`)}</span>
                </li>
              ))}
            </ul>
          </div>

          <PlanRows rows={future.metrics} group="metrics" title={t("metricsTitle")} />

          <div className="mt-8 rounded-2xl border border-[#3D3935]/60 bg-[#12100E] px-4 py-4">
            <h3 className="font-mono text-caption text-[#A8A29E] uppercase tracking-[0.08em] mb-2">
              {t("caveatTitle")}
            </h3>
            <p className="text-body-sm text-[#A8A29E] leading-relaxed">
              {t("content.future.caveat")}
            </p>
          </div>

          {/* La vuelta al artículo que cuenta el método en largo. */}
          <div className="mt-10">
            <Link
              href={article.href}
              className="group inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.04em] bg-[#FB923C] text-[#080706] px-3 py-2 rounded-md hover:bg-[#E8742A] transition-colors duration-200"
            >
              <span>{t("articleCta")}</span>
              <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                →
              </span>
            </Link>
            <p className="font-mono text-caption text-[#57534E] mt-2">
              {t("content.article.label")}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
