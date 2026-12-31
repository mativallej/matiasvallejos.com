"use client"

import { memo, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { useTranslations } from "next-intl"
import {
  COLORS,
  EMPTY,
  activeTool,
  addShape,
  bounds,
  clearSheet,
  commit,
  endText,
  ink,
  isTouched,
  loadInk,
  newId,
  nudgePick,
  outline,
  redo,
  removePick,
  setColor,
  setDoc,
  setDraft,
  setPan,
  setPick,
  setTool,
  shift,
  startText,
  stretch,
  undo,
  useInk,
  withShape,
  withSheet,
  without,
  type Pick,
  type Shape,
  type Sheet,
  type Tool,
} from "@/lib/ink"

const ORANGE = COLORS[1]
const NOTE = { w: 190, h: 150 }
/** Lo que se dibuja crece para compensar la escala de la hoja, hasta acá. En un teléfono la
 *  hoja es chica y una nota a tamaño entero la taparía. */
const most = () => (Math.min(window.innerWidth, window.innerHeight) < 640 ? 1.5 : 2.2)

/** Dónde cae un punto de la pantalla en la hoja, y a qué escala se la está viendo. */
function locate(origin: Element, e: { clientX: number; clientY: number }) {
  const box = origin.getBoundingClientRect()
  const k = box.width / 100 || 1
  return { x: Math.round((e.clientX - box.left) / k), y: Math.round((e.clientY - box.top) / k), k }
}

/** Una pieza de la página se recuerda por su camino en el DOM, que no cambia entre visitas. */
function pathOf(el: Element, fit: Element) {
  const path: number[] = []
  for (let at = el; at !== fit; at = at.parentElement!) path.unshift(Array.prototype.indexOf.call(at.parentElement!.children, at))
  return path.join(".")
}
const pieceBy = (fit: Element, path: string) =>
  path.split(".").reduce<Element | undefined>((el, i) => el?.children[Number(i)], fit) as HTMLElement | undefined

/** Qué se mueve al agarrar acá: la card, el ítem o el párrafo entero, no la letra tocada. */
function pieceOf(el: Element, fit: Element) {
  const piece = el.closest('[data-piece="all"]') ?? el.closest("li, [data-piece]") ?? el.closest("a, button, p")
  if (piece && piece !== fit && fit.contains(piece)) return piece
  // Lo que no es nada de eso se mueve solo si tiene algo para ver.
  const own = el instanceof HTMLImageElement || Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent?.trim())
  return own && el instanceof HTMLElement && fit.contains(el) && el !== fit ? el : null
}

/* ---------- la capa de cada hoja ---------- */

const Stroke = memo(function Stroke({ shape }: { shape: Shape }) {
  const d = outline(shape)
  const solid = shape.kind === "pen" || shape.kind === "mark"
  return (
    <g data-id={shape.id}>
      {solid ? (
        <path d={d} fill={shape.color} fillOpacity={shape.kind === "mark" ? 0.45 : 1} />
      ) : (
        <path d={d} fill="none" stroke={shape.color} strokeWidth={2 * shape.z} strokeLinecap="round" />
      )}
      {/* El trazo es finito; lo que se agarra es más ancho. */}
      <path d={d} className="bk-hit" strokeWidth={(solid ? 12 : 20) * shape.z} />
    </g>
  )
})

/** Donde se escribe. El texto escondido le da el tamaño al campo que va encima. */
function Writer({ page, shape }: { page: string; shape: Shape }) {
  const [text, setText] = useState(shape.text ?? "")
  const ref = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    ref.current?.focus({ preventScroll: true })
    ref.current?.setSelectionRange(text.length, text.length)
    // Sólo al abrir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <span className="bk-write">
      <span aria-hidden="true">{text}​</span>
      <textarea
        ref={ref}
        value={text}
        rows={1}
        spellCheck={false}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => endText(page, shape.id, text)}
        onKeyDown={(e) => {
          if (e.key === "Escape" || (e.key === "Enter" && (e.metaKey || e.ctrlKey))) e.currentTarget.blur()
        }}
      />
    </span>
  )
}

