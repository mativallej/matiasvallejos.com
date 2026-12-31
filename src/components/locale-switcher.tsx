"use client"

import { useLocale } from "next-intl"
import { useEffect, useTransition } from "react"
import { usePathname, useRouter } from "@/i18n/navigation"
import { routing } from "@/i18n/routing"

// El ancla no sobrevive al cambio: next-intl pide `/en#plan`, `proxy.ts` lo redirige a `/` y
// el router la pierde. Se guarda acá y se repone cuando ya está el otro idioma.
let anchor = ""

/** El color lo hereda de donde esté. `at` es el ancla a la que volver en el otro idioma; si
 *  no viene, la que tenga la URL. */
export function LocaleSwitcher({ at }: { at?: string }) {
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()

  const switchTo = (next: string) => {
    if (next === locale) return
    startTransition(() => {
      anchor = at === undefined ? window.location.hash : at && `#${at}`
      router.replace(pathname, { locale: next })
    })
  }

  useEffect(() => {
    if (!anchor) return
    window.history.replaceState(null, "", anchor)
    window.dispatchEvent(new Event("hashchange"))
    anchor = ""
  }, [locale])

  return (
    <div className="flex items-center gap-1 font-mono text-label lowercase leading-none">
      {routing.locales.map((l, i) => (
        <span key={l} data-here={l === locale || undefined} className="flex items-center">
          {i > 0 && <i className="mx-1 not-italic opacity-50">/</i>}
          <button
            type="button"
            onClick={() => switchTo(l)}
            disabled={isPending}
            aria-label={`Switch language to ${l}`}
            className={
              l === locale
                ? ""
                : "opacity-70 hover:opacity-100 transition-opacity duration-200 cursor-pointer"
            }
          >
            {l}
          </button>
        </span>
      ))}
    </div>
  )
}
