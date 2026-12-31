"use client"

import type { CSSProperties } from "react"
import { useEffect, useRef } from "react"
import { Link } from "@/i18n/navigation"
import { activeTool } from "@/lib/ink"
import type { NotesGraph as Graph } from "@/lib/notes-graph"

type Frame = { w: number; h: number; x: number; y: number; r: number }

/**
 * El grafo de Obsidian: la pelota es la nota del medio, los libros cuelgan de ella y de
 * cada libro, sus conceptos. Se abre desde la pelota a medida que la hoja llega.
 *
 * Con el mouse se agarra un nodo y lo que tiene enlazado lo sigue, como en Obsidian; al
 * soltarlo vuelve. Pasar por arriba apaga el resto. Sin JS queda el dibujo con sus links.
 */
export function NotesGraph({ graph, frame, title, children }: { graph: Graph; frame: Frame; title: string; children: React.ReactNode }) {
  const root = useRef<SVGSVGElement>(null)
  const tip = useRef<SVGTextElement>(null)

  // El primer número de cada libro: sus conceptos son los que siguen.
  const starts = graph.books.reduce<number[]>((acc, b) => [...acc, acc[acc.length - 1] + b.concepts.length + 1], [0])
  const nodes = graph.books.flatMap((b) => [b, ...b.concepts])
  const bookOf = (n: number) => starts.findLastIndex((s) => s <= n)

  useEffect(() => {
    const svg = root.current!
    const { books, links } = graph
    const nodes = books.flatMap((b) => [b, ...b.concepts])
    const near: number[][] = nodes.map(() => [])
    for (const [a, b] of links) {
      near[a].push(b)
      near[b].push(a)
    }
    const dots = nodes.map((_, i) => svg.querySelector<SVGCircleElement>(`[data-n="${i}"]`)!)
    const lines = [...svg.querySelectorAll<SVGLineElement>("[data-ends]")].map((el) => ({ el, ends: el.dataset.ends!.split(",").map(Number) }))
    // Cuánto se corrió cada nodo de su lugar, y a qué velocidad va.
    const move = nodes.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }))
    let held: { n: number; id: number; x: number; y: number; k: number; dx: number; dy: number; from: [number, number] } | null = null
    let dragged = false
    let frameId = 0

    const step = () => {
      let alive = !!held
      move.forEach((m, i) => {
        if (held?.n === i) {
          m.x = held.from[0] + held.dx
          m.y = held.from[1] + held.dy
          m.vx = m.vy = 0
          return
        }
        const count = near[i].length || 1
        let x = 0
        let y = 0
        for (const j of near[i]) {
          x += move[j].x / count
          y += move[j].y / count
        }
        m.vx = (m.vx + (x - m.x) * 0.14 - m.x * 0.025) * 0.84
        m.vy = (m.vy + (y - m.y) * 0.14 - m.y * 0.025) * 0.84
        if (Math.abs(m.x) + Math.abs(m.y) + Math.abs(m.vx) + Math.abs(m.vy) > 0.05) alive = true
      })
      move.forEach((m, i) => {
        m.x = alive ? m.x + m.vx : 0
        m.y = alive ? m.y + m.vy : 0
        const at = `translate(${m.x.toFixed(2)} ${m.y.toFixed(2)})`
        dots[i].setAttribute("transform", at)
        dots[i].parentElement!.querySelector(`[data-label="${i}"]`)?.setAttribute("transform", at)
      })
      for (const { el, ends } of lines) {
        ends.forEach((n, end) => {
          if (n < 0) return
          el.setAttribute(`x${end + 1}`, (nodes[n].x + move[n].x).toFixed(2))
          el.setAttribute(`y${end + 1}`, (nodes[n].y + move[n].y).toFixed(2))
        })
      }
      frameId = alive ? requestAnimationFrame(step) : 0
    }

    const name = (n: number | null) => {
      const el = tip.current!
      const title = n === null ? "" : nodes[n].title
      // Hay conceptos que son una frase entera.
      el.textContent = title.length > 64 ? `${title.slice(0, 62).trimEnd()}…` : title
      if (n === null) return
      // Cerca de un borde el nombre crece para adentro.
      const x = nodes[n].x + move[n].x
      el.setAttribute("text-anchor", x < frame.w * 0.3 ? "start" : x > frame.w * 0.7 ? "end" : "middle")
      el.setAttribute("x", String(x))
      el.setAttribute("y", String(nodes[n].y + move[n].y - 11))
    }
    const dotAt = (e: Event) => {
      const n = (e.target as Element).closest<SVGElement>("[data-n]")?.dataset.n
      return n === undefined ? null : Number(n)
    }
    const onOver = (e: PointerEvent) => {
      if (held || e.pointerType !== "mouse") return
      const n = dotAt(e)
      name(n !== null && !books.includes(nodes[n] as Graph["books"][number]) ? n : null)
    }
    const onDown = (e: PointerEvent) => {
      dragged = false
      const n = dotAt(e)
      // Con el dedo se sigue pasando de hoja.
      if (n === null || e.pointerType !== "mouse" || e.button !== 0 || activeTool() !== "hand") return
      const k = svg.querySelector("[data-ball]")!.getBoundingClientRect().width / (frame.r * 2)
      held = { n, id: e.pointerId, x: e.clientX, y: e.clientY, k, dx: 0, dy: 0, from: [move[n].x, move[n].y] }
    }
    const onMove = (e: PointerEvent) => {
      if (!held || e.pointerId !== held.id) return
      if (!dragged && Math.hypot(e.clientX - held.x, e.clientY - held.y) < 5) return
      if (!dragged) name(null)
      dragged = true
      held.dx = (e.clientX - held.x) / held.k
      held.dy = (e.clientY - held.y) / held.k
      svg.toggleAttribute("data-held", true)
      frameId ||= requestAnimationFrame(step)
    }
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== held?.id) return
      held = null
      svg.toggleAttribute("data-held", false)
    }
    // Soltar un nodo no abre el libro. En captura, antes de que el link navegue.
    const onClick = (e: MouseEvent) => {
      if (!dragged || e.detail === 0) return
      dragged = false
      e.preventDefault()
      e.stopPropagation()
    }

    svg.addEventListener("pointerover", onOver)
    svg.addEventListener("pointerdown", onDown)
    svg.addEventListener("click", onClick, true)
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onUp)
    return () => {
      cancelAnimationFrame(frameId)
      svg.removeEventListener("pointerover", onOver)
      svg.removeEventListener("pointerdown", onDown)
      svg.removeEventListener("click", onClick, true)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
    }
  }, [graph, frame])

  const line = ([a, b]: [number, number]) => (
    <line key={`${a}-${b}`} data-ends={`${a},${b}`} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} />
  )
  const between = graph.links.filter(([a, b]) => bookOf(a) !== bookOf(b))

  return (
    <svg ref={root} className="bk-graph" viewBox={`0 0 ${frame.w} ${frame.h}`} role="group" aria-label={title} style={{ "--cx": `${frame.x}px`, "--cy": `${frame.y}px` } as CSSProperties}>
      {/* Las notas que se citan entre libros. Aparecen cuando ya está todo en su lugar. */}
      <g className="bk-enter" data-between>
        {between.map(line)}
      </g>
      {graph.books.map((book, i) => {
        const from = Math.hypot(book.x - frame.x, book.y - frame.y)
        const rim = frame.r / from
        return (
          <Link key={book.slug} href={`/notes/${book.slug}`} aria-label={`${book.title}, ${book.author}`} data-door>
            <g className="bk-enter" style={{ "--lag": ((i * 5) % graph.books.length) * 0.022 } as CSSProperties}>
              <line data-ends={`-1,${starts[i]}`} x1={frame.x + (book.x - frame.x) * rim} y1={frame.y + (book.y - frame.y) * rim} x2={book.x} y2={book.y} />
              {graph.links.filter(([a, b]) => bookOf(a) === i && bookOf(b) === i).map(line)}
              {book.concepts.map((c, n) => (
                <circle key={n} data-n={starts[i] + n + 1} data-toss cx={c.x} cy={c.y} r={c.r} />
              ))}
              <circle data-n={starts[i]} data-toss data-book cx={book.x} cy={book.y} r={book.r} />
              <text data-label={starts[i]} textAnchor="middle">
                {book.lines.map((text, n) => (
                  <tspan key={n} x={book.x} y={book.y + book.r + 13 + n * 13}>
                    {n ? ` ${text}` : text}
                  </tspan>
                ))}
              </text>
            </g>
          </Link>
        )
      })}
      <circle data-ball cx={frame.x} cy={frame.y} r={frame.r} fill="none" />
      {children}
      <text ref={tip} data-tip aria-hidden="true" />
    </svg>
  )
}