function Words({ page, shape, writing }: { page: string; shape: Shape; writing: boolean }) {
  const { x, y, w, h } = bounds(shape)
  const note = shape.kind === "note"
  return (
    <div
      data-id={shape.id}
      className="bk-words"
      data-note={note || undefined}
      style={{
        left: x,
        top: y,
        ...(note ? { width: w, minHeight: h, padding: 14 * shape.z } : { color: shape.color }),
        fontSize: (note ? 26 : 32) * shape.z,
      }}
    >
      {writing ? <Writer page={page} shape={shape} /> : shape.text}
    </div>
  )
}

/** El marco de lo elegido, con sus agarraderas. */
function PickBox({ pick, shape }: { pick: Pick; shape?: Shape }) {
  const ref = useRef<HTMLDivElement>(null)

  // Sin dependencias: lo elegido cambia de lugar en cada dibujo y el marco lo sigue.
  useLayoutEffect(() => {
    const box = ref.current!
    const origin = box.parentElement!
    const fit = origin.closest(".bk-fit")!
    const { k } = locate(origin, { clientX: 0, clientY: 0 })
    box.style.setProperty("--z", String(Math.min(2.2, 1 / Math.min(1, k))))
    const el = pick.piece ? pieceBy(fit, pick.piece) : origin.querySelector(`.bk-words[data-id="${pick.shape}"]`)
    let { x, y, w, h } = shape ? bounds(shape) : { x: 0, y: 0, w: 0, h: 0 }
    if (el) {
      const r = el.getBoundingClientRect()
      const o = origin.getBoundingClientRect()
      ;[x, y, w, h] = [(r.left - o.left) / k, (r.top - o.top) / k, r.width / k, r.height / k]
    }
    const pad = el && !shape ? 4 : 8
    Object.assign(box.style, { left: `${x - pad}px`, top: `${y - pad}px`, width: `${w + pad * 2}px`, height: `${h + pad * 2}px` })
    if (shape?.kind === "arrow") {
      box.querySelectorAll<HTMLElement>("[data-grip]").forEach((grip, i) => {
        grip.style.left = `${shape.pts[i * 2] - x + pad}px`
        grip.style.top = `${shape.pts[i * 2 + 1] - y + pad}px`
      })
    }
  })

  return (
    <div ref={ref} className="bk-pick" data-arrow={shape?.kind === "arrow" || undefined}>
      {shape?.kind === "arrow" ? (
        <>
          <i data-grip="0" />
          <i data-grip="1" />
        </>
      ) : shape ? (
        <i data-grip="size" />
      ) : null}
    </div>
  )
}

/** Pone cada pieza movida donde la dejaron. Es un componente y no un hook para que corra antes
 *  que el marco de lo elegido: si no, el marco mide la pieza un paso atrás. */
function Moves({ page, moves }: { page: string; moves: Sheet["moves"] }) {
  const moved = useRef(new Map<string, HTMLElement>())
  useLayoutEffect(() => {
    const fit = document.querySelector(`[data-page="${page}"] .bk-fit`)!
    moved.current.forEach((el, path) => {
      if (moves[path]) return
      el.style.translate = ""
      el.removeAttribute("data-moved")
      moved.current.delete(path)
    })
    for (const [path, [x, y]] of Object.entries(moves)) {
      const el = pieceBy(fit, path)
      if (!el?.style) continue
      if (!el.dataset.moved) {
        const { display, position } = getComputedStyle(el)
        el.dataset.moved = display === "inline" ? "inline" : position === "static" ? "static" : "free"
      }
      // `translate` y no `transform`, que ya lo usan los hovers y las animaciones.
      el.style.translate = `${x}px ${y}px`
      moved.current.set(path, el)
    }
  }, [page, moves])
  return null
}

/**
 * Lo rayado sobre una hoja. Va adentro de la hoja y no encima del libro, así acompaña
 * el zoom, el arrastre y el pasar de páginas sin que nadie lo mueva.
 */
