"use client"

import { useSyncExternalStore } from "react"
import { getStroke } from "perfect-freehand"

/**
 * Lo que se raya sobre el libro de la home: los trazos, y las piezas de la página
 * que alguien movió de lugar.
 *
 * Es de quien lo raya: vive en su navegador y no lo ve nadie más. Lo movido dura lo que
 * dura la visita; los trazos quedan. Las coordenadas
 * van contra el centro de la hoja, que es donde está centrado el contenido, así un
 * subrayado sigue sobre su frase aunque cambie el tamaño de la ventana.
 */
export type Tool = "hand" | "select" | "pen" | "mark" | "rect" | "oval" | "arrow" | "text" | "note" | "eraser"

export type Shape = {
  id: number
  kind: "pen" | "mark" | "rect" | "oval" | "arrow" | "text" | "note"
  /** x e y intercalados. Las formas tienen dos puntos; el texto, uno. */
  pts: number[]
  color: string
  /** Cuánto se agranda el trazo para que en una hoja achicada se vea igual de grueso. */
  z: number
  text?: string
}

type Move = readonly [number, number]
export type Sheet = { shapes: readonly Shape[]; moves: Readonly<Record<string, Move>> }
type Doc = Readonly<Record<string, Sheet>>

/** Lo elegido: un trazo por su número, o una pieza de la página por su camino en el DOM. */
export type Pick = { page: string; shape?: number; piece?: string }

type State = {
  tool: Tool
  /** Con la barra apretada la herramienta es la mano, hasta que se suelta. */
  pan: boolean
  color: string
  doc: Doc
  past: readonly Doc[]
  future: readonly Doc[]
  draft: { page: string; shape: Shape } | null
  pick: Pick | null
  editing: number | null
  /** Ya agarró una herramienta alguna vez: la ayuda de la tapa no hace falta. */
  used: boolean
}

export const COLORS = ["#12100E", "#FB923C"] as const

const KEY = "libro"
export const EMPTY: Sheet = { shapes: [], moves: {} }
const START: State = {
  tool: "hand",
  pan: false,
  color: COLORS[0],
  doc: {},
  past: [],
  future: [],
  draft: null,
  pick: null,
  editing: null,
  used: true,
}

let state = START
const listeners = new Set<() => void>()
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch }
  listeners.forEach((fn) => fn())
}

const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => void listeners.delete(fn)
}

export const ink = () => state
export const activeTool = (): Tool => (state.pan ? "hand" : state.tool)

export function useInk<T>(read: (s: State) => T) {
  return useSyncExternalStore(
    subscribe,
    () => read(state),
    () => read(START),
  )
}

// En una ventana privada el almacenamiento puede no estar: se raya igual, sin guardar.
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ doc: state.doc, used: state.used }))
  } catch {}
}

export function loadInk() {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? "{}")
    // Los trazos vuelven; las piezas movidas, no. Se guardan por su camino en el DOM, así que
    // un cambio en la hoja le correría el lugar a otra cosa, y un titular movido sin querer
    // quedaba cortado para siempre. La página abre siempre como es.
    const doc: Doc = Object.fromEntries(
      Object.entries((kept.doc ?? {}) as Doc).map(([page, { shapes }]) => [page, { shapes, moves: {} }]),
    )
    set({ doc, past: [], future: [], used: kept.used ?? false })
  } catch {
    set({ used: false })
  }
}

/** En el tablero no hay herramientas: se entra con la mano y las teclas no las cambian. */
let locked = false
export function setLocked(on: boolean) {
  locked = on
  if (on && state.tool !== "hand") setTool("hand")
}

export function setTool(tool: Tool) {
  if (locked && tool !== "hand") return
  set({ tool, pick: null, used: state.used || tool !== "hand" })
  save()
}
export function setPan(pan: boolean) {
  if (state.pan !== pan) set({ pan })
}
export function setPick(pick: Pick | null) {
  if (state.pick !== pick) set({ pick })
}
export const setDraft = (draft: State["draft"]) => set({ draft })
/** Cambia el dibujo sin anotarlo en la historia: es lo que pasa durante un arrastre. */
export const setDoc = (doc: Doc) => set({ doc })

/** Cierra un cambio: lo que había antes queda para deshacer. */
export function commit(before: Doc) {
  if (state.doc === before) return
  set({ past: [...state.past.slice(-99), before], future: [] })
  save()
}

const change = (doc: Doc) => {
  const before = state.doc
  setDoc(doc)
  commit(before)
}

export function undo() {
  const doc = state.past.at(-1)
  if (!doc) return
  set({ doc, past: state.past.slice(0, -1), future: [state.doc, ...state.future], pick: null })
  save()
}

