"use client"

import { useSyncExternalStore, type ReactNode } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

const MOVED = "mv:urlchange"
let patched = false

/** Safari antes del 26.2 no tiene la Navigation API: ahí avisamos nosotros. Se envuelve una
 *  sola vez y queda, porque el router envuelve estas mismas funciones. */
function announceMoves() {
  if (patched) return
  patched = true
  for (const name of ["pushState", "replaceState"] as const) {
    const original = window.history[name]
    window.history[name] = function (this: History, ...args: Parameters<History["pushState"]>) {
      original.apply(this, args)
      window.dispatchEvent(new Event(MOVED))
    }
  }
}

/** El router cambia el `#` con `pushState`, que no dispara `hashchange`: eso sólo lo avisa
 *  la Navigation API, o `announceMoves` donde no está. El aviso llega en medio del commit
 *  del router, y ahí React no deja actualizar: por eso espera. */
function subscribe(onChange: () => void) {
  const nav = (window as { navigation?: EventTarget }).navigation
  if (!nav) announceMoves()
  const later = () => queueMicrotask(onChange)
  nav?.addEventListener("currententrychange", later)
  window.addEventListener("hashchange", later)
  window.addEventListener("popstate", later)
  window.addEventListener(MOVED, later)
  return () => {
    nav?.removeEventListener("currententrychange", later)
    window.removeEventListener("hashchange", later)
    window.removeEventListener("popstate", later)
    window.removeEventListener(MOVED, later)
  }
}

/** El `#` de la URL, sin el numeral. Vacío en el servidor. */
export function useHash() {
  return useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => "")
}

/**
 * La navegación de adentro de una página: sus partes, de a una, con la pelota en la que se
 * ve. A la izquierda de la lista, a la altura del primer renglón; sin margen, arriba.
 * `children` va abajo.
 */
export function InnerNav({
  label,
  path,
  tabs,
  active,
  onPick,
  children,
}: {
  label: string
  path: string
  tabs: { id: string; label: string }[]
  active: string | null
  onPick?: () => void
  children?: ReactNode
}) {
  const reduce = useReducedMotion()

  return (
    <div className="mb-6 px-3 lg:absolute lg:inset-y-0 lg:right-full lg:m-0 lg:px-0 lg:pr-3 xl:pr-6">
      <div className="font-mono text-label lowercase lg:sticky lg:top-24 lg:w-[100px] lg:pt-3 xl:w-[132px]">
        <nav aria-label={label} className="flex gap-6 lg:flex-col lg:gap-0">
          {tabs.map((tab) => (
            <Link
              key={tab.id}
              href={`${path}#${tab.id}`}
              scroll={false}
              onClick={onPick}
              aria-current={tab.id === active ? "true" : undefined}
              className="relative py-3 leading-[20px] text-[#57534E] transition-colors duration-200 hover:text-[#12100E] aria-[current]:text-[#12100E] lg:py-1"
            >
              {tab.label}
              {tab.id === active ? (
                <motion.i
                  layoutId="inner-ball"
                  aria-hidden="true"
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute -bottom-0.5 left-1/2 -ml-1 size-2 rounded-full bg-[#fb923c] lg:bottom-auto lg:left-[-18px] lg:top-2.5 lg:ml-0"
                />
              ) : null}
            </Link>
          ))}
        </nav>
        {children}
      </div>
    </div>
  )
}

/**
 * Lo que construye son dos páginas: los productos y lo open source. El mismo renglón arriba
 * de las dos, con la pelota en la que estás, a la altura del filtro de `/reading`.
 */
export function WorkNav({ current }: { current: "products" | "open-source" }) {
  const t = useTranslations("Navbar")

  return (
    <nav aria-label={t("work")} className="flex gap-x-5 px-6 pb-5 pt-2 font-mono text-label lowercase">
      {(["products", "open-source"] as const).map((page) => (
        <Link
          key={page}
          href={`/${page}`}
          aria-current={page === current ? "page" : undefined}
          className="relative leading-[44px] text-[#57534E] transition-colors duration-200 hover:text-[#12100E] aria-[current]:text-[#12100E]"
        >
          {t(page === "products" ? "products" : "openSource")}
          {page === current ? (
            <i aria-hidden="true" className="absolute bottom-0 left-1/2 -ml-1 size-2 rounded-full bg-[#fb923c]" />
          ) : null}
        </Link>
      ))}
    </nav>
  )
}
