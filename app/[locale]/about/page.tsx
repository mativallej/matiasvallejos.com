import type { Metadata } from "next"
import Image from "next/image"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { PlanSection } from "@/components/plan-section"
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

const LINK =
  "text-[#12100E] underline decoration-1 underline-offset-4 decoration-[#A8A29E] transition-colors duration-200 hover:decoration-[#12100E]"

const MAIL = "mativallej@outlook.com"

/**
 * /about, leído como un artículo y no como una ficha.
 *
 * Antes eran cuatro piezas montadas —`AboutIntro` con la credencial y el toggle
 * de la versión larga, `WhatIDo` con cuatro cards de dibujitos, `AboutTimeline`
 * con su riel vertical—, cada una con su encabezado y su caja. Acá es el
 * titular con la foto al lado, el texto que escribió Matías y la historia en
 * una cronología de fechas al margen.
 *
 * El cuerpo es `About.bio`: su propio about, el más actualizado que tiene. Los
 * fundamentos (builder / emprendedor / escritor) y las cuatro cards de
 * `WhatIDo` quedaron afuera porque decían lo mismo que esos cuatro párrafos,
 * dos y tres veces.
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

  /** Los destinos que viajan dentro del texto, en vez de una fila de botones. */
  const tags = {
    tegu: (chunks: React.ReactNode) => (
      <a href="https://tegu.ar" target="_blank" rel="noopener noreferrer" className={LINK}>
        {chunks}
      </a>
    ),
    docta: (chunks: React.ReactNode) => (
      <a
        href="https://www.doctavalley.com.ar"
        target="_blank"
        rel="noopener noreferrer"
        className={LINK}
      >
        {chunks}
      </a>
    ),
    x: (chunks: React.ReactNode) => (
      <a
        href="https://x.com/mativallej_"
        target="_blank"
        rel="noopener noreferrer"
        className={LINK}
      >
        {chunks}
      </a>
    ),
    github: (chunks: React.ReactNode) => (
      <a
        href="https://github.com/mativallej"
        target="_blank"
        rel="noopener noreferrer"
        className={LINK}
      >
        {chunks}
      </a>
    ),
    blog: (chunks: React.ReactNode) => (
      <Link href="/blog" className={LINK}>
        {chunks}
      </Link>
    ),
    mail: (chunks: React.ReactNode) => (
      <a href={`mailto:${MAIL}`} className={LINK}>
        {chunks}
      </a>
    ),
  }

  return (
    <main
      data-surface="light"
      className="flex min-h-screen flex-col bg-[#FAFAF9] text-[#12100E]"
    >
      <JsonLd data={breadcrumbs} />
      <Navbar />

      <article className="mx-auto w-full max-w-[1080px] px-4 lg:px-8">
        <header className="pt-24 md:pt-32 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-end lg:gap-16">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6560]">
              {t("label")}
            </p>
            <h1 className="mt-6 max-w-[15ch] text-balance font-serif text-[clamp(38px,6.2vw,74px)] font-normal leading-[1.03] tracking-[-0.035em]">
              {tHero("identityShort")}{" "}
              <span className="text-[#6B6560]">{tHero("identityShortTail")}</span>
            </h1>
          </div>

          {/* El original es 1179×2096: a 3/4 el recorte se corre hacia arriba
              para no cortarle la cara. */}
          <figure className="relative mt-12 aspect-[3/4] w-full max-w-[420px] overflow-hidden bg-[#EFEDEA] lg:mt-0 lg:max-w-none">
            <Image
              src="/images/me-about.webp"
              alt="Matias Vallejos"
              fill
              priority
              sizes="(max-width: 1024px) 420px, 380px"
              className="object-cover object-[50%_32%]"
            />
          </figure>
        </header>

        <div className="mt-16 flex max-w-[680px] flex-col gap-6 md:mt-24">
          {(["p1", "p2", "p3", "p4"] as const).map((key) => (
            <p key={key} className="text-[17px] leading-[1.75] text-[#44403C]">
              {t.rich(`bio.${key}`, tags)}
            </p>
          ))}
        </div>

      </article>

      {/* La historia usa la misma línea de tiempo que el plan de la home: el
          riel que se enciende con el scroll y el año que crece al pasar por el
          medio. Es el mismo tipo de contenido, así que es la misma pieza. */}
      <PlanSection
        id="historia"
        heading={tStory("label")}
        intro={tStory("intro")}
        caption={null}
        cta={null}
        milestones={CHAPTERS.map((key) => ({
          when: tStory(`chapters.${key}.when`),
          title: tStory(`chapters.${key}.title`),
          note: tStory(`chapters.${key}.note`),
          href: CHAPTER_LINK[key],
          linkLabel: CHAPTER_LINK[key] ? tStory(`chapters.${key}.link`) : undefined,
        }))}
      />

      <div className="mx-auto w-full max-w-[1080px] px-4 lg:px-8">
        <p className="flex flex-wrap gap-x-8 gap-y-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6560]">
          <Link href="/plan" className="transition-colors duration-200 hover:text-[#12100E]">
            {tStory("planCta")} <span aria-hidden="true">→</span>
          </Link>
          <Link
            href={plan.article.href}
            className="transition-colors duration-200 hover:text-[#12100E]"
          >
            {tStory("methodCta")} <span aria-hidden="true">→</span>
          </Link>
        </p>

        {/* Cierra con la línea con la que él cierra. */}
        <p className="mt-24 max-w-[16ch] text-balance font-serif text-[clamp(28px,4.2vw,46px)] leading-[1.08] tracking-[-0.03em] text-[#12100E] md:mt-32">
          {t("closer")}
        </p>
      </div>

      <div className="mt-24 md:mt-32">
        <Footer />
      </div>
    </main>
  )
}