export function redo() {
  const [doc, ...future] = state.future
  if (!doc) return
  set({ doc, past: [...state.past, state.doc], future, pick: null })
  save()
}

export const withSheet = (doc: Doc, page: string, fn: (s: Sheet) => Partial<Sheet>): Doc => {
  const sheet = doc[page] ?? EMPTY
  return { ...doc, [page]: { ...sheet, ...fn(sheet) } }
}
export const withShape = (doc: Doc, page: string, id: number, fn: (s: Shape) => Shape) =>
  withSheet(doc, page, (s) => ({ shapes: s.shapes.map((x) => (x.id === id ? fn(x) : x)) }))
export const without = (doc: Doc, page: string, ids: number[]) =>
  withSheet(doc, page, (s) => ({ shapes: s.shapes.filter((x) => !ids.includes(x.id)) }))

/** Deja la hoja como vino. */
export function clearSheet(page: string) {
  if (isTouched(state.doc[page])) change(withSheet(state.doc, page, () => EMPTY))
  set({ pick: null })
}
export const isTouched = (sheet?: Sheet) => !!sheet && (sheet.shapes.length > 0 || Object.keys(sheet.moves).length > 0)

export function setColor(color: string) {
  set({ color })
  const { pick, doc } = state
  if (pick?.shape) change(withShape(doc, pick.page, pick.shape, (s) => ({ ...s, color })))
}

/** Borra el trazo elegido. Una pieza de la página no se borra: vuelve a su lugar. */
export function removePick() {
  const { pick, doc } = state
  if (!pick) return
  if (pick.shape) change(without(doc, pick.page, [pick.shape]))
  else
    change(
      withSheet(doc, pick.page, ({ moves }) => ({
        moves: Object.fromEntries(Object.entries(moves).filter(([path]) => path !== pick.piece)),
      })),
    )
  set({ pick: null })
}

export function nudgePick(dx: number, dy: number) {
  const { pick, doc } = state
  if (!pick) return
  const { shape, piece } = pick
  if (shape) change(withShape(doc, pick.page, shape, (s) => shift(s, dx, dy)))
  else if (piece) {
    const [x, y] = doc[pick.page]?.moves[piece] ?? [0, 0]
    change(withSheet(doc, pick.page, (s) => ({ moves: { ...s.moves, [piece]: [x + dx, y + dy] } })))
  }
}

export function addShape(page: string, shape: Shape) {
  change(withSheet(state.doc, page, (s) => ({ shapes: [...s.shapes, shape] })))
}

// Un texto nuevo y su primera edición son un solo paso para deshacer.
let written: Doc = {}
export function startText(page: string, shape: Shape) {
  written = state.doc
  if (!state.doc[page]?.shapes.includes(shape)) setDoc(withSheet(state.doc, page, (s) => ({ shapes: [...s.shapes, shape] })))
  set({ tool: "select", editing: shape.id, pick: null })
}
export function endText(page: string, id: number, text: string) {
  if (state.editing !== id) return
  const had = written[page]?.shapes.find((s) => s.id === id)
  const kept = text.trim() ? withShape(state.doc, page, id, (s) => ({ ...s, text })) : without(state.doc, page, [id])
  set({ editing: null, doc: had ? (had.text === text ? written : kept) : text.trim() ? kept : written })
  commit(written)
}

export const newId = () => Math.floor(Math.random() * 2 ** 31) + 1

/* ---------- geometría ---------- */

const tenth = (n: number) => Math.round(n * 10) / 10
export const shift = (s: Shape, dx: number, dy: number): Shape => ({
  ...s,
  pts: s.pts.map((v, i) => tenth(v + (i % 2 ? dy : dx))),
})

export function bounds({ pts }: Shape) {
  const xs = pts.filter((_, i) => i % 2 === 0)
  const ys = pts.filter((_, i) => i % 2 === 1)
  const x = Math.min(...xs)
  const y = Math.min(...ys)
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y }
}

/** Estira un trazo desde su esquina de arriba a la izquierda. */
export function stretch(s: Shape, dx: number, dy: number): Shape {
  const b = bounds(s)
  if (s.kind === "text") return { ...s, z: Math.max(0.5, s.z * (1 + dx / 160)) }
  const least = s.kind === "note" ? 90 : 8
  const kx = Math.max(least, b.w + dx) / Math.max(1, b.w)
  const ky = Math.max(least, b.h + dy) / Math.max(1, b.h)
  return { ...s, pts: s.pts.map((v, i) => tenth(i % 2 ? b.y + (v - b.y) * ky : b.x + (v - b.x) * kx)) }
}

