"use client"

import type { CSSProperties } from "react"
import { useEffect, useRef } from "react"
import Image from "next/image"
import { useReducedMotion } from "framer-motion"
import { MEMBERS, STARTUPS } from "@/data/docta-valley"
import { activeTool } from "@/lib/ink"

const DIR = "/images/case-study/docta-valley"

// Los diámetros van en partes del ancho de la hoja; la física los lee del DOM.
const LOGO = 27
const PHOTO = 20
const PERSON = 11
const STARTUP = 9

type Ball = { src: string; name?: string; size: number; fit?: string }

/** Una persona, una empresa, una persona: así caen mezcladas. */
const mixed: Ball[] = STARTUPS.flatMap((s, i) => {
  const m = MEMBERS[i]
  return [
    // El logo de Trama ya es un círculo con una cola que se sale: va entero.
    { src: `${DIR}/startups/${s.img}`, name: s.name, size: STARTUP, fit: s.name === "Trama" ? "object-contain p-[14%]" : "object-cover scale-[1.08]" },
    ...(m ? [{ src: `${DIR}/members/${m.img}`, name: m.name, size: PERSON }] : []),
  ]
})

/**
 * Las pelotas de Docta Valley: el logo, los encuentros, los miembros y las startups.
 * Caen cuando la hoja entra en pantalla y se apilan contra el piso; si la hoja se va del
 * todo, vuelven arriba y caen de nuevo la próxima vez.
 *
 * Con el mouse se agarran y se tiran. En el teléfono el dedo pasa las hojas, así que ahí
 * sólo caen, salvo con la herramienta de mover en la mano.
 */