export function InkLayer({ page }: { page: string }) {
  const sheet = useInk((s) => s.doc[page] ?? EMPTY)
  const draft = useInk((s) => (s.draft?.page === page ? s.draft.shape : null))
  const pick = useInk((s) => (s.pick?.page === page ? s.pick : null))
  const editing = useInk((s) => s.editing)

  const shapes = draft ? [...sheet.shapes, draft] : sheet.shapes
  const words = shapes.filter((s) => s.kind === "text" || s.kind === "note")
  const picked = pick?.shape ? sheet.shapes.find((s) => s.id === pick.shape) : undefined

  return (
    <div className="bk-ink">
      <Moves page={page} moves={sheet.moves} />
      <div className="bk-origin">
        {/* El resaltador va aparte porque se mezcla con lo que tiene abajo. */}
        <svg className="bk-marks" aria-hidden="true">
          {shapes.filter((s) => s.kind === "mark").map((s) => <Stroke key={s.id} shape={s} />)}
        </svg>
        {words.map((s) => (
          <Words key={s.id} page={page} shape={s} writing={editing === s.id} />
        ))}
        <svg className="bk-lines" aria-hidden="true">
          {shapes.filter((s) => s.kind !== "mark" && !words.includes(s)).map((s) => <Stroke key={s.id} shape={s} />)}
        </svg>
        {pick && (picked || pick.piece) ? <PickBox pick={pick} shape={picked} /> : null}
      </div>
    </div>
  )
}

/* ---------- la mano ---------- */

const KEYS: Record<string, Tool> = { h: "hand", v: "select", p: "pen", m: "mark", r: "rect", o: "oval", a: "arrow", t: "text", n: "note", e: "eraser" }

type Gesture = { move: (e: PointerEvent) => void; end: () => void; cancel: () => void }

/** Lo que hay debajo de un punto, sin contar el marco de lo elegido. */
function under(page: HTMLElement, x: number, y: number): Pick | null {
  const id = page.dataset.page!
  const fit = page.querySelector(".bk-fit")!
  for (const el of document.elementsFromPoint(x, y)) {
    if (el.closest(".bk-pick") || !page.contains(el)) continue
    const shape = el.closest<HTMLElement | SVGElement>("[data-id]")
    if (shape) return { page: id, shape: Number(shape.dataset.id) }
    if (el.closest("[data-physics]")) return null
    const piece = pieceOf(el, fit)
    if (piece) return { page: id, piece: pathOf(piece, fit) }
  }
  return null
}

const same = (a: Pick | null, b: Pick | null) => !!a && !!b && a.page === b.page && a.shape === b.shape && a.piece === b.piece

