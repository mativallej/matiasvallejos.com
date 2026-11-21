import type { Metadata } from "next"
import { setRequestLocale } from "next-intl/server"
import { Navbar } from "@/components/navbar"
import { HomeHero, HomeStories, HomeFounders } from "@/components/home"
import { Footer } from "@/components/footer"
import { JsonLd } from "@/components/json-ld"
import { pressItemListSchema } from "@/lib/schema"
import { buildAlternates } from "@/lib/seo"
import { type Locale } from "@/i18n/routing"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  return {
    alternates: buildAlternates("/", locale as Locale),
  }
}

// Home = the page behind the Instagram / TikTok bio link.
// Short, phone-first: who I am, the two stories, two actions.
// The previous long home (build log, GitHub, open source) lives at /founders.
export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  return (
    <main className="min-h-screen bg-[#080706]">
      <JsonLd data={pressItemListSchema()} />
      <Navbar />
      <HomeHero />
      <HomeStories />
      <HomeFounders />
      <Footer />
    </main>
  )
}
