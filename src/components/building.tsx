"use client"

import type { CSSProperties, PointerEvent, ReactNode } from "react"
import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { now } from "@/data/now"
import { FALLBACK_GITHUB_STATS, type GitHubStats } from "@/lib/github"
import { ArrowOut } from "@/components/arrow-out"

const DOCTA_PHOTOS = [
  "/images/projects/docta-valley/event-001.jpeg",
  "/images/projects/docta-valley/event-002.jpeg",
]

/** Usuarios de Tegu a fin de mes, acumulados: `[mes, usuarios]`, de marzo a diciembre de 2026. */
const TEGU_USERS = [[3, 600], [4, 2110], [5, 2200], [6, 2220], [7, 2220], [8, 3000], [12, 5020]]

type Ball = { x: number; y: number; d: number; lag: number; color: string }

/** Dónde va cada pelota y cuánto mide, en partes del ancho de la hoja (`.bk-numbers`). El
 *  verde es el de Tegu un punto más oscuro, para que el texto claro se lea. */
const BALLS: Record<"tegu" | "github" | "docta", Ball> = {
  tegu: { x: 34.5, y: 31, d: 42, lag: 0.3, color: "bg-[#3f8056] text-[#FAFAF9]" },
  docta: { x: 71, y: 18, d: 30, lag: 0.15, color: "bg-[#f9e3b6]" },
  github: { x: 64, y: 46, d: 23, lag: 0, color: "bg-[#12100E] text-[#FAFAF9]" },
}

const figure = (value: ReactNode, label: string) => (
  <>
    <strong>{value}</strong>
    <small>{label}</small>
  </>
)

const photo = (src: string) => <Image src={src} alt="" fill draggable={false} sizes="(max-width: 1023px) 310px, 30vw" className="object-cover" />

/** La curva de usuarios, que llena la pelota desde abajo. */
function Growth({ label }: { label: string }) {
  const at = TEGU_USERS.map(([month, users]) => [9 + ((month - 3) / 9) * 80, 84 - (users / 5020) * 40])
  const line = at.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")
  return (
    <>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path d={`M0 100V${at[0][1]}L${line}L100 ${at[at.length - 1][1]}V100Z`} />
        <path d={`M${line}`} />
        {at.map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="1.1" />
        ))}
      </svg>
      <small>{label}</small>
    </>
  )
}

/**
 * Una pelota con un dato por cara. Tocarla la hace girar a la siguiente; arrastrarla, para
 * el lado de la mano. La última cara es el link. Todas las caras están siempre en el HTML.
 */
function SpinBall({ ball, name, faces }: { ball: Ball; name: string; faces: ReactNode[] }) {
  const [{ at, from, dir }, setTurn] = useState<{ at: number; from: number | null; dir: number }>({ at: 0, from: null, dir: 1 })
  const hand = useRef<number | null>(null)
  const swiped = useRef(false)
  const spin = (dir: number) => setTurn(({ at }) => ({ at: (at + dir + faces.length) % faces.length, from: at, dir }))

  const onPointerDown = (e: PointerEvent) => {
    hand.current = e.clientX
    swiped.current = false
  }
  const onPointerMove = (e: PointerEvent) => {
    if (hand.current === null || !e.buttons || Math.abs(e.clientX - hand.current) < 18) return
    spin(e.clientX < hand.current ? 1 : -1)
    hand.current = null
    swiped.current = true
  }

  return (
    <li style={{ "--x0": ball.x, "--y0": ball.y, "--d": ball.d } as CSSProperties}>
      <div
        className={`bk-enter ${ball.color}`}
        style={{ "--lag": ball.lag, "--dir": dir } as CSSProperties}
        data-toss
        data-spun={from !== null || undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        // Soltar después de arrastrar no es un toque.
        onClickCapture={(e) => {
          if (!swiped.current || e.detail === 0) return
          e.preventDefault()
          e.stopPropagation()
        }}
      >
        <button type="button" aria-label={name} onClick={() => spin(1)} data-door />
        <div aria-live="polite">
          {faces.map((face, i) => (
            <div key={i} data-face={i === at ? "in" : i === from ? "out" : ""} inert={i !== at}>
              {face}
            </div>
          ))}
        </div>
        <p aria-hidden="true">
          {faces.map((_, i) => (
            <span key={i} data-on={i === at || undefined} />
          ))}
        </p>
      </div>
    </li>
  )
}

/**
 * Los tres números, cada uno en su pelota y con el color de lo que cuenta: Tegu, Docta
 * Valley y GitHub. Se inflan de a una a medida que la hoja llega. La del libro es la cuarta
 * y se apoya entre las dos de la derecha.
 *
 * El detalle está en las otras caras de cada pelota. Antes se abría un popup con pestañas,
 * gráfico y páginas, que para cuatro números de GitHub era mucho más caja que contenido.
 */
export function Building() {
  const t = useTranslations("Building")
  const locale = useLocale()
  const [stats, setStats] = useState<GitHubStats>(FALLBACK_GITHUB_STATS)

  useEffect(() => {
    let cancelled = false
    fetch("/api/github-stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: GitHubStats | null) => {
        if (!cancelled && data) setStats(data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const users = now.teguMetrics[0].value

  return (
    <section data-surface="light" className="relative h-full text-[#12100E] [container-type:size]">
      <ul className="bk-numbers">
        <SpinBall
          ball={BALLS.tegu}
          name={t("spin", { name: "Tegu" })}
          faces={[
            figure(locale === "en" ? users.replace(".", ",") : users, t("users")),
            <Growth key="growth" label={t("growth")} />,
            figure("6", t("quotes")),
            figure("+1M", t("views")),
            <a key="link" href="https://tegu.ar/building-in-public" target="_blank" rel="noopener noreferrer" data-door>
              {figure(<ArrowOut />, t("report"))}
            </a>,
          ]}
        />
        <SpinBall
          ball={BALLS.github}
          name={t("spin", { name: "GitHub" })}
          faces={[
            figure(`+${stats.totalStars}`, t("stars")),
            figure(`${stats.totalForks}`, t("forks")),
            figure(`${stats.totalRepos}`, t("repos")),
            figure(`${stats.followers}`, t("followers")),
            <a key="link" href="https://github.com/mativallej" target="_blank" rel="noopener noreferrer" data-door>
              {figure(<ArrowOut />, "GitHub")}
            </a>,
          ]}
        />
        <SpinBall
          ball={BALLS.docta}
          name={t("spin", { name: "Docta Valley" })}
          faces={[
            figure("+300", t("communityTitle")),
            ...DOCTA_PHOTOS.map(photo),
            <Link key="link" href="/case-study/docta-valley" data-door>
              {figure("→", t("communityTag"))}
            </Link>,
          ]}
        />
        <li aria-hidden="true" data-ball style={{ "--x0": 80, "--y0": 39, "--d": 10 } as CSSProperties} />
      </ul>
    </section>
  )
}