function begin(e: PointerEvent, page: HTMLElement): Gesture | null {
  const tool = activeTool()
  const id = page.dataset.page!
  const origin = page.querySelector(".bk-origin")!
  const from = locate(origin, e)
  const z = Math.min(most(), 1 / Math.min(1, from.k))
  const { doc: before, color, pick } = ink()
  const revert = () => setDoc(before)
  const drop = () => setDraft(null)
  const near = (x: number, y: number, by: number) => Math.hypot(x - from.x, y - from.y) * from.k < by

  if (tool === "pen" || tool === "mark") {
    const shape: Shape = { id: newId(), kind: tool, pts: [from.x, from.y], color: tool === "mark" ? ORANGE : color, z }
    setDraft({ page: id, shape })
    const box = origin.getBoundingClientRect()
    return {
      move: (ev) => {
        // El mouse informa más puntos que cuadros: con todos, la curva sale redonda.
        const steps = ev.getCoalescedEvents?.() ?? []
        for (const s of steps.length ? steps : [ev]) {
          shape.pts.push(Math.round(((s.clientX - box.left) / from.k) * 10) / 10, Math.round(((s.clientY - box.top) / from.k) * 10) / 10)
        }
        setDraft({ page: id, shape: { ...shape, pts: [...shape.pts] } })
      },
      end: () => {
        drop()
        addShape(id, { ...shape })
      },
      cancel: drop,
    }
  }

  if (tool === "rect" || tool === "oval" || tool === "arrow") {
    let shape: Shape | null = null
    const base: Shape = { id: newId(), kind: tool, pts: [], color, z }
    return {
      move: (ev) => {
        let { x, y } = locate(origin, ev)
        if (!shape && near(x, y, 5)) return
        if (ev.shiftKey) {
          const dx = x - from.x
          const dy = y - from.y
          if (tool === "arrow") {
            const turn = (Math.round(Math.atan2(dy, dx) / (Math.PI / 12)) * Math.PI) / 12
            x = from.x + Math.cos(turn) * Math.hypot(dx, dy)
            y = from.y + Math.sin(turn) * Math.hypot(dx, dy)
          } else {
            const side = Math.max(Math.abs(dx), Math.abs(dy))
            x = from.x + side * (Math.sign(dx) || 1)
            y = from.y + side * (Math.sign(dy) || 1)
          }
        }
        shape = { ...base, pts: [from.x, from.y, x, y] }
        setDraft({ page: id, shape })
      },
      end: () => {
        drop()
        if (!shape) return
        addShape(id, shape)
        setTool("select")
        setPick({ page: id, shape: shape.id })
      },
      cancel: drop,
    }
  }

  if (tool === "text" || tool === "note") {
    const w = NOTE.w * z
    const h = NOTE.h * z
    const pts = tool === "text" ? [from.x, from.y - 20 * z] : [from.x - w / 2, from.y - h / 2, from.x + w / 2, from.y + h / 2]
    return {
      move: () => {},
      end: () => startText(id, { id: newId(), kind: tool, pts, color, z, text: "" }),
      cancel: () => {},
    }
  }

  if (tool === "eraser") {
    let last = { x: e.clientX, y: e.clientY }
    const rub = (x: number, y: number) => {
      const steps = Math.max(1, Math.ceil(Math.hypot(x - last.x, y - last.y) / 5))
      const ids = new Set<number>()
      for (let i = 1; i <= steps; i++) {
        for (const el of document.elementsFromPoint(last.x + ((x - last.x) * i) / steps, last.y + ((y - last.y) * i) / steps)) {
          const hit = page.contains(el) && el.closest<HTMLElement | SVGElement>("[data-id]")
          if (hit) ids.add(Number(hit.dataset.id))
        }
      }
      last = { x, y }
      if (ids.size) setDoc(without(ink().doc, id, [...ids]))
    }
    rub(e.clientX, e.clientY)
    return { move: (ev) => rub(ev.clientX, ev.clientY), end: () => commit(before), cancel: revert }
  }

  // Elegir y mover.
  const target = e.target as Element
  const grip = target.closest<HTMLElement>("[data-grip]")?.dataset.grip
  const hit = under(page, e.clientX, e.clientY)
  const onBox = !!pick && !!target.closest(".bk-pick") && pick.page === id
  const held = onBox ? pick : hit
  if (!held) {
    setPick(null)
    return null
  }
  const shape = held.shape ? before[id]?.shapes.find((s) => s.id === held.shape) : undefined
  const words = shape?.kind === "text" || shape?.kind === "note"
  const again = same(pick, held)
  setPick(held)

  // Una pieza de la página no se puede perder afuera de su hoja.
  const fit = page.querySelector(".bk-fit")!
  const piece = held.piece ? pieceBy(fit, held.piece) : undefined
  const sheet = page.getBoundingClientRect()
  const box = piece?.getBoundingClientRect()
  const [mx, my] = (held.piece && before[id]?.moves[held.piece]) || [0, 0]
  const clamp = (v: number, low: number, high: number) => Math.max(Math.min(0, low), Math.min(Math.max(0, high), v))

  let moving = false
  return {
    move: (ev) => {
      const { x, y } = locate(origin, ev)
      if (!moving && near(x, y, 4)) return
      moving = true
      piece?.setAttribute("data-moving", "")
      const dx = x - from.x
      const dy = y - from.y
      if (shape) {
        setDoc(
          withShape(before, id, shape.id, () => {
            if (grip === "size") return stretch(shape, dx, dy)
            if (!grip) return shift(shape, dx, dy)
            const end = Number(grip) * 2
            return { ...shape, pts: shape.pts.map((v, i) => (i === end ? v + dx : i === end + 1 ? v + dy : v)) }
          }),
        )
      } else if (box && held.piece) {
        const path = held.piece
        const to = [
          mx + clamp(dx, (sheet.left - box.left) / from.k, (sheet.right - box.right) / from.k),
          my + clamp(dy, (sheet.top - box.top) / from.k, (sheet.bottom - box.bottom) / from.k),
        ] as const
        setDoc(withSheet(before, id, (s) => ({ moves: { ...s.moves, [path]: to } })))
      }
    },
    end: () => {
      piece?.removeAttribute("data-moving")
      if (moving) commit(before)
      // Tocar de nuevo un texto elegido lo abre; adentro de un marco, elige lo de abajo.
      else if (again && words && shape) startText(id, shape)
      else if (onBox && !grip) setPick(hit)
    },
    cancel: () => {
      piece?.removeAttribute("data-moving")
      revert()
    },
  }
}

