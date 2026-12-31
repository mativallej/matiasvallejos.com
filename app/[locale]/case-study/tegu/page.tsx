import type { ReactNode } from "react"
import type { Metadata } from "next"
import Image from "next/image"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { PostToc } from "@/components/post-toc"
import { FootLink, Reading } from "@/components/reading"
import { Row, Rows } from "@/components/row"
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

const SHOTS = [
  { src: "/images/case-study/tegu/app-home.png", alt: "Tegu — inicio" },
  { src: "/images/case-study/tegu/app-discover.png", alt: "Tegu — descubrir" },
  { src: "/images/case-study/tegu/app-chat.png", alt: "Tegu — chat" },
]

/** Un renglón que se abre por cada cosa: el título a la vista y el detalle adentro. */
function Details({ items }: { items: { title: string; text: string; value?: string }[] }) {
  return (
    <Rows className="my-6">
      {items.map((it) => (
        <Row key={it.title} as="span" name={it.title} value={it.value}>
          <p>{it.text}</p>
        </Row>
      ))}
    </Rows>
  )
}

/** Una parte del caso, con la misma forma que un artículo: subtítulo con ancla y prosa. */
function Part({ id, heading, paragraphs = [], children }: { id: string; heading: string; paragraphs?: string[]; children?: ReactNode }) {
  return (
    <>
      <h2 id={id}>{heading}</h2>
      {paragraphs.map((text) => (
        <p key={text}>{text}</p>
      ))}
      {children}
    </>
  )
}

export default async function TeguCaseStudyPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const c = teguCase[(locale as CaseLocale)] ?? teguCase.en
  const t = await getTranslations("Navbar")
  const tPost = await getTranslations("BlogPost")

  return (
    <main data-surface="light" className="min-h-screen bg-[#FAFAF9] text-[#12100E]">
      <Navbar />

      <Reading
        back={{ href: "/products", label: t("products") }}
        meta={c.meta.year}
        title={c.tagline}
        intro={c.intro}
        line={`${c.meta.role} · ${c.meta.location}`}
        aside={<PostToc label={tPost("toc")} />}
        foot={
          <>
            <FootLink href="https://tegu.ar">{c.cta.visit}</FootLink>
            <FootLink href="https://tegu.ar/building-in-public">{c.cta.bip}</FootLink>
          </>
        }
        body={
          <>
            <Part id="problema" heading={c.problem.heading} paragraphs={c.problem.paragraphs} />

            <Part id="como-construimos" heading={c.approach.heading} paragraphs={c.approach.paragraphs}>
              <Details items={c.approach.rules} />
            </Part>

            <Part id="producto" heading={c.product.heading} paragraphs={[c.product.intro]}>
              <Details items={c.product.items} />
            </Part>

            <Part id="identidad" heading={c.identity.heading} paragraphs={c.identity.paragraphs}>
              <div className="not-prose my-8 grid grid-cols-2 gap-3">
                {[
                  { img: caseImages.identityBefore, label: c.identity.beforeLabel },
                  { img: caseImages.identityAfter, label: c.identity.afterLabel },
                ].map((it) => (
                  <figure key={it.label}>
                    <Image src={it.img} alt="" width={640} height={640} sizes="(max-width: 664px) 50vw, 314px" className="aspect-square w-full rounded-md object-cover" />
                    <figcaption className="mt-3 text-small leading-[1.4] text-[#6B6560]">{it.label}</figcaption>
                  </figure>
                ))}
              </div>
            </Part>

            <Part id="historia" heading={c.timeline.heading}>
              <Details items={c.timeline.items.map((it) => ({ ...it, value: it.period }))} />
            </Part>

            <Part id="modelo" heading={c.model.heading} paragraphs={[c.model.intro]}>
              <Details items={c.model.rows.map((r) => ({ title: r.label, value: r.value, text: r.detail }))} />
            </Part>

            <Part id="confianza" heading={c.trust.heading} paragraphs={[c.trust.intro]}>
              <ul>
                {c.trust.items.map((it) => (
                  <li key={it.href}>
                    <a href={it.href} target="_blank" rel="noopener noreferrer">
                      {it.label}
                    </a>
                    : {it.description}
                  </li>
                ))}
              </ul>
            </Part>

            <Part id="que-sigue" heading={c.next.heading}>
              <Details items={c.next.items} />
            </Part>

            <Part id="prensa" heading={c.press.heading} paragraphs={[c.press.note]}>
              {/* `lazy` y sin cookies, para no cargar YouTube de entrada. */}
              <iframe
                src="https://www.youtube-nocookie.com/embed/jFPcWeCweac?rel=0"
                title="Innovación cordobesa: así funciona TEGU"
                loading="lazy"
                allow="accelerometer; clipboard-write; encrypted-media; picture-in-picture"
                allowFullScreen
                className="my-8 aspect-video w-full rounded-md bg-[#EFEDEA]"
              />
              <div className="not-prose">
                <ul className="flex flex-wrap items-center gap-x-8 gap-y-3">
                  {PRESS_LOGOS.map((o) => (
                    <li key={o.outlet}>
                      <a
                        href={o.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={o.outlet}
                        className="relative block h-11 w-24 opacity-70 grayscale transition duration-200 hover:opacity-100 hover:grayscale-0"
                      >
                        <Image src={o.logo} alt="" fill sizes="96px" className="object-contain py-2" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </Part>
          </>
        }
      >
        <div className="mt-10 grid grid-cols-3 gap-3">
          {SHOTS.map((shot, i) => (
            <Image
              key={shot.src}
              {...shot}
              width={1206}
              height={2622}
              priority={i === 0}
              sizes="(max-width: 664px) 33vw, 206px"
              className="h-auto w-full rounded-md ring-1 ring-[#12100E]/10"
            />
          ))}
        </div>
        <Rows>
          {c.outcomes.map((m) => (
            <Row key={m.label} as="span" name={m.label} value={m.value} />
          ))}
        </Rows>
        <p className="mt-3 text-small text-[#6B6560]">{c.outcomesNote}</p>
      </Reading>
    </main>
  )
}