export function DoctaBalls({ href, label, photos }: { href: string; label: string; photos: string[] }) {
  const sceneRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  // Las grandes caen al medio de la tanda, para que quede gente abajo y gente encima.
  const balls: (Ball | null)[] = [
    ...mixed.slice(0, 6),
    { src: photos[0], size: PHOTO },
    ...mixed.slice(6, 9),
    null,
    ...mixed.slice(9, 12),
    { src: photos[1], size: PHOTO },
    ...mixed.slice(12),
  ]

  useEffect(() => {
    const scene = sceneRef.current
    if (reduced || !scene) return
    let stop = false
    let cleanup: (() => void) | undefined

    import("matter-js").then((mod) => {
      if (stop) return
      const { Engine, Runner, Bodies, Body, Composite, Constraint, Events } = mod.default ?? mod
      const els = Array.from(scene.children) as HTMLElement[]
      const engine = Engine.create()
      const runner = Runner.create()
      const bodies = els.map((el) =>
        Bodies.circle(0, 0, el.offsetWidth / 2, { restitution: 0.35, friction: 0.05, frictionAir: 0.008 }),
      )
      const WALL = 400
      const wall = (x: number, y: number, w: number, h: number) => Bodies.rectangle(x, y, w, h, { isStatic: true })
      let walls: Matter.Body[] = []
      Composite.add(engine.world, bodies)

      const draw = () =>
        els.forEach((el, i) => {
          const { position, angle } = bodies[i]
          const r = el.offsetWidth / 2
          el.style.transform = `translate(${position.x - r}px, ${position.y - r}px)`
          // Gira la pelota y no su nombre.
          ;(el.firstElementChild as HTMLElement).style.transform = `rotate(${angle}rad)`
        })

      /** Todas arriba, fuera de la hoja, escalonadas. El lugar sale del índice. */
      const lift = () => {
        const w = scene.clientWidth
        const h = scene.clientHeight
        Composite.remove(engine.world, walls)
        walls = [
          wall(w / 2, h + WALL / 2, w * 3, WALL),
          wall(-WALL / 2, h / 2 - 3000, WALL, h + 7000),
          wall(w + WALL / 2, h / 2 - 3000, WALL, h + 7000),
        ]
        Composite.add(engine.world, walls)
        let y = 0
        bodies.forEach((body, i) => {
          const r = els[i].offsetWidth / 2
          Body.scale(body, r / body.circleRadius!, r / body.circleRadius!)
          y -= r * 0.8
          Body.setPosition(body, { x: r + ((i * 0.618 + 0.2) % 1) * (w - 2 * r), y: y - r })
          Body.setVelocity(body, { x: 0, y: 0 })
          Body.setAngle(body, 0)
          Body.setAngularVelocity(body, (i % 2 ? 1 : -1) * 0.03)
          y -= r * 0.4
        })
        draw()
      }

      scene.dataset.live = ""
      lift()
      Events.on(engine, "afterUpdate", draw)
      // Son caras y logos: ruedan, pero como un tentempié vuelven siempre a quedar derechas.
      Events.on(engine, "beforeUpdate", () =>
        bodies.forEach((body) => Body.setAngularVelocity(body, body.angularVelocity * 0.94 - Math.sin(body.angle) * 0.012)),
      )

      let running = false
      const io = new IntersectionObserver(
        ([entry]) => {
          if (!running && entry.intersectionRatio >= 0.35) {
            running = true
            Runner.run(runner, engine)
          } else if (running && !entry.isIntersecting) {
            running = false
            Runner.stop(runner)
            lift()
          }
        },
        { threshold: [0, 0.35] },
      )
      io.observe(scene)

      let width = scene.clientWidth
      let height = scene.clientHeight
      const ro = new ResizeObserver(() => {
        if (scene.clientWidth === width && scene.clientHeight === height) return
        width = scene.clientWidth
        height = scene.clientHeight
        lift()
      })
      ro.observe(scene)

      // La hoja puede estar achicada: el puntero viene en píxeles de pantalla.
      const at = (e: PointerEvent) => {
        const box = scene.getBoundingClientRect()
        const scale = box.width / scene.clientWidth
        return { x: (e.clientX - box.left) / scale, y: (e.clientY - box.top) / scale }
      }
      let hold: Matter.Constraint | null = null
      let start = { x: 0, y: 0 }
      let thrown = false
      const onDown = (e: PointerEvent) => {
        thrown = false
        const tool = activeTool()
        if (e.button !== 0 || !(tool === "select" || (tool === "hand" && e.pointerType === "mouse"))) return
        const i = els.findIndex((el) => el.firstElementChild!.contains(e.target as globalThis.Node))
        if (i === -1) return
        const p = at(e)
        const body = bodies[i]
        start = p
        hold = Constraint.create({
          pointA: p,
          bodyB: body,
          pointB: { x: p.x - body.position.x, y: p.y - body.position.y },
          length: 0,
          stiffness: 0.12,
          damping: 0.1,
        })
        Composite.add(engine.world, hold)
      }
      const onMove = (e: PointerEvent) => {
        if (!hold) return
        const p = at(e)
        if (Math.hypot(p.x - start.x, p.y - start.y) > 5) thrown = true
        // Adentro de la hoja: tirando desde afuera, una pelota atravesaría la pared.
        hold.pointA = { x: Math.max(0, Math.min(width, p.x)), y: Math.max(0, Math.min(height, p.y)) }
      }
      const onUp = () => {
        if (hold) Composite.remove(engine.world, hold)
        hold = null
      }
      // Tirar la del logo no es abrirla.
      const onClick = (e: MouseEvent) => {
        if (thrown) e.preventDefault()
      }
      scene.addEventListener("pointerdown", onDown)
      scene.addEventListener("click", onClick)
      window.addEventListener("pointermove", onMove)
      window.addEventListener("pointerup", onUp)
      window.addEventListener("pointercancel", onUp)

      cleanup = () => {
        io.disconnect()
        ro.disconnect()
        scene.removeEventListener("pointerdown", onDown)
        scene.removeEventListener("click", onClick)
        window.removeEventListener("pointermove", onMove)
        window.removeEventListener("pointerup", onUp)
        window.removeEventListener("pointercancel", onUp)
        Runner.stop(runner)
        Composite.clear(engine.world, false)
        Engine.clear(engine)
        delete scene.dataset.live
        els.forEach((el) => el.style.removeProperty("transform"))
      }
    })

    return () => {
      stop = true
      cleanup?.()
    }
  }, [reduced])

  return (
    <div ref={sceneRef} className="bk-balls" data-physics>
      {balls.map((ball) =>
        ball ? (
          <div key={ball.src} style={{ "--d": ball.size } as CSSProperties}>
            <span data-toss>
              <Image src={ball.src} alt={ball.name ?? ""} fill sizes={ball.size === PHOTO ? "(max-width: 640px) 130px, 260px" : "(max-width: 640px) 72px, 150px"} className={ball.fit ?? "object-cover"} />
            </span>
            {ball.name ? <small aria-hidden="true">{ball.name}</small> : null}
          </div>
        ) : (
          <div key="logo" style={{ "--d": LOGO } as CSSProperties}>
            <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} data-toss data-door />
          </div>
        ),
      )}
    </div>
  )
}