/**
 * Los gestos y las teclas de las herramientas. Escuchan antes que el libro: lo que
 * agarra una herramienta no lo ve nadie más, y lo que no agarra (la mesa, el papel en
 * blanco con el puntero) sigue moviendo las hojas.
 */
export function useInkGestures(scrollRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    loadInk()

    let gesture: Gesture | null = null
    let pointer = -1
    const fingers = new Set<number>()
    const inWriter = (e: Event) => !!(e.target as Element).closest(".bk-write")
    const busy = () => activeTool() !== "hand"

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") fingers.add(e.pointerId)
      if (!busy() || inWriter(e)) return
      // El segundo dedo es un pellizco: lo que se estaba dibujando no cuenta.
      if (gesture || fingers.size > 1) {
        gesture?.cancel()
        gesture = null
        e.stopPropagation()
        return
      }
      const target = e.target as Element
      const page = target.closest<HTMLElement>(".bk-page")
      if (e.button !== 0 || !page || page.dataset.page === "board" || target.closest("[aria-modal]")) return
      const focused = document.activeElement
      if (focused instanceof HTMLElement) focused.blur()
      if (ink().tool === "select" && focused?.closest(".bk-write")) {
        e.stopPropagation()
        return
      }
      gesture = begin(e, page)
      if (!gesture) return
      e.stopPropagation()
      pointer = e.pointerId
      el.setPointerCapture(pointer)
    }
    const onMove = (e: PointerEvent) => {
      if (gesture && e.pointerId === pointer) gesture.move(e)
    }
    const onUp = (e: PointerEvent) => {
      fingers.delete(e.pointerId)
      if (!gesture || e.pointerId !== pointer) return
      const g = gesture
      gesture = null
      if (e.type === "pointercancel") g.cancel()
      else g.end()
    }
    // Sin foco ni selección de texto mientras se dibuja.
    const onMouseDown = (e: MouseEvent) => {
      if (busy() && !inWriter(e)) e.preventDefault()
    }
    const onDouble = (e: MouseEvent) => {
      if (activeTool() !== "select" || ink().editing) return
      const page = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>(".bk-page")
      if (!page || under(page, e.clientX, e.clientY)) return
      const { x, y, k } = locate(page.querySelector(".bk-origin")!, e)
      const z = Math.min(most(), 1 / Math.min(1, k))
      startText(page.dataset.page!, { id: newId(), kind: "text", pts: [x, y - 20 * z], color: ink().color, z, text: "" })
    }

    const onKey = (e: KeyboardEvent) => {
      const on = e.target as HTMLElement
      if (on.closest("input, textarea, video") || document.querySelector("[aria-modal]")) return
      const { tool, pick, past, future } = ink()
      const key = e.key.toLowerCase()
      const stop = () => e.preventDefault()
      if (e.metaKey || e.ctrlKey) {
        const again = key === "y" || (key === "z" && e.shiftKey)
        if (again && future.length) stop(), redo()
        else if (key === "z" && !again && past.length) stop(), undo()
        return
      }
      if (e.altKey) return
      if (key === " " && tool !== "hand" && !on.closest("a, button")) {
        stop()
        setPan(true)
      } else if (key === "escape" && tool !== "hand") {
        stop()
        if (pick) setPick(null)
        else setTool("hand")
      } else if (pick && (key === "delete" || key === "backspace")) {
        stop()
        removePick()
      } else if (pick && key.startsWith("arrow")) {
        stop()
        const by = e.shiftKey ? 1 : 8
        nudgePick(key === "arrowleft" ? -by : key === "arrowright" ? by : 0, key === "arrowup" ? -by : key === "arrowdown" ? by : 0)
      } else if (KEYS[key] && !e.repeat) {
        stop()
        setTool(KEYS[key])
      }
    }
    const onKeyUp = (e: KeyboardEvent) => e.key === " " && setPan(false)
    const onLeave = () => setPan(false)
    const onResize = () => setPick(null)

    el.addEventListener("pointerdown", onDown, true)
    el.addEventListener("mousedown", onMouseDown, true)
    el.addEventListener("dblclick", onDouble)
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onUp)
    window.addEventListener("keydown", onKey, true)
    window.addEventListener("keyup", onKeyUp)
    window.addEventListener("blur", onLeave)
    window.addEventListener("resize", onResize)
    return () => {
      setPan(false)
      setTool("hand")
      el.removeEventListener("pointerdown", onDown, true)
      el.removeEventListener("mousedown", onMouseDown, true)
      el.removeEventListener("dblclick", onDouble)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
      window.removeEventListener("keydown", onKey, true)
      window.removeEventListener("keyup", onKeyUp)
      window.removeEventListener("blur", onLeave)
      window.removeEventListener("resize", onResize)
    }
  }, [scrollRef])
}

