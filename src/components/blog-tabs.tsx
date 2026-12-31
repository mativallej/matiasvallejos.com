"use client"

import { useState, type ReactNode } from "react"
import { useTranslations } from "next-intl"
import { InnerNav, useHash } from "@/components/inner-nav"

/** `text` es dónde busca el buscador; `row`, lo que se ve. */
export type BlogTab = { id: string; label: string; items: { key: string; text: string; row: ReactNode }[] }

/** Sin mayúsculas ni tildes: «reputacion» encuentra «reputación». */
const plain = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

/**
 * Las tres cosas que hay en `/blog`, de a una. Cuál se ve lo dice el `#` de la URL, así
 * cada una tiene su link y el atrás del navegador anda. El buscador mira en las tres.
 *
 * Lo que no se ve va escondido pero en el HTML: Google lo lee igual.
 */
export function BlogTabs({ tabs }: { tabs: BlogTab[] }) {
  const t = useTranslations("BlogPage")
  const hash = useHash()
  const [query, setQuery] = useState("")

  const words = plain(query).split(/\s+/).filter(Boolean)
  const searching = words.length > 0
  const active = searching ? null : (tabs.find((tab) => tab.id === hash)?.id ?? tabs[0].id)
  const results = tabs.map((tab) => ({
    ...tab,
    items: tab.items.map((item) => {
      const text = searching ? plain(item.text) : ""
      return { ...item, off: !words.every((w) => text.includes(w)) }
    }),
  }))
  const found = results.reduce((n, tab) => n + tab.items.filter((i) => !i.off).length, 0)

  return (
    <div className="relative">
      <InnerNav label={t("label")} path="/blog" tabs={tabs} active={active} onPick={() => setQuery("")}>
        {/* Enter abre el primero. En el teléfono la letra es de 16px: con menos, iOS
            hace zoom al tocar el campo. */}
        <form
          role="search"
          className="mt-4 lg:mt-3"
          onSubmit={(e) => {
            e.preventDefault()
            if (searching) document.querySelector<HTMLAnchorElement>("[data-hit] a")?.click()
          }}
        >
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setQuery("")}
            placeholder={t("search")}
            aria-label={t("search")}
            autoComplete="off"
            className="w-full appearance-none rounded-none border-b border-[#12100E]/20 bg-transparent py-1.5 text-[16px] text-[#12100E] outline-none transition-colors duration-200 placeholder:text-label placeholder:lowercase placeholder:text-[#6B6560] focus:border-[#fb923c] lg:text-label [&::-webkit-search-cancel-button]:appearance-none"
          />
        </form>
      </InnerNav>

      <p role="status" className={searching && !found ? "px-3 py-[15px] font-serif text-body leading-[1.2] text-[#57534E]" : "sr-only"}>
        {searching ? t("results", { count: found }) : ""}
      </p>
      {results.map((tab) => {
        const hits = tab.items.some((i) => !i.off)
        return (
          // El margen de scroll es alto a propósito: llegar con el `#` deja la página arriba
          // de todo, con la navegación a la vista.
          <section
            key={tab.id}
            id={tab.id}
            aria-label={tab.label}
            hidden={searching ? !hits : tab.id !== active}
            className="scroll-mt-[100vh]"
          >
            {/* Al buscar se mezclan las tres: ahí sí cada una dice qué es. */}
            {searching ? <p className="px-3 pb-1 pt-4 font-mono text-label lowercase text-[#6B6560]">{tab.label}</p> : null}
            {tab.items.map((item) => (
              <div key={item.key} hidden={item.off} data-hit={searching && !item.off ? "" : undefined}>
                {item.row}
              </div>
            ))}
          </section>
        )
      })}
    </div>
  )
}
