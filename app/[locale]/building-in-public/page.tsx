import type { Metadata } from "next"
import { setRequestLocale } from "next-intl/server"
import { Wrapped } from "@/components/wrapped/wrapped"
import { WRAPPED_ASSETS, WRAPPED_MUSIC, WRAPPED_PATH, wrapped2026 } from "@/data/wrapped-2026"
import { absoluteUrl, buildAlternates } from "@/lib/seo"
import type { Locale } from "@/i18n/routing"

const TITLE = "Building in public"
const DESCRIPTION =
  "Mi 2026 en 60 segundos: Tegu, Docta Valley, lo que escribí, lo que aprendí y el mantra que me llevo a 2027."
const IMAGE = { url: absoluteUrl(`${WRAPPED_ASSETS}/og.jpg`), width: 1200, height: 630, alt: "2026, mi año en 60 segundos" }

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return {
    title: TITLE,
    description: DESCRIPTION,
    // Está escrito en español y es el mismo texto en las dos rutas: una sola canónica (D-03).
    alternates: buildAlternates(WRAPPED_PATH, locale as Locale, { singleLanguage: true }),
    openGraph: { title: TITLE, description: DESCRIPTION, type: "website", url: absoluteUrl(WRAPPED_PATH), images: [IMAGE] },
    twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [IMAGE.url] },
  }
}

/** /building-in-public — el año (el Wrapped) en trece tarjetas, a pantalla completa. */
export default async function BuildingInPublicPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  return (
    <Wrapped
      assets={WRAPPED_ASSETS}
      music={WRAPPED_MUSIC}
      shareUrl={absoluteUrl(WRAPPED_PATH)}
      slides={wrapped2026.map(({ key, size, tag, top, bottom }) => ({
        key,
        size,
        content: (
          <>
            <p className="tag">{tag}</p>
            {top}
          </>
        ),
        bottom,
      }))}
    />
  )
}