/* ---------- la caja de herramientas ---------- */

/** Las que quedan en un teléfono: moverse, mover cosas, rayar, pegar una nota y borrar. */
const POCKET: Tool[] = ["hand", "select", "pen", "note", "eraser"]

const TOOLS: { tool: Tool; key: string; icon: ReactNode }[] = [
  { tool: "hand", key: "H", icon: <path d="M7 10.5V5.2a1.2 1.2 0 0 1 2.4 0V9m0-.5V3.8a1.2 1.2 0 0 1 2.4 0V9m0-.3V4.9a1.2 1.2 0 0 1 2.4 0V10m0-2.3a1.2 1.2 0 0 1 2.3 0v4.1c0 3-2 5.2-4.9 5.2-2.3 0-3.5-.9-4.6-2.7l-2.6-4.2c-.8-1.3 1-2.4 1.9-1.3L7 10.5" /> },
  { tool: "select", key: "V", icon: <path d="M4.5 3.8l3.9 12.4 2.3-5.5 5.5-2.3z" /> },
  { tool: "pen", key: "P", icon: <path d="M4 16l.9-3.6L13.6 3.7a1.6 1.6 0 0 1 2.3 0l.4.4a1.6 1.6 0 0 1 0 2.3L7.6 15.1zM12 5.3L14.7 8" /> },
  { tool: "mark", key: "M", icon: <path d="M7.2 11.2l5.6-7.4 4 3-5.6 7.4-3.4.4zM7.8 14.6L6.4 16H3.6l3.1-3.3M3.5 18h13" /> },
  { tool: "rect", key: "R", icon: <rect x="3.5" y="4.5" width="13" height="11" rx="1.5" /> },
  { tool: "oval", key: "O", icon: <ellipse cx="10" cy="10" rx="7" ry="6" /> },
  { tool: "arrow", key: "A", icon: <path d="M3.5 10h13M11.8 5.3l4.7 4.7-4.7 4.7" /> },
  { tool: "text", key: "T", icon: <path d="M4.5 6V4h11v2M10 4v12M7.8 16h4.4" /> },
  { tool: "note", key: "N", icon: <path d="M4 4h12v7.5L11.5 16H4zM16 11.5h-4.5V16" /> },
  { tool: "eraser", key: "E", icon: <path d="M8.2 16l-4-4a1.5 1.5 0 0 1 0-2.1l5.7-5.7a1.5 1.5 0 0 1 2.1 0l3.8 3.8a1.5 1.5 0 0 1 0 2.1L9.8 16zM7 7.1l5.9 5.9M8.2 16H16" /> },
]

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

