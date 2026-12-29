"use client"

import { useLocale } from "next-intl"
import { useTransition } from "react"
import { usePathname, useRouter } from "@/i18n/navigation"
import { useParams } from "next/navigation"
import { routing } from "@/i18n/routing"

export function LocaleSwitcher({ light = false }: { light?: boolean }) {
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const params = useParams()
  const [isPending, startTransition] = useTransition()

  const switchTo = (next: string) => {
    if (next === locale) return
    startTransition(() => {
      router.replace(
        // @ts-expect-error pathnames remain valid across locales
        { pathname, params },
        { locale: next }
      )
    })
  }

  return (
    <div className="flex items-center gap-1 font-mono text-[12px] sm:text-[13px] lowercase leading-none">
      {routing.locales.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && <span className={`mx-1 ${light ? "text-[#A8A29E]" : "text-[#8A857F]"}`}>/</span>}
          <button
            type="button"
            onClick={() => switchTo(l)}
            disabled={isPending}
            aria-label={`Switch language to ${l}`}
            className={
              l === locale
                ? light
                  ? "text-[#12100E]"
                  : "text-white"
                : light
                  ? "text-[#57534E] hover:text-[#12100E] transition-colors duration-200 cursor-pointer"
                  : "text-[#A8A29E] hover:text-white transition-colors duration-200 cursor-pointer"
            }
          >
            {l}
          </button>
        </span>
      ))}
    </div>
  )
}
