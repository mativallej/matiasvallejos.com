import type { Metadata } from "next"
import Image from "next/image"
import { setRequestLocale } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Link } from "@/i18n/navigation"
import { buildAlternates, metaDescription } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"
import { teguCase, caseImages, type CaseLocale } from "@/data/tegu-case-study"
import { press, type PressItem } from "@/data/press"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const c = teguCase[(locale as CaseLocale)] ?? teguCase.en
  const title = `Tegu — ${c.label}`
  return {
    title,
    description: metaDescription(c.intro),
    alternates: buildAlternates("/case-study/tegu", locale as Locale),
    openGraph: {
      title,
      description: metaDescription(c.intro),
      type: "article",
      url: "https://www.matiasvallejos.com/case-study/tegu",
      images: ["https://www.matiasvallejos.com/images/case-study/tegu/recap.jpg"],
    },
    twitter: { card: "summary_large_image", title, description: c.intro },
  }
}

/**
 * Todos los medios que cubrieron Tegu y tienen logo, derivados de la misma
 * fuente que usa la home. Hardcodear la lista acá la dejaba desincronizada.
 */
const PRESS_LOGOS = press
  .filter((item): item is PressItem & { logo: string } =>
    item.product === "Tegu" && typeof item.logo === "string",
  )
  .filter((item, i, all) => all.findIndex((x) => x.outlet === item.outlet) === i)

/** Líneas sueltas, no cards: en un artículo el título y el texto alcanzan. */
function Lines({ items }: { items: { title: string; text: string }[] }) {
  return (
    <ul className="flex flex-col gap-4">
      {items.map((it) => (
        <li key={it.title} className="text-[17px] leading-[1.75] text-[#44403C]">
          <span className="text-[#12100E]">{it.title}</span> — {it.text}
        </li>
      ))}
    </ul>
  )
}

const PROSE = "mx-auto flex max-w-[680px] flex-col gap-6"