// El azar sale del número del trazo: el temblor de cada forma es siempre el mismo.
function dice(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296 - 0.5
  }
}

/** Una línea a mano: dos pasadas que no coinciden del todo. */
function line(roll: () => number, x1: number, y1: number, x2: number, y2: number, z: number) {
  const len = Math.hypot(x2 - x1, y2 - y1)
  const off = Math.min(4 * z, len / 10)
  const belly = 0.2 + (roll() + 0.5) * 0.2
  let d = ""
  for (const pass of [1, 0.5]) {
    const o = () => roll() * off * pass
    const bx = ((y2 - y1) / 100) * roll() * 2
    const by = ((x1 - x2) / 100) * roll() * 2
    d += `M${x1 + o()} ${y1 + o()}C${x1 + bx + (x2 - x1) * belly + o()} ${y1 + by + (y2 - y1) * belly + o()} ${x1 + bx + (x2 - x1) * belly * 2 + o()} ${y1 + by + (y2 - y1) * belly * 2 + o()} ${x2 + o()} ${y2 + o()}`
  }
  return d
}

function oval(roll: () => number, cx: number, cy: number, rx: number, ry: number, z: number) {
  let d = ""
  for (const pass of [1, 0.6]) {
    const from = roll() * 0.8 - 1.6
    const wobble = Math.min(3.4 * z, Math.min(rx, ry) / 8) * pass
    const p = Array.from({ length: 12 }, (_, i) => {
      const a = from + (i * Math.PI) / 4
      return [cx + rx * Math.cos(a) + roll() * wobble * 2, cy + ry * Math.sin(a) + roll() * wobble * 2]
    })
    d += `M${p[1]}`
    // Se pasa un poco de largo, como cuando uno cierra un círculo a mano.
    for (let i = 1; i < 10; i++) {
      d += `C${p[i][0] + (p[i + 1][0] - p[i - 1][0]) / 6} ${p[i][1] + (p[i + 1][1] - p[i - 1][1]) / 6} ${p[i + 1][0] - (p[i + 2][0] - p[i][0]) / 6} ${p[i + 1][1] - (p[i + 2][1] - p[i][1]) / 6} ${p[i + 1]}`
    }
  }
  return d
}

/** El trazo de un lápiz o un marcador, como contorno para rellenar. */
function freehand({ kind, pts, z }: Shape) {
  const points = Array.from({ length: pts.length / 2 }, (_, i) => [pts[i * 2], pts[i * 2 + 1]])
  const edge = getStroke(points, kind === "mark" ? { size: 24 * z, thinning: 0, streamline: 0.6 } : { size: 5 * z, thinning: 0.6, streamline: 0.45 })
  if (!edge.length) return ""
  return `${edge.reduce((d, [x, y], i) => {
    const [nx, ny] = edge[(i + 1) % edge.length]
    return `${d}${i ? "" : `M${x} ${y}`}Q${tenth(x)} ${tenth(y)} ${tenth((x + nx) / 2)} ${tenth((y + ny) / 2)}`
  }, "")}Z`
}

export function outline(s: Shape) {
  const [x1, y1, x2, y2] = s.pts
  const roll = dice(s.id)
  if (s.kind === "rect") {
    return line(roll, x1, y1, x2, y1, s.z) + line(roll, x2, y1, x2, y2, s.z) + line(roll, x2, y2, x1, y2, s.z) + line(roll, x1, y2, x1, y1, s.z)
  }
  if (s.kind === "oval") return oval(roll, (x1 + x2) / 2, (y1 + y2) / 2, Math.abs(x2 - x1) / 2, Math.abs(y2 - y1) / 2, s.z)
  if (s.kind === "arrow") {
    // Apenas curva, como sale una flecha hecha de un tirón.
    const len = Math.hypot(x2 - x1, y2 - y1)
    const side = s.id % 2 ? 0.1 : -0.1
    const mx = (x1 + x2) / 2 + (y2 - y1) * side
    const my = (y1 + y2) / 2 - (x2 - x1) * side
    const o = () => roll() * Math.min(3 * s.z, len / 20)
    const at = Math.atan2(y2 - my, x2 - mx)
    const head = Math.min(22 * s.z, len / 2.5)
    const barb = (turn: number) => line(roll, x2, y2, x2 - head * Math.cos(at + turn), y2 - head * Math.sin(at + turn), s.z)
    return `M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}M${x1 + o()} ${y1 + o()}Q${mx + o() * 2} ${my + o() * 2} ${x2 + o()} ${y2 + o()}${barb(0.42)}${barb(-0.42)}`
  }
  return freehand(s)
}
