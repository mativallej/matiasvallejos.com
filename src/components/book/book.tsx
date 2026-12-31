"use client"

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { activeTool, ink, setLocked, setPick, useInk } from "@/lib/ink"
import { CordobaClock } from "@/components/cordoba-clock"
import { LocaleSwitcher } from "@/components/locale-switcher"
import { InkLayer, Toolbox, useInkGestures } from "./ink"
import { SHEETS, type SheetId } from "./sheets"
import "./map.css"
import "./book.css"

export type BookPage = {
  id: SheetId
  node: ReactNode
  /** La sección ocupa la hoja entera (la tapa), en vez de achicarse para entrar. */
  full?: boolean
  /** La hoja es naranja en vez de color papel. */
  orange?: boolean
  /** Dónde descansa la pelota: el centro (partes del ancho y del alto) y el diámetro.
   *  Si la hoja tiene un `[data-ball]`, descansa ahí: es una letra de la palabra. */
  ball?: readonly [x: number, y: number, size: number]
}

// Lo más que se achica una sección para entrar en su hoja. Si ni así entra, va a
// tamaño natural y la hoja scrollea: es lo que pasa en el teléfono.
const MIN_FIT = 0.76
// Abajo de este ancho la hoja mide siempre WIDE x TALL y se escala, como una foto
// de la página: la composición es la de desktop en cualquier pantalla.
const WIDE = 1024
const TALL = 700
// La pelota mide contra el alto de la hoja, salvo que la hoja sea angosta.
const BALL_WIDE = 0.674
// Una hoja más chica que esto se ve pero no se lee: tocarla la agranda.
const LEGIBLE = 0.6
// Hasta dónde se amplía: el doble del tamaño de desktop.
const MAX_SCALE = 2
// Lo que acerca cada toque del "+": con dos ya se lee cualquier hoja en el teléfono.
const ZOOM_STEP = 1.7

// Desde este cuerpo una letra se puede dibujar en líneas; más chica no se leería.
const BIG_TYPE = 44

/**
 * Marca cómo se dibuja cada cosa cuando el libro se ve en líneas: `type` es el contorno de
 * la letra, `box` el de lo que tiene fondo o es una foto. El CSS hace el resto. Se mide en
 * vez de listarlo a mano para que las hojas nuevas ya vengan.
 */
function traceLines(root: HTMLElement) {
  // Sin las marcas de antes: si no, se mediría el dibujo y no la hoja.
  for (const el of root.querySelectorAll("[data-line]")) el.removeAttribute("data-line")
  const marks: [Element, string][] = []
  for (const el of root.querySelectorAll(".bk-fit *")) {
    if (el.closest(".bk-ink") || el.closest("svg") !== null) continue
    const style = getComputedStyle(el)
    const type = parseFloat(style.fontSize) >= BIG_TYPE && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())
    const box =
      el.matches("img, video") || style.backgroundImage.includes("url(") || !/^(transparent|rgba\(.*, 0(\.0\d*)?\))$/.test(style.backgroundColor)
    if (type || box) marks.push([el, [type && "type", box && "box"].filter(Boolean).join(" ")])
  }
  for (const [el, mark] of marks) el.setAttribute("data-line", mark)
}

// La hoja en la que quedó el libro, para volver a ella. Va en la entrada del historial, que
// es la que recuperan el atrás y recargar, y acá para cuando se vuelve con el "MV".
const PLACE = "mvSheet"
let lastPlace: string | undefined

function keepPlace(id: string) {
  lastPlace = id
  if (window.history.state?.[PLACE] === id) return
  // Si ya no se está en la hoja del `#`, se saca: al volver, el navegador salta solo a él.
  const anchor = window.location.hash.slice(1)
  const at = anchor && (document.getElementById(anchor)?.closest<HTMLElement>(".bk-page")?.dataset.page ?? anchor)
  // El router le suma lo suyo al estado, y con la URL se entera del cambio.
  window.history.replaceState({ [PLACE]: id }, "", anchor && at !== id ? window.location.pathname + window.location.search : undefined)
}

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect

/** Un punto del lienzo agarrado con los dedos: qué hoja es y en qué parte de ella. */
type Grip = {
  page: HTMLElement
  fx: number
  fy: number
  px: number
  py: number
  /** Dónde está la tira sin mover, contra la ventana y sin el scroll. */
  ox: number
  oy: number
  from: number
  k: number
  x: number
  y: number
}

/**
 * La home como libro: cada sección es una hoja y las hojas se pasan de costado.
 *
 * Alrededor de la hoja no hay nada más que un mapa: una marca por página y el disco
 * naranja en la que estás. Los links del sitio aparecen sólo en la tapa, que es donde
 * alguien decide a dónde ir.
 *
 * Se recorre como un lienzo: se agarra y se arrastra, o se mueve con la rueda o el
 * dedo, y queda donde uno la suelta. Las flechas y el mapa sí van de hoja en hoja.
 *
 * El disco de la tapa es una pelota que acompaña todo el recorrido: tiene un lugar en
 * cada hoja y viaja de uno al otro con el scroll, cruzando la mesa.
 */