/**
 * La caja de herramientas, en el margen. Arranca siempre en la mano: el libro primero
 * se lee, y rayarlo es algo que se elige.
 */
export function Toolbox({ page, cover, lines, onLines }: { page: string; cover: boolean; lines: boolean; onLines: () => void }) {
  const t = useTranslations("Book.tools")
  const tool = useInk((s) => s.tool)
  const color = useInk((s) => s.color)
  const used = useInk((s) => s.used)
  const back = useInk((s) => s.past.length > 0)
  const forth = useInk((s) => s.future.length > 0)
  const touched = useInk((s) => isTouched(s.doc[page]))
  const extra = tool !== "hand" || touched || back

  return (
    // Sin foco al hacer click: la barra espaciadora sigue siendo del libro.
    <div className="bk-tools" onMouseDown={(e) => e.preventDefault()}>
      <div className="bk-pill" role="toolbar" aria-label={t("label")}>
        {TOOLS.map(({ tool: name, key, icon }) => (
          <button key={name} type="button" aria-label={t(name)} aria-pressed={tool === name} aria-keyshortcuts={key} data-spare={!POCKET.includes(name) || undefined} onClick={() => setTool(name)}>
            <Icon>{icon}</Icon>
            <span aria-hidden="true">
              {t(name)} <kbd>{key}</kbd>
            </span>
          </button>
        ))}
        {/* No es una herramienta sino una forma de ver, y se combina con cualquiera. */}
        <button type="button" className="bk-lens" aria-label={t("lines")} aria-pressed={lines} aria-keyshortcuts="L" onClick={onLines}>
          <Icon>
            <circle cx="10" cy="10" r="6.5" />
            <path d="M10 3.5a6.5 6.5 0 0 0 0 13z" fill="currentColor" />
          </Icon>
          <span aria-hidden="true">
            {t("lines")} <kbd>L</kbd>
          </span>
        </button>
      </div>
      <div className="bk-pill" role="toolbar" aria-label={t("more")} data-off={!extra || undefined}>
        {COLORS.map((c, i) => (
          <button key={c} type="button" aria-label={t(i ? "orange" : "black")} aria-pressed={color === c} className="bk-swatch" onClick={() => setColor(c)}>
            <i style={{ background: c }} />
          </button>
        ))}
        <button type="button" aria-label={t("undo")} disabled={!back} onClick={undo}>
          <Icon>
            <path d="M7 4L3.5 7.5 7 11M4 7.5h7.5a4.3 4.3 0 0 1 0 8.6H8" />
          </Icon>
          <span aria-hidden="true">{t("undo")}</span>
        </button>
        <button type="button" data-spare aria-label={t("redo")} disabled={!forth} onClick={redo}>
          <Icon>
            <path d="M13 4l3.5 3.5L13 11m3-3.5H8.5a4.3 4.3 0 0 0 0 8.6H12" />
          </Icon>
          <span aria-hidden="true">{t("redo")}</span>
        </button>
        <button type="button" aria-label={t("clear")} disabled={!touched} onClick={() => clearSheet(page)}>
          <Icon>
            <path d="M5 3.5h7L15.5 7v9.5H5zM12 3.5V7h3.5M8 10l4 4M12 10l-4 4" />
          </Icon>
          <span aria-hidden="true">{t("clear")}</span>
        </button>
      </div>
      {cover && !used ? (
        <p className="bk-hint">
          <span aria-hidden="true">
            <svg viewBox="0 0 46 100" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M44 99C22 100 6 60 9 1" vectorEffect="non-scaling-stroke" />
            </svg>
            <svg viewBox="0 0 46 9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M3 9L9 1l7 7" />
            </svg>
          </span>
          {t("hint")}
        </p>
      ) : null}
    </div>
  )
}
