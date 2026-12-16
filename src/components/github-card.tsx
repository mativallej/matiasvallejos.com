"use client"

import { useEffect, useRef, useState } from "react"

/**
 * El bloque de open source, con el logo de GitHub y los números contando al entrar.
 *
 * La animación arranca recién cuando la sección es visible —si no, termina antes de
 * que llegues— y se apaga entera con `prefers-reduced-motion`: el número final se
 * pinta de una. **El dato nunca depende de la animación**: si el JS no corre, el
 * valor ya está en el HTML.
 */

const DUR = 1100

function useCountUp(target: number, start: boolean) {
  // Arranca en el valor final, **no en 0**. El servidor renderiza este estado, asi
  // que el numero real esta en el HTML: Google y un modelo lo leen aunque el JS no
  // corra. La cuenta de 0 a N la hace el cliente despues, y es decoracion.
  // Es la misma trampa que documentamos como B7 en docs/seo/ANTIPATRONES.md.
  const [n, setN] = useState(target)
  useEffect(() => {
    if (!start) return
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    if (reduce) return setN(target)
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / DUR)
      // easeOutCubic: arranca rapido y frena, que es como se lee un contador.
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, start])
  return n
}

const Icon = {
  star: "M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.75.75 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z",
  fork: "M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 1 1.5 0v.878a2.25 2.25 0 0 1-2.25 2.25h-1.5v2.128a2.251 2.251 0 1 1-1.5 0V8.5h-1.5A2.25 2.25 0 0 1 3.5 6.25v-.878a2.25 2.25 0 1 1 1.5 0ZM5 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Zm6.75.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm-3 8.75a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z",
  repo: "M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.25.25 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z",
  pen: "M11.013 1.427a1.75 1.75 0 0 1 2.474 0l1.086 1.086a1.75 1.75 0 0 1 0 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 0 1-.927-.928l.929-3.25c.081-.286.235-.547.445-.758l8.61-8.61Zm.176 4.823L9.75 4.81l-6.286 6.287a.253.253 0 0 0-.064.108l-.558 1.953 1.953-.558a.253.253 0 0 0 .108-.064Zm1.238-3.762a.25.25 0 0 0-.354 0L10.811 3.75l1.439 1.44 1.263-1.263a.25.25 0 0 0 0-.354Z",
  book: "M0 1.75A.75.75 0 0 1 .75 1h4.253c1.227 0 2.317.59 3 1.501A3.743 3.743 0 0 1 11.006 1h4.245a.75.75 0 0 1 .75.75v10.5a.75.75 0 0 1-.75.75h-4.507a2.25 2.25 0 0 0-1.591.659l-.622.621a.75.75 0 0 1-1.06 0l-.622-.621A2.25 2.25 0 0 0 5.258 13H.75a.75.75 0 0 1-.75-.75Zm8.755 3a2.25 2.25 0 0 1 2.25-2.25H14.5v9h-3.757c-.71 0-1.4.201-1.992.572ZM7.25 4.75a2.25 2.25 0 0 0-2.25-2.25H1.5v9h3.757a3.75 3.75 0 0 1 1.993.572Z",
  idea: "M8 1.5c-2.363 0-4 1.69-4 3.75 0 .984.424 1.625.984 2.304l.214.253c.223.264.47.556.673.848.284.411.537.896.621 1.49a.75.75 0 0 1-1.484.211c-.04-.282-.163-.547-.37-.847a8.69 8.69 0 0 0-.542-.68c-.084-.1-.173-.205-.268-.32C3.201 7.75 2.5 6.766 2.5 5.25 2.5 2.31 4.863 0 8 0s5.5 2.31 5.5 5.25c0 1.516-.701 2.5-1.328 3.259-.095.115-.184.22-.268.319-.207.245-.383.453-.541.681-.208.3-.33.565-.37.847a.751.751 0 0 1-1.485-.212c.084-.593.337-1.078.621-1.489.203-.292.45-.584.673-.848.075-.088.147-.173.213-.253.561-.679.985-1.32.985-2.304 0-2.06-1.637-3.75-4-3.75ZM5.75 12h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5ZM6 15.25a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5a.75.75 0 0 1-.75-.75Z",
  people: "M5.5 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM2 5.5a3.5 3.5 0 1 1 5.898 2.549 5.508 5.508 0 0 1 3.034 4.084.75.75 0 1 1-1.482.235 4 4 0 0 0-7.9 0 .75.75 0 0 1-1.482-.236A5.507 5.507 0 0 1 3.102 8.05 3.493 3.493 0 0 1 2 5.5ZM11 4a.75.75 0 0 1 .75-.75 3.25 3.25 0 0 1 1.97 5.84 4.75 4.75 0 0 1 2.53 3.53.75.75 0 0 1-1.48.26 3.25 3.25 0 0 0-2.4-2.6.75.75 0 0 1 .03-1.46A1.75 1.75 0 0 0 11.75 4.75.75.75 0 0 1 11 4Z",
} as const