export function Book({ pages }: { pages: BookPage[] }) {
  const t = useTranslations("Book")
  const tNav = useTranslations("Navbar")
  const tSheet = useTranslations()

  const scrollRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const ballRef = useRef<HTMLDivElement>(null)
  const frontRef = useRef<HTMLDivElement>(null)

  const [index, setIndex] = useState(0)
  const [small, setSmall] = useState(false)
  /** Cuánto más cerca que la hoja entera, para el control de zoom. */
  const [zoomed, setZoomed] = useState(1)
  const near = zoomed > 1
  /** El libro dibujado en líneas, sin colores ni fotos. */
  const [lines, setLines] = useState(false)
  const tool = useInk((s) => (s.pan ? "hand" : s.tool))
  useInkGestures(scrollRef)

  const last = pages.length - 1
  const onBoard = pages[index].id === "board"
  const toggleLines = useCallback(() => setLines((on) => !on), [])
  // La página a la que se está yendo: con dos flechas seguidas la segunda suma
  // sobre el destino y no sobre la página que todavía está pasando.
  const target = useRef(0)
  // Si el último toque fue un arrastre, el click que viene atrás no cuenta.
  const dragged = useRef(false)
  // `whole` es la escala con la hoja entera en pantalla; `zoom`, cuánto más cerca.
  const view = useRef({ whole: 1, zoom: 1 })

  const sheets = () => Array.from(scrollRef.current?.querySelectorAll<HTMLElement>(".bk-page") ?? [])
  /** El alto que queda para una hoja, sin la franja de arriba donde va su nombre. */
  const clipHeight = () => {
    const el = scrollRef.current!
    return el.clientHeight - parseFloat(getComputedStyle(el.firstElementChild!).paddingTop)
  }
  /** De una hoja a la siguiente: el ancho más la separación. */
  const pitch = () => {
    const [a, b] = sheets()
    return a && b ? b.offsetLeft - a.offsetLeft : 1
  }

  // Va en una capa pegada a la ventana y no a la tira: el dedo scrollea antes de que
  // corra este código, y pegada a la tira temblaría.
  const placeBall = useCallback(() => {
    const el = scrollRef.current
    const ball = ballRef.current
    if (!el || !ball) return
    const all = sheets()
    const width = all[0].offsetWidth
    const height = all[0].offsetHeight
    const step = pitch()
    // El lugar en la tapa lo pone el CSS, que es lo que se ve antes de que haya JS.
    const home = { x: ball.offsetLeft, y: ball.offsetTop, d: ball.offsetWidth }
    const hole = (i: number) => all[i].querySelector("[data-ball]")
    const spot = (i: number) => {
      const letter = hole(i)?.getBoundingClientRect()
      if (letter) {
        const page = all[i].getBoundingClientRect()
        return { x: all[i].offsetLeft + letter.left - page.left, y: all[i].offsetTop + letter.top - page.top, d: letter.width }
      }
      const at = pages[i].ball
      if (!at) return { ...home, x: home.x + i * step }
      const d = at[2] * Math.min(BALL_WIDE * width, height)
      return { x: all[i].offsetLeft + at[0] * width - d / 2, y: all[i].offsetTop + at[1] * height - d / 2, d }
    }
    const p = Math.max(0, Math.min(last, (el.scrollLeft + el.clientWidth / 2 - all[0].offsetLeft - width / 2) / step))
    const i = Math.min(last - 1, Math.floor(p))
    // Donde es una letra se queda quieta un rato, para que la palabra se lea entera.
    const from = hole(i) ? 0.12 : 0
    const until = hole(i + 1) ? 0.88 : 1
    const f = Math.max(0, Math.min(1, (p - i - from) / (until - from)))
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    // Descansa un poco en cada hoja y acelera al cruzar.
    const ease = still ? Math.round(f) : 0.35 * f + 0.65 * f * f * (3 - 2 * f)
    const a = spot(i)
    const b = spot(i + 1)
    const d = a.d + (b.d - a.d) * ease
    const hop = still ? 0 : Math.sin(Math.PI * f) * 0.09 * (height - d)
    const x = a.x + (b.x - a.x) * ease - el.scrollLeft - home.x
    const y = a.y + (b.y - a.y) * ease - hop - home.y
    ball.style.transform = `translate(${x}px, ${y}px) scale(${d / home.d})`
    // Lo que hay que engrosar una línea para que, achicada, siga midiendo un píxel.
    ball.style.setProperty("--thin", `${home.d / Math.max(d, 1)}`)
    // En las hojas sin pelota mide cero, pero escalada a cero igual quedaba pintado un punto.
    ball.style.visibility = d < 1 ? "hidden" : ""

    // En el blog cambia de color y se parte en tres: las otras dos salen de adentro de ella
    // y, al irse la hoja, vuelven. Cada una para en su `data-twin`.
    const split = [i, i + 1].find((n) => hole(n)?.hasAttribute("data-tint"))
    const away = split === undefined ? 1 : Math.abs((still ? Math.round(p) : p) - split)
    const open = Math.max(0, Math.min(1, (0.62 - away) / 0.5))
    const s = open * open * (3 - 2 * open)
    const tint = (of: Element) => `color-mix(in srgb, ${of.getAttribute("data-tint")} ${s * 100}%, #fb923c)`
    ball.style.background = s > 0 ? tint(hole(split!)!) : ""
    const twins = s > 0 ? all[split!].querySelectorAll("[data-twin]") : []
    ball.parentElement!.querySelectorAll<HTMLElement>("[data-copy]").forEach((copy, n) => {
      copy.toggleAttribute("data-on", s > 0)
      if (!twins[n]) return
      const page = all[split!].getBoundingClientRect()
      const to = twins[n].getBoundingClientRect()
      const tx = all[split!].offsetLeft + to.left - page.left - el.scrollLeft - home.x
      const ty = all[split!].offsetTop + to.top - page.top - home.y
      copy.style.transform = `translate(${x + (tx - x) * s}px, ${y + (ty - y) * s}px) scale(${(d + (to.width - d) * s) / home.d})`
      copy.style.setProperty("--thin", `${home.d / (d + (to.width - d) * s)}`)
      copy.style.background = tint(twins[n])
    })

    // Cuánto le falta a cada hoja para estar centrada: con eso entra lo que viene de afuera.
    all[i].style.setProperty("--off", still ? "0" : (p - i).toFixed(4))
    all[i + 1].style.setProperty("--off", still ? "0" : (i + 1 - p).toFixed(4))

    // Hay hojas donde pasa por encima. Es una segunda pelota, en una capa de adelante
    // recortada a esa hoja: la misma pelota queda atrás de una y adelante de la otra.
    const front = frontRef.current!
    const over = [i, i + 1].find((n) => hole(n)?.getAttribute("data-ball") === "over")
    front.toggleAttribute("data-on", over !== undefined)
    if (over === undefined) return
    const left = all[over].offsetLeft - el.scrollLeft
    front.style.clipPath = `inset(0 ${el.clientWidth - left - width}px 0 ${left}px)`
    const disc = front.firstElementChild as HTMLElement
    disc.style.transform = ball.style.transform
    disc.style.setProperty("--play", String(Math.max(0, 1 - Math.max(0, Math.abs(p - over) - 0.12) * 12)))
  }, [last, pages])

  // El movimiento entre hojas es un resorte sin rebote: arranca suave, llega suave, y
  // si le cambian el destino a mitad de camino sigue desde donde está. Con el
  // `scroll-behavior` del navegador cada cambio de destino era un tirón.
  const spring = useRef({ frame: 0, to: 0, speed: 0, stiffness: 0 })
  const coast = useRef(0)

  const halt = useCallback(() => {
    cancelAnimationFrame(spring.current.frame)
    cancelAnimationFrame(coast.current)
    spring.current.frame = coast.current = 0
  }, [])

  const glide = useCallback(
    (to: number, stiffness: number) => {
      const el = scrollRef.current
      if (!el) return
      const s = spring.current
      s.to = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, to))
      s.stiffness = stiffness
      if (s.frame) return
      halt()
      s.speed = 0
      let at = el.scrollLeft
      let before = performance.now()
      const step = (now: number) => {
        const dt = Math.min(0.05, Math.max(0, now - before) / 1000)
        before = now
        const off = at - s.to
        const push = (s.speed + s.stiffness * off) * dt
        const decay = Math.exp(-s.stiffness * dt)
        s.speed = (s.speed - s.stiffness * push) * decay
        at = s.to + (off + push) * decay
        if (Math.abs(at - s.to) < 0.5 && Math.abs(s.speed) < 20) {
          el.scrollLeft = s.to
          halt()
          return
        }
        el.scrollLeft = at
        s.frame = requestAnimationFrame(step)
      }
      s.frame = requestAnimationFrame(step)
    },
    [halt],
  )

  /** Al soltar el lienzo sigue de largo con la velocidad de la mano y se frena solo. */
  const fling = useCallback(
    (vx: number, vy: number) => {
      const el = scrollRef.current
      if (!el) return
      halt()
      let left = el.scrollLeft
      let top = el.scrollTop
      let before = performance.now()
      const step = (now: number) => {
        const dt = Math.min(0.05, Math.max(0, now - before) / 1000)
        before = now
        left += vx * dt
        top += vy * dt
        const decay = Math.exp(-3.4 * dt)
        vx *= decay
        vy *= decay
        el.scrollLeft = left
        el.scrollTop = top
        coast.current = Math.hypot(vx, vy) > 12 ? requestAnimationFrame(step) : 0
      }
      coast.current = requestAnimationFrame(step)
    },
    [halt],
  )

  const scrollToPage = useCallback(
    (page: number, smooth: boolean) => {
      const next = Math.max(0, Math.min(last, page))
      target.current = next
      if (smooth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        glide(next * pitch(), 8)
        return
      }
      halt()
      scrollRef.current?.scrollTo({ left: next * pitch(), behavior: "instant" })
    },
    [last, glide, halt],
  )

  const turn = useCallback((by: number) => scrollToPage(target.current + by, true), [scrollToPage])

  // El zoom, como en un lienzo: el punto agarrado queda siempre debajo de los dedos.
  // Mientras dura el gesto se mueve un `transform`, que no recalcula nada; al soltar,
  // la escala pasa a `--s` y la posición al scroll, y el texto vuelve a ser nítido.
  const grab = useCallback((x: number, y: number): Grip | null => {
    const strip = stripRef.current
    const el = scrollRef.current
    if (!strip || !el) return null
    halt()
    const all = sheets()
    const page =
      all.find((p) => {
        const b = p.getBoundingClientRect()
        return x >= b.left && x <= b.right
      }) ?? all[target.current]
    const box = page.getBoundingClientRect()
    const from = strip.getBoundingClientRect()
    return {
      page,
      fx: (x - box.left) / box.width,
      fy: (y - box.top) / box.height,
      px: x - from.left,
      py: y - from.top,
      ox: from.left + el.scrollLeft,
      oy: from.top + el.scrollTop,
      from: view.current.zoom,
      k: 1,
      x,
      y,
    }
  }, [halt])

  const hold = useCallback((g: Grip, k: number, x: number, y: number) => {
    const el = scrollRef.current!
    const most = Math.max(1, MAX_SCALE / view.current.whole)
    Object.assign(g, { k: Math.max(1 / g.from, Math.min(most / g.from, k)), x, y })
    const left = x - g.ox + el.scrollLeft - g.k * g.px
    const top = y - g.oy + el.scrollTop - g.k * g.py
    stripRef.current!.style.transform = `translate(${left}px, ${top}px) scale(${g.k})`
  }, [])

  const drop = useCallback(
    (g: Grip) => {
      const el = scrollRef.current!
      const strip = stripRef.current!
      const root = el.closest<HTMLElement>(".bk")!
      const before = g.page.getBoundingClientRect()
      const zoom = g.from * g.k < 1.06 ? 1 : g.from * g.k
      view.current.zoom = zoom
      strip.style.transform = ""
      root.style.setProperty("--s", String(view.current.whole * zoom))
      // A mano y no por React: el alto tiene que poder scrollear antes de mover el scroll.
      root.toggleAttribute("data-near", zoom > 1)
      setZoomed(zoom)
      const page = sheets().indexOf(g.page)
      if (zoom === 1) {
        el.scrollTop = 0
        scrollToPage(page, false)
      } else {
        target.current = page
        const box = g.page.getBoundingClientRect()
        el.scrollBy({ left: box.left + g.fx * box.width - g.x, top: box.top + g.fy * box.height - g.y, behavior: "instant" })
        // iOS puede recortar este scroll contra el largo de antes de agrandar: un cuadro
        // después se repite, si nadie movió nada en el medio.
        const { scrollLeft: left, scrollTop: top } = el
        cancelAnimationFrame(coast.current)
        coast.current = requestAnimationFrame(() => {
          coast.current = 0
          if (Math.abs(el.scrollLeft - left) + Math.abs(el.scrollTop - top) > 1) el.scrollTo({ left, top, behavior: "instant" })
        })
      }
      // Lo que el borde no dejó acomodar se desliza hasta su lugar.
      const after = g.page.getBoundingClientRect()
      const dx = before.left - after.left
      const dy = before.top - after.top
      if (Math.abs(dx) + Math.abs(dy) > 2 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        strip.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], {
          duration: 260,
          easing: "cubic-bezier(0.2, 0, 0, 1)",
        })
      }
      placeBall()
    },
    [scrollToPage, placeBall],
  )

  /** Acerca o aleja `to` veces alrededor de un punto; sin punto, el medio de la pantalla.
   *  Con `end`, el punto termina ahí en vez de quedarse quieto. */
  const zoomBy = (to: number, x?: number, y?: number, end?: { x: number; y: number }) => {
    const box = scrollRef.current!.getBoundingClientRect()
    x ??= box.left + box.width / 2
    y ??= box.top + box.height / 2
    const g = grab(x, y)
    if (!g) return
    const quick = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const start = performance.now()
    const step = (now: number) => {
      const p = quick ? 1 : Math.min(1, Math.max(0, now - start) / 300)
      const ease = 1 - Math.pow(1 - p, 3)
      hold(g, Math.pow(to, ease), x! + ((end?.x ?? x!) - x!) * ease, y! + ((end?.y ?? y!) - y!) * ease)
      if (p < 1) requestAnimationFrame(step)
      else drop(g)
    }
    requestAnimationFrame(step)
  }

  /** Acerca hasta que se lee, o vuelve a la hoja entera. */
  const toggleZoom = (x: number, y: number) => {
    const { whole, zoom } = view.current
    const readable = Math.max(0.72, Math.min(1.1, (clipHeight() - 20) / TALL))
    zoomBy(zoom > 1 ? 1 / zoom : Math.max(1.6, readable / whole), x, y)
  }

  /** Acerca hasta que `el` ocupa la pantalla, entero y en el medio. */
  const frame = (el: Element) => {
    const box = el.getBoundingClientRect()
    const table = scrollRef.current!.getBoundingClientRect()
    // Con el teléfono acostado la caja de herramientas va a la izquierda, sobre la hoja.
    const tools = document.querySelector(".bk-pill")?.getBoundingClientRect()
    const side = tools && tools.right < table.width / 3 ? tools.right + 12 : 16
    zoomBy(Math.min((table.width - 2 * side) / box.width, (table.height - 32) / box.height), box.left + box.width / 2, box.top + box.height / 2, {
      x: table.left + table.width / 2,
      y: table.top + table.height / 2,
    })
  }

  // El tamaño de la hoja, y el de cada sección para entrar en la suya.
  useIsoLayoutEffect(() => {
    const fit = () => {
      const root = scrollRef.current?.closest<HTMLElement>(".bk")
      if (!root) return
      const width = window.innerWidth
      const el = scrollRef.current!
      // Rotar la pantalla o abrir el teclado no pierde lo que se estaba mirando.
      const box = el.getBoundingClientRect()
      const kept = view.current.zoom > 1 ? grab(box.left + box.width / 2, box.top + box.height / 2) : null
      let whole = 1
      if (width < WIDE) {
        const room = clipHeight() - 4
        whole = Math.min((width - 36) / WIDE, Math.max(room / TALL, 0.3))
        root.style.setProperty("--dh", `${Math.min(TALL, room / whole)}px`)
      } else {
        root.style.removeProperty("--dh")
      }
      view.current.whole = whole
      root.style.setProperty("--s", String(whole * view.current.zoom))
      root.style.setProperty("--fit", String(whole))
      setSmall(whole < LEGIBLE)
      scrollRef.current?.querySelectorAll<HTMLElement>(".bk-fit:not([data-full])").forEach((el) => {
        const sheet = el.parentElement!
        let zoom = 1
        const fits = () => {
          el.style.setProperty("zoom", String(zoom))
          return sheet.scrollHeight <= sheet.clientHeight + 1
        }
        while (!fits() && zoom >= MIN_FIT) zoom -= 0.03
        el.style.setProperty("zoom", String(zoom < MIN_FIT ? 1 : zoom))
      })
      if (kept) drop(kept)
      else scrollToPage(target.current, false)
      placeBall()
    }
    fit()
    window.addEventListener("resize", fit)
    let alive = true
    void document.fonts.ready.then(() => alive && fit())
    return () => {
      alive = false
      window.removeEventListener("resize", fit)
    }
  }, [scrollToPage, grab, drop, placeBall])

  /** Las anclas (`/#contact`) caen en la hoja que tiene esa sección, o en la que se llama así. */
  const openHash = useCallback(
    (hash: string, smooth = true) => {
      const id = hash.slice(1)
      const page = id ? document.getElementById(id)?.closest<HTMLElement>(".bk-page") : null
      const i = sheets().findIndex((s) => (page ? s === page : s.dataset.page === id))
      if (i === -1) return false
      scrollToPage(i, smooth)
      return true
    },
    [scrollToPage],
  )

  /** Primero manda la entrada del historial: su `#` puede ser de por dónde se entró y no de
   *  dónde se estaba. Una recién abierta no trae hoja, y ahí vale el `#`. */
  const openHere = useCallback(
    (smooth: boolean) => {
      const back = window.history.state?.[PLACE]
      return (back && openHash(`#${back}`, smooth)) || openHash(window.location.hash, smooth)
    },
    [openHash],
  )

  // Al volver se abre donde se había dejado, antes de pintar.
  useIsoLayoutEffect(() => {
    if (!openHere(false) && lastPlace) openHash(`#${lastPlace}`, false)
  }, [openHere, openHash])

  useEffect(() => {
    // Volver también dispara `hashchange`, con el libro ya abierto en su hoja.
    const onHash = () => openHere(true)
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
  }, [openHere])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    let idle = 0
    const onScroll = () => {
      // Al irse puede quedar un scroll en camino, con el libro ya desmontado.
      if (!stripRef.current) return
      placeBall()
      // La que está al medio: agrandada, una hoja es más ancha que la pantalla.
      const page = Math.max(0, Math.min(last, Math.floor((el.scrollLeft + el.clientWidth / 2 - stripRef.current.offsetLeft - sheets()[0].offsetLeft) / pitch())))
      setIndex(page)
      window.clearTimeout(idle)
      idle = window.setTimeout(() => {
        if (spring.current.frame || coast.current) return
        target.current = page
        keepPlace(pages[page].id)
      }, 140)
    }

    let hand: { id: number; x: number; y: number; left: number; top: number; trail: [number, number, number][] } | null = null

    // Dos dedos amplían y arrastran a la vez; con uno, el scroll es el del sistema.
    let grip: Grip | null = null
    let spread = 1
    let release = 0
    const letGo = () => {
      if (grip) drop(grip)
      grip = null
    }
    const pinch = ({ touches: [a, b] }: TouchEvent) => ({
      x: (a.clientX + b.clientX) / 2,
      y: (a.clientY + b.clientY) / 2,
      d: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)),
    })
    const onTouchStart = (e: TouchEvent) => {
      // El dedo manda: si agarra una hoja en movimiento, el resorte la suelta.
      halt()
      if (e.touches.length > 1) hand = null
      if (e.touches.length !== 2 || (e.target as Element).closest("[aria-modal]")) return
      const at = pinch(e)
      spread = at.d
      grip = grab(at.x, at.y)
    }
    const onTouchMove = (e: TouchEvent) => {
      if (!grip) return
      if (e.cancelable) e.preventDefault()
      if (e.touches.length < 2) return
      const at = pinch(e)
      hold(grip, at.d / spread, at.x, at.y)
    }
    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) letGo()
    }
    // Safari además manda su propio gesto, que ampliaría la página con las barras.
    const onGesture = (e: Event) => e.preventDefault()

    // La rueda mueve las hojas de costado siguiendo a la mano, y quedan donde se paró.
    let lastEvent = 0
    let reading = false
    const onWheel = (e: WheelEvent) => {
      const over = e.target as Element
      if (over.closest("[aria-modal]")) return
      // El pellizco del trackpad llega como rueda con Ctrl.
      if (e.ctrlKey) {
        e.preventDefault()
        grip ??= grab(e.clientX, e.clientY)
        if (!grip) return
        hold(grip, grip.k * Math.exp(-Math.max(-40, Math.min(40, e.deltaY)) * 0.012), e.clientX, e.clientY)
        window.clearTimeout(release)
        release = window.setTimeout(letGo, 140)
        return
      }
      // De cerca se recorre como cualquier lienzo: para los dos lados.
      if (view.current.zoom > 1) return
      const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY)
      const delta = (sideways ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 40 : 1)
      const fresh = e.timeStamp - lastEvent > 180
      lastEvent = e.timeStamp

      if (fresh) {
        // Una hoja más larga que la pantalla primero se lee entera; recién el gesto
        // siguiente pasa de página.
        const sheet = over.closest(".bk-sheet")
        const room = sheet ? sheet.scrollHeight - sheet.clientHeight : 0
        reading = !sideways && !!sheet && room > 2 && (delta > 0 ? sheet.scrollTop < room - 1 : sheet.scrollTop > 0)
      }
      if (reading) return
      e.preventDefault()
      // El resorte corto es para la rueda de clics; al trackpad casi no se le nota.
      if (reduce.matches) el.scrollLeft += delta
      else glide((spring.current.frame ? spring.current.to : el.scrollLeft) + delta, 24)
    }

    // La mano: con el mouse se agarra cualquier parte del lienzo y se arrastra. Hasta
    // que no se mueve unos píxeles sigue siendo un click, y los links andan igual.
    const onPointerDown = (e: PointerEvent) => {
      dragged.current = false
      // Con una herramienta en la mano el navegador no scrollea: el dedo también arrastra.
      const drawing = ink().tool !== "hand"
      if ((e.pointerType !== "mouse" && !drawing) || e.button > 1 || (e.target as Element).closest("input, textarea, video, [data-drag-handle], [aria-modal]")) return
      // Lo que tiene su propia física se agarra solo: las burbujas de reflexiones con el
      // puntero, las pelotas de Docta también con la mano.
      const loose = { select: "[data-physics]", hand: "[data-toss]" }[activeTool() as string]
      if (loose && e.button === 0 && (e.target as Element).closest(loose)) return
      // El botón del medio prende el autoscroll de Windows; acá también arrastra.
      if (e.button === 1) e.preventDefault()
      halt()
      hand = { id: e.pointerId, x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop, trail: [] }
    }
    const onPointerMove = (e: PointerEvent) => {
      if (!hand || e.pointerId !== hand.id) return
      const dx = e.clientX - hand.x
      const dy = e.clientY - hand.y
      if (!dragged.current) {
        if (Math.hypot(dx, dy) < 5) return
        dragged.current = true
        el.setPointerCapture(hand.id)
        el.toggleAttribute("data-held", true)
      }
      el.scrollLeft = hand.left - dx
      if (view.current.zoom > 1) el.scrollTop = hand.top - dy
      hand.trail = [...hand.trail.filter(([t]) => e.timeStamp - t < 90), [e.timeStamp, e.clientX, e.clientY]]
    }
    const onPointerUp = (e: PointerEvent) => {
      if (!hand || e.pointerId !== hand.id) return
      const [first] = hand.trail.filter(([t]) => e.timeStamp - t < 90)
      hand = null
      el.toggleAttribute("data-held", false)
      if (!dragged.current || !first || e.type === "pointercancel" || reduce.matches) return
      const dt = Math.max(16, e.timeStamp - first[0]) / 1000
      fling((first[1] - e.clientX) / dt, view.current.zoom > 1 ? (first[2] - e.clientY) / dt : 0)
    }
    // Sin esto, arrastrar desde un link o una imagen se lleva el link y no el lienzo.
    const onDragStart = (e: DragEvent) => e.preventDefault()

    el.addEventListener("pointerdown", onPointerDown)
    el.addEventListener("pointermove", onPointerMove)
    el.addEventListener("pointerup", onPointerUp)
    el.addEventListener("pointercancel", onPointerUp)
    el.addEventListener("dragstart", onDragStart)
    el.addEventListener("scroll", onScroll, { passive: true })
    el.addEventListener("wheel", onWheel, { passive: false })
    el.addEventListener("touchstart", onTouchStart, { passive: true })
    el.addEventListener("touchmove", onTouchMove, { passive: false })
    el.addEventListener("touchend", onTouchEnd)
    el.addEventListener("touchcancel", onTouchEnd)
    el.addEventListener("gesturestart", onGesture)
    return () => {
      window.clearTimeout(idle)
      window.clearTimeout(release)
      el.removeEventListener("pointerdown", onPointerDown)
      el.removeEventListener("pointermove", onPointerMove)
      el.removeEventListener("pointerup", onPointerUp)
      el.removeEventListener("pointercancel", onPointerUp)
      el.removeEventListener("dragstart", onDragStart)
      el.removeEventListener("touchstart", onTouchStart)
      el.removeEventListener("touchmove", onTouchMove)
      el.removeEventListener("touchend", onTouchEnd)
      el.removeEventListener("touchcancel", onTouchEnd)
      el.removeEventListener("gesturestart", onGesture)
      el.removeEventListener("scroll", onScroll)
      el.removeEventListener("wheel", onWheel)
    }
  }, [last, pages, glide, fling, halt, grab, hold, drop, placeBall])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
      const el = e.target as HTMLElement
      if (el.closest("input, textarea, video")) return
      if (document.querySelector("[aria-modal]")) {
        // El navegador igual scrollearía las hojas de atrás.
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") e.preventDefault()
        return
      }
      const onControl = el.closest("a, button") !== null
      if (e.key === "ArrowRight" || e.key === "PageDown" || (e.key === " " && !e.shiftKey && !onControl)) turn(1)
      else if (e.key === "ArrowLeft" || e.key === "PageUp" || (e.key === " " && !onControl)) turn(-1)
      else if (e.key === "Home") scrollToPage(0, true)
      else if (e.key === "End") scrollToPage(last, true)
      else if (e.key.toLowerCase() === "l" && !onBoard && !e.repeat) toggleLines()
      else return
      e.preventDefault()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [turn, scrollToPage, last, onBoard, toggleLines])

  useEffect(() => {
    setPick(null)
    setLocked(onBoard)
  }, [index, onBoard])

  // Si con la herramienta mueven la palabra, la pelota va con su letra.
  const moves = useInk((s) => s.doc[pages[index].id]?.moves)
  useEffect(placeBall, [placeBall, moves])

  useIsoLayoutEffect(() => {
    const root = scrollRef.current?.closest<HTMLElement>(".bk")
    if (!lines || !root) return
    root.removeAttribute("data-lines")
    traceLines(root)
    root.setAttribute("data-lines", "")
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("[aria-modal]")) setLines(false)
    }
    window.addEventListener("keydown", onKey)
    return () => {
      root.removeAttribute("data-lines")
      window.removeEventListener("keydown", onKey)
    }
  }, [lines, index])

  // Tocar la hoja de al lado la trae; recién ahí sus links son links.
  const onPagesClick = (e: ReactMouseEvent) => {
    const at = e.target as Element
    // Con una herramienta en la mano nada es un link; el teclado (`detail` 0) sí entra.
    if (ink().tool !== "hand" && e.detail > 0) {
      if (at.closest(".bk-write")) return
      e.preventDefault()
      e.stopPropagation()
      return
    }
    if (dragged.current && e.detail > 0) {
      dragged.current = false
      e.preventDefault()
      e.stopPropagation()
      return
    }
    // `detail` es 0 cuando el click viene del teclado.
    if (e.detail === 0 || at.closest("[aria-modal]")) return
    const page = at.closest<HTMLElement>(".bk-page")
    const i = page ? sheets().indexOf(page) : -1
    const free = !at.closest("a, button, input, textarea, label, video, [data-board]")
    // El campo de contacto y el video: el toque ya escribe o reproduce, y además se
    // encuadran. De cerca, sólo si no entran.
    const framed = small && (i === index || near) ? at.closest("[data-frame]") : null
    if (framed && (!near || framed.getBoundingClientRect().width > window.innerWidth + 1)) {
      frame(framed)
      return
    }
    if (near) {
      // De cerca los links funcionan; dos toques sobre el papel alejan.
      if (e.detail === 2 && free) toggleZoom(e.clientX, e.clientY)
    } else if (i !== -1 && i !== index) {
      e.preventDefault()
      e.stopPropagation()
      scrollToPage(i, true)
      return
    } else if (page && small && !at.closest("[data-door]")) {
      e.preventDefault()
      e.stopPropagation()
      toggleZoom(e.clientX, e.clientY)
      return
    } else if (lines && free && !at.closest(".bk-kindle, .bk-board, [data-toss], [data-n]")) {
      // En líneas, tocar el papel vuelve a los colores: el tablero no tiene la caja.
      setLines(false)
      return
    }
    const hash = at.closest("a")?.getAttribute("href")
    if (hash?.startsWith("#") && openHash(hash)) e.preventDefault()
  }

  return (
    <main className="bk" data-tool={tool} data-lenis-prevent>
      <header className="bk-top" style={{ "--at": index, "--of": last } as CSSProperties}>
        <Link
          href="/"
          className="bk-home"
          onClick={(e) => {
            e.preventDefault()
            scrollToPage(0, true)
          }}
        >
          MV
          <span className="sr-only"> — Matias Vallejos, {tNav("home")}</span>
        </Link>
        <div className="bk-lang">
          <LocaleSwitcher at={index > 0 ? pages[index].id : ""} />
        </div>
        <nav className="bk-map" aria-label={t("contents")}>
          {pages.map((p, i) => {
            const sheet = SHEETS.find((s) => s.id === p.id)!
            const title = tSheet(sheet.title)
            return (
              <button key={p.id} type="button" style={{ "--i": i } as CSSProperties} aria-label={title} aria-current={i === index ? "page" : undefined} data-page={"href" in sheet ? "" : undefined} onClick={() => scrollToPage(i, true)}>
                <i />
                <span aria-hidden="true">{title}</span>
              </button>
            )
          })}
        </nav>
      </header>

      <div ref={scrollRef} className="bk-scroll" onClickCapture={onPagesClick}>
        <div className="bk-clip">
          <div ref={stripRef} className="bk-strip">
            <div className="bk-trail" aria-hidden="true">
              <div>
                <div className="bk-ball" data-copy />
                <div className="bk-ball" data-copy />
                <div ref={ballRef} className="bk-ball" />
              </div>
            </div>
            <div className="bk-trail bk-front" aria-hidden="true">
              <div ref={frontRef}>
                <div className="bk-ball">
                  <svg viewBox="0 0 100 100">
                    <path d="M41 31.5v37L71 50Z" />
                  </svg>
                </div>
              </div>
            </div>
            {pages.map((p) => (
              <div key={p.id} className="bk-page" data-page={p.id} data-orange={p.orange || undefined}>
                {/* Para el lector de pantalla ya está el `h2` de la hoja. */}
                <span className="bk-name" aria-hidden="true">
                  {tSheet(SHEETS.find((s) => s.id === p.id)!.title)}
                </span>
                <div className="bk-sheet bk-wide">
                  <div className="bk-fit" data-full={p.full ? "" : undefined}>
                    {p.node}
                    {/* En el tablero lo que se deja lo ven todos: no se raya, se pegan notas. */}
                    {p.id === "board" ? null : <InkLayer page={p.id} />}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Abajo a la izquierda, como en Excalidraw: con el dedo se puede pellizcar o tocar la
          hoja, pero nadie lo prueba si no ve que se puede. En desktop aparece de cerca. */}
      <div className="bk-zoom" role="group" aria-label={t("zoom.label")} data-on={near || undefined}>
        <button type="button" aria-label={t("zoom.out")} disabled={!near} onClick={() => zoomBy(1 / ZOOM_STEP)}>
          −
        </button>
        <button type="button" aria-label={t("zoom.reset")} disabled={!near} onClick={() => zoomBy(1 / view.current.zoom)}>
          {Math.round(zoomed * 100)}%
        </button>
        <button type="button" aria-label={t("zoom.in")} onClick={() => zoomBy(ZOOM_STEP)}>
          +
        </button>
      </div>
      <CordobaClock />
      {onBoard ? null : <Toolbox page={pages[index].id} cover={index === 0 && !near} lines={lines} onLines={toggleLines} />}
    </main>
  )
}
