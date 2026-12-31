"use client"

import { useLocale } from "next-intl"
import { Navbar } from "@/components/navbar"
import { Link } from "@/i18n/navigation"
import { LINK, SOFT } from "@/components/row"

/** El 404: la pelota de la home hace de cero. */
export default function NotFound() {
  const es = useLocale() === "es"

  return (
    <div data-surface="light" className="flex min-h-screen flex-col bg-[#FAFAF9] text-[#12100E]">
      <Navbar nowhere />
      <main className="flex flex-1 flex-col items-center justify-center px-6 pb-[14vh] text-center">
        <p aria-hidden="true" className="flex items-center gap-[0.06em] font-serif text-[clamp(120px,24vw,260px)] leading-none tracking-[-0.04em]">
          4<i className="size-[0.62em] -translate-y-[10%] rounded-full bg-[#fb923c]" />4
        </p>
        <h1 className="mt-8 text-balance font-serif text-lead tracking-[-0.01em]">
          {es ? "Esta página no existe, o ya no." : "This page doesn't exist, or no longer does."}
        </h1>
        <p className={`mt-6 flex flex-wrap justify-center gap-x-6 ${SOFT}`}>
          {[
            { href: "/", label: es ? "inicio" : "home" },
            { href: "/blog", label: "blog" },
            { href: "/products", label: es ? "productos" : "products" },
          ].map(({ href, label }) => (
            <Link key={href} href={href} className={`py-3 ${LINK}`}>
              {label}
            </Link>
          ))}
        </p>
      </main>
    </div>
  )
}
