import { cache } from "react"
import { getAllNotes, getConceptsForNote } from "@/lib/notes"

/** El lienzo del grafo. La nota del medio es la pelota y su nombre va abajo. */
export const GRAPH = { w: 1000, h: 590, x: 500, y: 262, r: 36 } as const

/** Lo que ocupan la pelota y su nombre: ahí no entra ningún nodo. */
const TITLE = { left: 262, right: 738, top: 212, bottom: 372 }
const LINE = 13
const CHAR = 6.3
/** No todos los conceptos cuelgan a la misma distancia: si no, cada libro es un reloj. */
const FAR = [1, 0.62, 0.86, 0.5, 0.95, 0.74, 1.1]

export type GraphNode = { x: number; y: number; r: number; title: string }
export type GraphBook = GraphNode & { slug: string; author: string; lines: string[]; concepts: GraphNode[] }
export type NotesGraph = {
  books: GraphBook[]
  /** Pares de nodos, numerados libro por libro: primero el libro y después sus conceptos. */
  links: [number, number][]
}

/** Un título largo va en dos renglones parejos. */
function wrap(title: string): string[] {
  if (title.length <= 20) return [title]
  const cuts = [...title.matchAll(/ /g)].map((m) => m.index)
  const cut = cuts.sort((a, b) => Math.abs(a - title.length / 2) - Math.abs(b - title.length / 2))[0]
  return cut === undefined ? [title] : [title.slice(0, cut), title.slice(cut + 1)]
}

/**
 * El grafo de las notas, como lo dibuja Obsidian: cada libro es un nodo, sus conceptos
 * cuelgan de él, y además están los enlaces que las notas tienen entre sí.
 *
 * Nada está puesto a mano ni inventado: los enlaces salen del markdown que deja
 * `scripts/sync-notes.mjs`. La posición la da una simulación de fuerzas que corre una
 * vez, sin azar, así el HTML sale siempre igual.
 */