function Stat({
  icon,
  value,
  label,
  start,
  locale,
  delay,
}: {
  icon: keyof typeof Icon
  value: number
  label: string
  start: boolean
  locale: string
  delay: number
}) {
  const n = useCountUp(value, start)
  const nf = new Intl.NumberFormat(locale === "es" ? "es-AR" : "en-US")
  return (
    <div
      className="gh-stat"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center gap-2">
        <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden className="fill-[#FB923C]">
          <path d={Icon[icon]} />
        </svg>
        <span className="font-serif text-[30px] leading-none tabular-nums text-[#FAFAF9] md:text-[38px]">
          {nf.format(n)}
        </span>
      </div>
      <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E]">
        {label}
      </div>
    </div>
  )
}

export function GitHubStatsBlock({
  stars,
  forks,
  repos,
  followers,
  labels,
  locale,
  icons = ["star", "fork", "repo", "people"],
  card = false,
  eyebrow,
  blurb,
  items: links,
  cta,
  ctaHref,
}: {
  stars: number
  forks: number
  repos: number
  followers: number
  labels: { stars: string; forks: string; repos: string; followers: string }
  locale: string
  /** El bloque sirve para cualquier cuarteto de numeros; el mark de GitHub solo
   *  aparece cuando los iconos son los de GitHub. */
  icons?: [keyof typeof Icon, keyof typeof Icon, keyof typeof Icon, keyof typeof Icon]
  /** Lo envuelve en una card al estilo de las de proyecto, en vez de una seccion. */
  card?: boolean
  eyebrow?: string
  blurb?: string
  /** Los repos, como una fila de chips: el contenido del proyecto, no una lista aparte. */
  items?: { name: string; url: string; stars: number }[]
  cta?: string
  ctaHref?: string
}) {
  const isGitHub = icons[0] === "star"
  const ref = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    if (!("IntersectionObserver" in window)) return setSeen(true)
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && (setSeen(true), io.disconnect()),
      { threshold: 0.25 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [seen])

  const items = [
    { icon: icons[0], value: stars, label: labels.stars },
    { icon: icons[1], value: forks, label: labels.forks },
    { icon: icons[2], value: repos, label: labels.repos },
    { icon: icons[3], value: followers, label: labels.followers },
  ]

  return (
    <div
      ref={ref}
      className={
        card
          ? "group relative mt-6 overflow-hidden rounded-2xl border border-[#3D3935]/60 p-5 transition-colors duration-300 hover:border-[#57534E] md:p-7"
          : "relative mt-6"
      }
    >
      {/* El mark de GitHub, latiendo despacio detras de los numeros. */}
      {isGitHub && (
      <svg
        viewBox="0 0 16 16"
        aria-hidden
        className={`pointer-events-none absolute -top-10 right-0 h-28 w-28 fill-[#FB923C] opacity-[0.07] md:h-36 md:w-36 ${
          seen ? "gh-mark" : ""
        }`}
      >
        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
      </svg>
      )}

      {card && (
        <div className="relative mb-6 flex items-baseline justify-between gap-4">
          <div>
            {eyebrow && (
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E]">
                {eyebrow}
              </span>
            )}
            {blurb && (
              <p className="mt-1.5 max-w-[46ch] text-[13px] leading-snug text-[#99938D]">
                {blurb}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="relative border-t border-[#292524] pt-6" />
      <div className="relative -mt-px grid grid-cols-2 gap-x-6 gap-y-8 pt-6 md:grid-cols-4">
        {items.map((it, i) => (
          <Stat
            key={it.label}
            icon={it.icon}
            value={it.value}
            label={it.label}
            start={seen}
            locale={locale}
            delay={i * 90}
          />
        ))}
      </div>

      {card && (
        <div className="relative mt-7 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-[#292524] pt-5">
          <ul className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
            {(links ?? []).slice(0, 4).map((r) => (
              <li key={r.name}>
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#3D3935]/60 px-2.5 py-1 font-mono text-[11px] text-[#A8A29E] transition-colors hover:border-[#57534E] hover:text-[#FAFAF9]"
                >
                  {r.name}
                  <span className="inline-flex items-center gap-0.5 text-[#8A857F]">
                    <svg viewBox="0 0 16 16" width="9" height="9" aria-hidden className="fill-current">
                      <path d={Icon.star} />
                    </svg>
                    {r.stars}
                  </span>
                </a>
              </li>
            ))}
          </ul>

          {cta && ctaHref && (
            <a
              href={ctaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-full border border-[#3D3935] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E] transition-colors hover:border-[#FB923C] hover:text-[#FB923C]"
            >
              {cta} →
            </a>
          )}
        </div>
      )}
    </div>
  )
}
