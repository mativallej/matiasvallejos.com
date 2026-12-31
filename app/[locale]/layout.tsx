import React from "react"
import type { Metadata, Viewport } from "next"
import { STIX_Two_Text, JetBrains_Mono, Caveat } from "next/font/google"
import { notFound } from "next/navigation"
import { NextIntlClientProvider, hasLocale } from "next-intl"
import { setRequestLocale, getTranslations } from "next-intl/server"
import { Analytics } from "@vercel/analytics/next"
import { Clarity } from "@/components/clarity"
import { routing, type Locale } from "@/i18n/routing"
import { SITE_URL, LOCALE_HTML_LANG, LOCALE_OG_LOCALE, shareImage } from "@/lib/seo"
import { JsonLd } from "@/components/json-ld"
import { Decorations } from "@/components/decorations"
import { SmoothScroll } from "@/components/smooth-scroll"
import { rootGraph } from "@/lib/schema"
import "@/styles/globals.css"

const stixTwoText = STIX_Two_Text({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-stix",
})

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains",
})

// La usan Field Notes y lo que se escribe sobre el libro de la home; se carga un
// peso para no pagar de más.
const caveat = Caveat({
  subsets: ["latin"],
  display: "swap",
  weight: ["600"],
  variable: "--font-hand",
})

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  // La metadata sale de messages/<locale>.json. Antes era un objeto estatico en
  // ingles, asi que /es servia el title y la description en ingles siendo la URL
  // que mejor rankea para el nombre. Ver docs/seo/ANTIPATRONES.md B1.
  const t = await getTranslations({ locale, namespace: "Meta" })
  const SITE_TITLE = t("title")
  const SITE_DESCRIPTION = t("description")

  return {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s · Matias Vallejos",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "Matias Vallejos",
    "Entrepreneur",
    "Founder",
    "Tegu",
    "Docta Valley",
    "LatAm",
    "Córdoba",
    "Argentina",
  ],
  authors: [{ name: "Matias Vallejos", url: SITE_URL }],
  creator: "Matias Vallejos",
  // El monograma de la barra. El .ico queda para los que lo piden solos en la raíz.
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/images/mv.svg", type: "image/svg+xml" },
    ],
    apple: "/images/apple-touch-icon.png",
  },
  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/",
      "es-AR": "/es",
      "x-default": "/",
    },
  },
  // Sin title, description ni url: Next completa los dos primeros con los de cada pagina, y
  // una url fija hacia que compartir /about mostrara la tarjeta de la home.
  openGraph: {
    type: "website",
    siteName: "Matias Vallejos",
    locale: LOCALE_OG_LOCALE[locale as Locale],
    alternateLocale: [LOCALE_OG_LOCALE[locale === "es" ? "en" : "es"]],
    images: [shareImage(locale as Locale, t("ogAlt"))],
  },
  twitter: {
    card: "summary_large_image",
    creator: "@mativallej_",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  }
}

export const viewport: Viewport = {
  themeColor: "#fafaf9",
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  setRequestLocale(locale)

  const tMeta = await getTranslations({ locale, namespace: "Meta" })
  const htmlLang = LOCALE_HTML_LANG[locale as Locale]

  return (
    <html lang={htmlLang} data-scroll-behavior="smooth" className={`${stixTwoText.variable} ${jetBrainsMono.variable} ${caveat.variable}`}>
      <body className="font-sans antialiased bg-[#FAFAF9] text-[#12100E]">
        <JsonLd data={rootGraph({ jobTitle: tMeta("jobTitle"), identity: tMeta("identity") })} />
        <NextIntlClientProvider>
          {children}
        </NextIntlClientProvider>
        <SmoothScroll />
        <Decorations />
        {process.env.VERCEL && <Analytics />}
        {/* Solo en produccion: las visitas a un preview son nuestras. */}
        {process.env.VERCEL_ENV === "production" && <Clarity />}
      </body>
    </html>
  )
}