export const getNotesGraph = cache((): NotesGraph => {
  const notes = getAllNotes()
  // Los del mismo rubro quedan de vecinos.
  const rubros = ["Startup", "Psychology"]
  const rank = (category: string) => (rubros.indexOf(category) + rubros.length + 1) % (rubros.length + 1)
  const ordered = [...notes].sort((a, b) => rank(a.category) - rank(b.category))

  type Body = { x: number; y: number; vx: number; vy: number; title: string; book: number; degree: number; half?: number; tall?: number }
  const bodies: Body[] = []
  const at = new Map<string, number>()
  const links: [number, number][] = []
  const heads: number[] = []

  // Cuanto más tiene un libro, más vuelta le toca.
  const share = ordered.map((n) => 2.2 + Math.sqrt(getConceptsForNote(n.slug).length))
  const total = share.reduce((a, b) => a + b, 0)
  let turned = 0
  const texts: { from: number; content: string }[] = []

  ordered.forEach((note, b) => {
    const angle = ((turned + share[b] / 2) / total) * Math.PI * 2 - Math.PI * 0.75
    turned += share[b]
    const x = GRAPH.x + Math.cos(angle) * 360
    const y = GRAPH.h / 2 + Math.sin(angle) * 200
    const head = bodies.length
    const lines = wrap(note.title)
    heads.push(head)
    at.set(note.slug, head)
    bodies.push({ x, y, vx: 0, vy: 0, title: note.title, book: head, degree: 0, half: (Math.max(...lines.map((l) => l.length)) * CHAR) / 2 + 4, tall: lines.length * LINE + 8 })
    getConceptsForNote(note.slug).forEach((concept, i) => {
      const n = bodies.length
      const spin = i * 2.39996
      const away = 14 + Math.sqrt(i) * 9
      at.set(`${note.slug}/${concept.slug}`, n)
      bodies.push({ x: x + Math.cos(spin) * away, y: y + Math.sin(spin) * away, vx: 0, vy: 0, title: concept.title, book: head, degree: 0 })
      links.push([head, n])
      texts.push({ from: n, content: concept.content })
    })
  })

  const seen = new Set<string>()
  for (const { from, content } of texts) {
    for (const [, path] of content.matchAll(/\]\(\/notes\/([^)#]+)\)/g)) {
      const to = at.get(path)
      if (to === undefined || to === from) continue
      const pair: [number, number] = from < to ? [from, to] : [to, from]
      // El índice de un libro ya está unido a todo lo que tiene adentro.
      if (seen.has(pair.join()) || bodies[pair[1]].book === pair[0]) continue
      seen.add(pair.join())
      links.push(pair)
    }
  }
  for (const [a, b] of links) {
    bodies[a].degree++
    bodies[b].degree++
  }

  /** Hasta dónde llega lo que cuelga de un libro. */
  const reach = (book: Body) => 34 + Math.sqrt(book.degree) * 6.5

  for (let step = 0; step < 420; step++) {
    const heat = 1 - step / 420
    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i]
      for (let j = i + 1; j < bodies.length; j++) {
        const b = bodies[j]
        const dx = b.x - a.x || 0.01
        const dy = b.y - a.y || 0.01
        const d2 = Math.max(16, dx * dx + dy * dy)
        const kin = a.book === b.book
        if (!kin && d2 > 160 ** 2) continue
        const push = ((a.half && b.half ? 900 : kin ? 95 : 150) / d2) * heat
        // Dos puntos nunca se tocan, y dos libros se guardan el lugar de lo que les cuelga.
        const d = Math.sqrt(d2)
        const gap = a.half && b.half ? reach(a) + reach(b) + 34 : 11
        if (d < gap) {
          const apart = ((gap - d) / d) * (a.half && b.half ? 0.05 : 0.3)
          a.x -= dx * apart
          a.y -= dy * apart
          b.x += dx * apart
          b.y += dy * apart
        }
        a.vx -= dx * push * 0.1
        a.vy -= dy * push * 0.1
        b.vx += dx * push * 0.1
        b.vy += dy * push * 0.1
      }
    }
    for (const [a, b] of links) {
      const p = bodies[a]
      const q = bodies[b]
      const dx = q.x - p.x
      const dy = q.y - p.y
      const d = Math.hypot(dx, dy) || 1
      const hub = p.book === a && q.book === a
      const pull = ((d - (hub ? reach(p) * FAR[b % FAR.length] : 26)) / d) * (hub ? 0.09 : q.book === p.book ? 0.012 : 0.001)
      const weight = hub ? 0.05 : 1
      p.vx += dx * pull * weight
      p.vy += dy * pull * weight
      q.vx -= dx * pull
      q.vy -= dy * pull
    }
    for (const n of bodies) {
      n.vx *= 0.72
      n.vy *= 0.72
      n.x += Math.max(-9, Math.min(9, n.vx))
      n.y += Math.max(-9, Math.min(9, n.vy))
    }
    // El nombre de cada libro va debajo de su punto, y nada se le pone encima.
    for (const h of heads) {
      const b = bodies[h]
      for (const n of bodies) {
        if (n === b) continue
        const half = b.half! + (n.half ?? 7)
        const top = b.y + 5 - (n.half ? n.tall! + 14 : 5)
        const bottom = b.y + 12 + b.tall! + (n.half ? 12 : 7)
        const inX = half - Math.abs(n.x - b.x)
        if (inX <= 0 || n.y <= top || n.y >= bottom) continue
        const up = n.y - top
        const down = bottom - n.y
        if (Math.min(up, down) < inX) n.y += (up < down ? -up : down) * 0.5
        else n.x += Math.sign(n.x - b.x || 1) * inX * 0.5
      }
    }
    for (const n of bodies) {
      const half = n.half ?? 6
      const under = n.tall ? n.tall + 14 : 6
      const l = TITLE.left - half
      const r = TITLE.right + half
      const t = TITLE.top - under
      const b = TITLE.bottom + 8
      if (n.x > l && n.x < r && n.y > t && n.y < b) {
        const out = [n.x - l, r - n.x, n.y - t, b - n.y]
        const side = out.indexOf(Math.min(...out))
        if (side === 0) n.x = l
        else if (side === 1) n.x = r
        else n.y = side === 2 ? t : b
      }
      // Los libros se despegan del borde, para que lo suyo entre también de ese lado.
      const air = n.half ? reach(n) * 0.72 : 0
      n.x = Math.max(Math.max(half, air) + 14, Math.min(GRAPH.w - Math.max(half, air) - 14, n.x))
      n.y = Math.max(16 + air, Math.min(GRAPH.h - Math.max(under, air * 1.3), n.y))
    }
  }

  const round = (v: number) => Math.round(v * 10) / 10
  const node = (b: Body): GraphNode => ({ x: round(b.x), y: round(b.y), r: round(b.half ? 5 + Math.sqrt(b.degree) * 1.15 : 2.1 + Math.sqrt(b.degree) * 0.6), title: b.title })
  return {
    books: ordered.map((note, i) => ({
      ...node(bodies[heads[i]]),
      slug: note.slug,
      author: note.author,
      lines: wrap(note.title),
      concepts: bodies.slice(heads[i] + 1, heads[i + 1] ?? bodies.length).map(node),
    })),
    links,
  }
})