export default async function TeguCaseStudyPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const c = teguCase[(locale as CaseLocale)] ?? teguCase.en

  const metrics = c.outcomes.map((m) => `${m.value} ${m.label}`).join("  ·  ")

  return (
    <main
      data-surface="light"
      className="flex min-h-screen flex-col bg-[#FAFAF9] text-[#12100E]"
    >
      <Navbar />

      {/* Un artículo corrido. Fuera: la galería de tracción, el banner de cita,
          la prensa y el equipo. Sin encabezados de sección ni cards. */}
      <article className="mx-auto w-full max-w-[1080px] px-4 lg:px-8">
        <header className="pt-24 md:pt-32">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6B6560]">
            {c.label}
          </p>
          <h1 className="mt-5 max-w-[900px] text-balance font-serif text-[36px] font-normal leading-[1.06] tracking-[-0.03em] sm:text-[52px] md:text-[62px]">
            {c.tagline}
          </h1>
          <p className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.1em] text-[#57534E]">
            <span className="text-[#12100E]">Tegu</span>
            <span aria-hidden="true" className="text-[#A8A29E]">·</span>
            <span>{c.meta.category}</span>
            <span aria-hidden="true" className="text-[#A8A29E]">·</span>
            <span>{c.meta.role}</span>
            <span aria-hidden="true" className="text-[#A8A29E]">·</span>
            <span>{c.meta.year}</span>
            <span aria-hidden="true" className="text-[#A8A29E]">·</span>
            <span>{c.meta.location}</span>
          </p>
        </header>

        {/* Las capturas de la app. Antes acá iba el recap del dashboard, que
            quedó viejo; recap.jpg sigue siendo la imagen de OG. */}
        <div className="mt-10 grid grid-cols-3 gap-2 md:mt-14 md:gap-3">
          {[
            { src: "/images/case-study/tegu/app-home.png", alt: "Tegu — inicio" },
            { src: "/images/case-study/tegu/app-discover.png", alt: "Tegu — descubrir" },
            { src: "/images/case-study/tegu/app-chat.png", alt: "Tegu — chat" },
          ].map((shot, i) => (
            <div
              key={shot.src}
              className="relative aspect-[1206/2622] overflow-hidden bg-[#EFEDEA]"
            >
              <Image
                src={shot.src}
                alt={shot.alt}
                fill
                priority={i === 0}
                sizes="(max-width: 768px) 33vw, 360px"
                className="object-contain"
              />
            </div>
          ))}
        </div>

        <div className={`${PROSE} mt-14 md:mt-20`}>
          <p className="text-[20px] leading-[1.55] tracking-[-0.01em] text-[#12100E] md:text-[23px]">
            {c.intro}
          </p>
          {c.problem.paragraphs.map((t, i) => (
            <p key={i} className="text-[17px] leading-[1.75] text-[#44403C]">{t}</p>
          ))}
        </div>

        <div className={`${PROSE} mt-14 md:mt-20`}>
          {c.approach.paragraphs.map((t, i) => (
            <p key={i} className="text-[17px] leading-[1.75] text-[#44403C]">{t}</p>
          ))}
          <Lines items={c.approach.rules} />
          <p className="text-[17px] leading-[1.75] text-[#44403C]">{c.product.intro}</p>
          <Lines items={c.product.items} />
          <p className="text-[17px] leading-[1.75] text-[#44403C]">{c.installments.text}</p>
        </div>

        <div className={`${PROSE} mt-14 md:mt-20`}>
          {c.identity.paragraphs.map((t, i) => (
            <p key={i} className="text-[17px] leading-[1.75] text-[#44403C]">{t}</p>
          ))}
        </div>

        <div className="mt-12 grid gap-3 sm:grid-cols-2 md:mt-16">
          {[
            { img: caseImages.identityBefore, label: c.identity.beforeLabel },
            { img: caseImages.identityAfter, label: c.identity.afterLabel },
          ].map((it) => (
            <figure key={it.label}>
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFEDEA]">
                <Image src={it.img} alt={it.label} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-contain p-6" />
              </div>
              <figcaption className="mt-3 font-mono text-[11px] uppercase tracking-[0.1em] text-[#6B6560]">
                {it.label}
              </figcaption>
            </figure>
          ))}
        </div>

        <div className={`${PROSE} mt-14 md:mt-20`}>
          <ul className="flex flex-col gap-4">
            {c.timeline.items.map((it) => (
              <li key={it.period + it.title} className="text-[17px] leading-[1.75] text-[#44403C]">
                <span className="font-mono text-[12px] uppercase tracking-[0.1em] text-[#6B6560]">{it.period}</span>
                {" — "}
                <span className="text-[#12100E]">{it.title}</span> {it.text}
              </li>
            ))}
          </ul>

          <p className="text-[17px] leading-[1.75] text-[#44403C]">{c.model.intro}</p>
          <ul className="flex flex-col gap-4">
            {c.model.rows.map((r) => (
              <li key={r.label} className="text-[17px] leading-[1.75] text-[#44403C]">
                <span className="text-[#12100E]">{r.label}: {r.value}</span> — {r.detail}
              </li>
            ))}
          </ul>

          <p className="text-[17px] leading-[1.75] text-[#44403C]">{c.trust.intro}</p>
          <ul className="flex flex-col gap-3">
            {c.trust.items.map((it) => (
              <li key={it.label} className="text-[17px] leading-[1.75] text-[#44403C]">
                <a
                  href={it.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#12100E] underline decoration-[#12100E]/25 underline-offset-4 transition-colors hover:decoration-[#12100E]"
                >
                  {it.label}
                </a>{" "}
                — {it.description}
              </li>
            ))}
          </ul>

          <Lines items={c.next.items} />

          <p className="mt-2 font-mono text-[12px] uppercase tracking-[0.1em] text-[#57534E]">
            {metrics}
          </p>
          <p className="font-mono text-[11px] text-[#6B6560]">{c.outcomesNote}</p>
        </div>

        {/* La prensa: el video y los medios que levantaron la historia. El
            iframe va `lazy` y sin cookies para no cargar YouTube de entrada. */}
        <div className="mx-auto mt-16 max-w-[680px] md:mt-24">
          <h2 className="max-w-[420px] font-serif text-[22px] leading-[1.2] tracking-[-0.02em] text-[#12100E] md:text-[26px]">
            {c.press.heading}
          </h2>
          <p className="mt-3 text-[15px] leading-[1.7] text-[#57534E]">{c.press.note}</p>

          <div className="relative mt-7 aspect-video w-full overflow-hidden bg-[#EFEDEA]">
            <iframe
              src="https://www.youtube-nocookie.com/embed/jFPcWeCweac?rel=0"
              title="Innovación cordobesa: así funciona TEGU"
              loading="lazy"
              allow="accelerometer; clipboard-write; encrypted-media; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 h-full w-full"
            />
          </div>

          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {PRESS_LOGOS.map((o) => (
              <li key={o.outlet}>
                <a
                  href={o.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={o.outlet}
                  className="flex h-20 items-center justify-center bg-[#EFEDEA] px-4 transition-colors duration-200 hover:bg-[#E7E4E0] md:h-24"
                >
                  <span className="relative h-8 w-full md:h-10">
                    <Image src={o.logo} alt={o.outlet} fill sizes="200px" className="object-contain" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="mx-auto mt-14 flex max-w-[680px] flex-wrap items-center gap-x-7 gap-y-3 font-mono text-[12px] uppercase tracking-[0.1em] md:mt-20">
          <a
            href="https://tegu.ar"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#12100E] underline decoration-[#12100E]/25 underline-offset-4 transition-colors hover:decoration-[#12100E]"
          >
            {c.cta.visit}
          </a>
          <a
            href="https://tegu.ar/building-in-public"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#57534E] transition-colors hover:text-[#12100E]"
          >
            {c.cta.bip}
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
