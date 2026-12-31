import type { ReactNode } from "react"
import type { Metadata } from "next"
import Image from "next/image"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { Group, LINK, Row, Rows, To } from "@/components/row"
import { Link } from "@/i18n/navigation"
import { JsonLd } from "@/components/json-ld"
import { breadcrumbSchema } from "@/lib/schema"
import { plan } from "@/data/plan"
import { buildAlternates, buildBreadcrumbs } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const isEs = locale === "es"
  return {
    // `absolute` saltea el template del layout, que agregaria " · Matias Vallejos"
    // y dejaria el nombre dos veces. Va primero el nombre porque esta es la pagina
    // de la entidad: media con 157 impresiones y 0,64% de CTR con el title anterior
    // ("About · Matias Vallejos"), que enterraba el nombre al final.
    // docs/seo/ANTIPATRONES.md#b5
    title: {
      absolute: isEs
        ? "Matias Vallejos — quién soy y cómo trabajo"
        : "Matias Vallejos — who I am and how I work",
    },
    description: isEs
      ? "Matías Vallejos — Founder de Tegu y co-founder de Docta Valley. Builder, emprendedor y escritor desde Córdoba, Argentina."
      : "Matias Vallejos — Founder of Tegu and co-founder of Docta Valley. Builder, entrepreneur and writer from Córdoba, Argentina.",
    alternates: buildAlternates("/about", locale as Locale),
  }
}

const CHAPTERS = [
  "futbol",
  "carrera",
  "codigo",
  "libre",
  "dejar",
  "trabajo",
  "commit",
  "tegu",
  "telegrama",
  "hoy",
] as const

/**
 * El artículo que cuenta ese capítulo en largo. Sólo los que existen: un capítulo
 * sin pieza escrita no lleva link, no se le inventa uno.
 */
const CHAPTER_LINK: Partial<Record<(typeof CHAPTERS)[number], string>> = {
  futbol: "/todo-es-imposible-hasta-que-salis-y-jugas",
  libre: "/como-cambiar-de-carrera-cuando-sentis-que-ya-es-tarde",
  tegu: "/un-equipo-no-se-busca",
  telegrama: "/quien-me-manda-a-hacer-un-marketplace",
  hoy: "/mi-guia-para-hacer-crecer-un-marketplace-sin-inversion-externa",
}

/** Los destinos que viajan dentro del texto, en vez de una fila de botones. */
const to = (href: string) =>
  function Tag(chunks: ReactNode) {
    const Tag = href.startsWith("/") ? Link : "a"
    return (
      <Tag href={href} className={LINK} {...(href.startsWith("https") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {chunks}
      </Tag>
    )
  }
const TAGS = {
  tegu: to("https://tegu.ar"),
  docta: to("https://www.doctavalley.com.ar"),
  x: to("https://x.com/mativallej_"),
  github: to("/open-source"),
  blog: to("/blog"),
  mail: to("mailto:mativallej@outlook.com"),
}

/**
 * /about en la misma columna que un artículo: la frase con la foto al lado, el texto que
 * escribió Matías, la historia en renglones que se abren y la línea con la que cierra.
 *
 * El cuerpo es `About.bio`: su propio about, el más actualizado que tiene. Los renglones
 * cerrados siguen en el HTML.
 */
export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations("About")
  const tHero = await getTranslations("Hero")
  const tStory = await getTranslations("AboutStory")

  const breadcrumbs = breadcrumbSchema(
    buildBreadcrumbs(locale as Locale, [{ key: "about", path: "/about" }]),
  )

  return (
    <main data-surface="light" className="min-h-screen bg-[#FAFAF9] text-[#12100E]">
      <JsonLd data={breadcrumbs} />
      <Navbar />

      <article className="mx-auto max-w-[664px] px-6 pb-40 pt-8 md:px-3 md:pt-[14vh]">
        <header className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
          <h1 className="text-balance font-serif text-title font-normal tracking-[-0.025em]">
            {tHero("identityShort")} <span className="text-[#6B6560]">{tHero("identityShortTail")}</span>
          </h1>
          {/* El original es una vertical de celular: el recorte se queda con la cara. */}
          <Image
            src="/images/me-about.webp"
            alt="Matias Vallejos"
            width={1179}
            height={2096}
            priority
            sizes="(max-width: 640px) 160px, 220px"
            className="order-first aspect-[4/5] w-40 shrink-0 rounded-md object-cover object-[0_38%] sm:order-none sm:w-[220px]"
          />
        </header>

        <div className="mt-12 flex flex-col gap-6 text-body text-[#44403C]">
          {(["p1", "p2", "p3", "p4"] as const).map((key) => (
            <p key={key}>{t.rich(`bio.${key}`, TAGS)}</p>
          ))}
        </div>

        <Rows>
          <Group title={tStory("label")}>
            {CHAPTERS.map((key) => {
              const href = CHAPTER_LINK[key]
              return (
                <Row key={key} name={tStory(`chapters.${key}.title`)} value={tStory(`chapters.${key}.when`)}>
                  <p>{tStory(`chapters.${key}.note`)}</p>
                  {href ? (
                    <p className="pt-2">
                      <To href={href}>{tStory(`chapters.${key}.link`)}</To>
                    </p>
                  ) : null}
                </Row>
              )
            })}
          </Group>
          <div className="mt-8">
            <Row as="span" href="/plan" name={tStory("planCta")} value={<span aria-hidden="true">→</span>} />
            <Row as="span" href={plan.article.href} name={tStory("methodCta")} value={<span aria-hidden="true">→</span>} />
          </div>
        </Rows>

        <p className="mt-20 text-balance font-serif text-lead tracking-[-0.01em]">{t("closer")}</p>
        <p aria-hidden="true" className="mt-10 w-fit origin-left -rotate-[4deg] text-sign font-semibold [font-family:var(--font-hand),cursive]">
          Matias Vallejos
        </p>
      </article>
    </main>
  )
}
