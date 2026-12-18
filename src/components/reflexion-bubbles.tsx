"use client"

import { useEffect, useRef, useState } from "react"
import { useReducedMotion } from "framer-motion"
import { Link } from "@/i18n/navigation"
import { ReflexionSwipe } from "./reflexion-swipe"

export type BubbleItem = { slug: string; title: string }

// Tamaños y tintes se eligen por índice, no al azar: el servidor y el cliente
// tienen que renderizar lo mismo o React tira hydration mismatch.
// La burbuja tiene que dar lugar al título: el texto manda el tamaño, no al revés.
const SIZES = [244, 204, 228, 192, 236, 212]
const TINTS = [
  "bg-[#1C1917] text-[#E7E5E4]",
  "bg-[#12100E] text-[#D6D3D1]",
  "bg-[#211D1A] text-[#E7E5E4]",
  "bg-[#15120F] text-[#D6D3D1]",
]

const MORE_SIZE = 148

// Desde acá la sección es la pila con física; por debajo, las fichas que se deslizan
// (`reflexion-swipe`). Es el `md` de Tailwind: las clases y el JS cortan en el mismo píxel.
const DESKTOP_QUERY = "(min-width: 768px)"

/** La agarradera: proporcional a la burbuja, chica para no competir con el texto,
 *  pero nunca por debajo de lo que se puede agarrar con el dedo. */
function handleSize(bubble: number) {
  return Math.round(Math.min(34, Math.max(26, bubble * 0.12)))
}

/** Los seis puntitos de "esto se agarra", que es el ícono que todo el mundo ya leyó mil veces. */
function GripIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className="h-[11px] w-[11px]">
      <circle cx="5.5" cy="3.5" r="1.4" />
      <circle cx="10.5" cy="3.5" r="1.4" />
      <circle cx="5.5" cy="8" r="1.4" />
      <circle cx="10.5" cy="8" r="1.4" />
      <circle cx="5.5" cy="12.5" r="1.4" />
      <circle cx="10.5" cy="12.5" r="1.4" />
    </svg>
  )
}

type Node = {
  key: string
  size: number
  className: string
  content: React.ReactNode
  href: string
}

export function ReflexionBubbles({
  items,
  more,
}: {
  items: BubbleItem[]
  /** Burbuja final, más chica, que lleva al listado completo. */
  more?: { href: string; label: string }
}) {
  const sceneRef = useRef<HTMLDivElement>(null)
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([])
  const [live, setLive] = useState(false)
  const [desktop, setDesktop] = useState(false)
  const reduced = useReducedMotion()

  // En el teléfono la física no anda: no hay ancho para que la pila entre en la
  // escena, y el dedo que scrollea la página es el mismo que tendría que arrastrar.
  // Ahí va el deslizador, y matter-js ni se descarga.
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY)
    const apply = () => setDesktop(mq.matches)
    apply()
    mq.addEventListener("change", apply)
    return () => mq.removeEventListener("change", apply)
  }, [])

  const nodes: Node[] = [
    ...items.map((item, i) => ({
      key: item.slug,
      size: SIZES[i % SIZES.length],
      className: `${TINTS[i % TINTS.length]} ring-1 ring-[#3D3935]/70 hover:ring-[#FB923C]/70 px-9 shadow-xl shadow-[#080706]/70`,
      href: `/reflexiones/${item.slug}`,
      content: (
        <span className="font-serif text-[19px] md:text-[22px] leading-[1.25] tracking-[-0.01em] line-clamp-5 group-hover:text-white transition-colors">
          {item.title}
        </span>
      ),
    })),
    ...(more
      ? [
          {
            key: "__more",
            size: MORE_SIZE,
            className:
              "bg-[#0C0A09] border border-[#3D3935] hover:border-[#FB923C] gap-1.5",
            href: more.href,
            content: (
              <>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#A8A29E] group-hover:text-[#FAFAF9] transition-colors">
                  {more.label}
                </span>
                <span
                  className="font-mono text-[11px] text-[#8A857F] group-hover:text-[#FB923C] transition-colors duration-200"
                  aria-hidden="true"
                >
                  →
                </span>
              </>
            ),
          },
        ]
      : []),
  ]

  /**
   * Las burbujas caen, chocan entre sí, se apilan contra el piso y se pueden
   * agarrar y tirar por ahí. La física la corre matter-js sobre cuerpos invisibles;
   * lo único que se ve son estos links, a los que en cada frame se les copia la
   * posición y el ángulo del cuerpo que les toca.
   *
   * Hasta que monta —y siempre, si el sistema pide menos movimiento— se renderiza
   * la fila de siempre: sin JS la sección sigue siendo una lista de links.
   * Sólo en desktop: en mobile esta escena está oculta y el efecto ni arranca.
   */
  useEffect(() => {
    if (reduced || !desktop) return
    const scene = sceneRef.current
    if (!scene) return

    let stop = false
    let cleanup: (() => void) | undefined

    import("matter-js").then((mod) => {
      const Matter = mod.default ?? mod
      const { Engine, Runner, Bodies, Composite, Mouse, MouseConstraint, Body } = Matter
      if (stop) return

      const width = scene.clientWidth
      const height = scene.clientHeight
      if (!width || !height) return

      const engine = Engine.create()
      engine.gravity.y = 1

      // Las paredes suben bien por encima del borde de arriba: las burbujas entran
      // cayendo desde afuera y, por fuerte que se las tire, no se escapan de costado.
      const WALL = 200
      // El piso no va al ras del borde de abajo: la escena recorta lo que se sale, y
      // una burbuja apoyada contra el borde perdería ahí su contorno, su sombra y —
      // sobre todo — la agarradera, que va montada justo en el borde de abajo. El
      // margen da para la mitad de la agarradera más grande y unos píxeles de aire.
      const FLOOR_INSET = 24
      const walls = [
        Bodies.rectangle(width / 2, height - FLOOR_INSET + WALL / 2, width * 3, WALL, {
          isStatic: true,
        }),
        Bodies.rectangle(-WALL / 2, height / 2 - 400, WALL, height * 3 + 800, {
          isStatic: true,
        }),
        Bodies.rectangle(width + WALL / 2, height / 2 - 400, WALL, height * 3 + 800, {
          isStatic: true,
        }),
      ]

      const bodies = nodes.map((node, i) => {
        const r = node.size / 2
        // Entran escalonadas y desde distintas alturas, para que la pila quede
        // despareja en vez de caer como un bloque.
        const x = Math.min(Math.max(r + 12, (width / (nodes.length + 1)) * (i + 1)), width - r - 12)
        return Bodies.circle(x, -r - i * 220 - 40, r, {
          restitution: 0.42,
          friction: 0.02,
          frictionAir: 0.012,
          density: 0.0012,
        })
      })

      Composite.add(engine.world, [...walls, ...bodies])

      const mouse = Mouse.create(scene)
      const mouseConstraint = MouseConstraint.create(engine, {
        mouse,
        constraint: { stiffness: 0.16, damping: 0.1, render: { visible: false } },
      })
      Composite.add(engine.world, mouseConstraint)

      // matter se queda con la rueda y con el touch. Sin esto la página no scrollea
      // cuando el puntero pasa por encima de la sección, que es peor que no poder
      // arrastrar con el dedo.
      const m = mouse as unknown as Record<string, EventListener>
      scene.removeEventListener("wheel", m.mousewheel)
      scene.removeEventListener("DOMMouseScroll", m.mousewheel)
      scene.removeEventListener("touchstart", m.mousedown)
      scene.removeEventListener("touchmove", m.mousemove)
      scene.removeEventListener("touchend", m.mouseup)

      // Y también le sacamos el mousedown. De fábrica matter agarra el cuerpo apenas
      // se aprieta el botón en cualquier parte, así que un click normal ya movía la
      // burbuja: quedaba a mitad de camino entre "esto se clickea" y "esto se
      // arrastra". Se lo pasamos nosotros, y sólo cuando el apretón salió de la
      // agarradera.
      scene.removeEventListener("mousedown", m.mousedown)
      const grab = mouse as unknown as {
        mousedown: (e: { button: number; pageX: number; pageY: number }) => void
      }

      const runner = Runner.create()

      let frame = 0
      const draw = () => {
        bodies.forEach((body, i) => {
          const el = nodeRefs.current[i]
          if (!el) return
          const r = nodes[i].size / 2
          el.style.transform = `translate(${body.position.x - r}px, ${body.position.y - r}px) rotate(${body.angle}rad)`
        })
        frame = requestAnimationFrame(draw)
      }
      draw()

      // La caída es la entrada de la sección: las burbujas esperan arriba, fuera de
      // cuadro, y recién se sueltan cuando el estante entra en pantalla. Si el motor
      // arrancara al montar, el que baja scrolleando se encuentra la pila ya quieta
      // y se pierde justo lo único que hay para ver.
      const io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return
          io.disconnect()
          setLive(true)
          Runner.run(runner, engine)
        },
        { threshold: 0.3 },
      )
      io.observe(scene)

      // Click y arrastre dejan de pisarse porque viven en zonas distintas: la agarradera
      // es lo único que arrastra, y ahí el click no hace nada. Todo el resto de la
      // burbuja es un link y se comporta como un link. No hay umbrales ni adivinanzas
      // sobre qué quiso hacer la persona — lo dice el lugar donde apretó.
      let dragging = false
      const isHandle = (target: EventTarget | null) =>
        target instanceof Element && !!target.closest("[data-drag-handle]")

      const onDown = (e: PointerEvent) => {
        if (!isHandle(e.target)) return
        dragging = true
        grab.mousedown({ button: 0, pageX: e.pageX, pageY: e.pageY })
      }
      const onUp = () => {
        // El click llega justo después del pointerup, así que la bandera se baja un
        // tick más tarde: si se bajara acá, el click del arrastre todavía navegaría.
        if (dragging) setTimeout(() => (dragging = false), 0)
      }
      const onClick = (e: MouseEvent) => {
        if (dragging || isHandle(e.target)) {
          e.preventDefault()
          e.stopPropagation()
        }
      }

      scene.addEventListener("pointerdown", onDown)
      window.addEventListener("pointerup", onUp)
      scene.addEventListener("click", onClick, true)

      // Pasar el puntero por encima le da un empujoncito: la burbuja se corre para el
      // lado contrario al que viene el mouse y se acomoda sola, como si la rozaras.
      // Es lo que avisa que esto es algo con lo que se puede jugar, sin tener que
      // explicarlo. Con el antirrebote no se la puede hacer saltar yendo y viniendo.
      const NUDGE = 0.9
      const NUDGE_EVERY_MS = 500
      const lastNudge = new Array(bodies.length).fill(0)
      const onEnter = (i: number) => (e: PointerEvent) => {
        if (dragging) return
        const now = Date.now()
        if (now - lastNudge[i] < NUDGE_EVERY_MS) return
        lastNudge[i] = now
        const body = bodies[i]
        const rect = scene.getBoundingClientRect()
        const from = e.clientX - rect.left
        const away = Math.sign(body.position.x - from) || 1
        Body.applyForce(body, body.position, {
          x: away * body.mass * NUDGE * 0.0009,
          y: -body.mass * NUDGE * 0.0011,
        })
      }
      // Va en el link, que es el círculo, y no en el contenedor, que es el cuadrado
      // que lo envuelve: así el empujoncito sale al tocar la burbuja y no al pasar
      // por una esquina transparente donde no se ve nada.
      const enterHandlers = bodies.map((_, i) => onEnter(i))
      const circleOf = (i: number) => nodeRefs.current[i]?.firstElementChild ?? null
      bodies.forEach((_, i) => {
        circleOf(i)?.addEventListener("pointerenter", enterHandlers[i] as EventListener)
      })

      // Si cambia el ancho, las paredes y el piso se reacomodan.
      const onResize = () => {
        const w = scene.clientWidth
        const h = scene.clientHeight
        Body.setPosition(walls[0], { x: w / 2, y: h - FLOOR_INSET + WALL / 2 })
        Body.setPosition(walls[1], { x: -WALL / 2, y: h / 2 - 400 })
        Body.setPosition(walls[2], { x: w + WALL / 2, y: h / 2 - 400 })
      }
      window.addEventListener("resize", onResize)

      cleanup = () => {
        cancelAnimationFrame(frame)
        io.disconnect()
        window.removeEventListener("resize", onResize)
        window.removeEventListener("pointerup", onUp)
        scene.removeEventListener("pointerdown", onDown)
        scene.removeEventListener("click", onClick, true)
        bodies.forEach((_, i) => {
          circleOf(i)?.removeEventListener("pointerenter", enterHandlers[i] as EventListener)
        })
        Runner.stop(runner)
        Composite.clear(engine.world, false)
        Engine.clear(engine)
      }
    })

    return () => {
      stop = true
      cleanup?.()
    }
    // Los nodos se derivan de `items`/`more`, que no cambian mientras la sección vive.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, desktop, items.length, more?.href])

  if (nodes.length === 0) return null

  const swipe = (
    <div className="md:hidden">
      <ReflexionSwipe
        items={items.map((item, i) => ({ ...item, tint: TINTS[i % TINTS.length] }))}
        more={more}
      />
    </div>
  )

  // Sin movimiento: la fila de siempre, que es la que además se renderiza en el server.
  if (reduced) {
    return (
      <>
        {swipe}
        <ul className="hidden flex-wrap items-center gap-y-8 pl-[42px] pt-8 pb-10 md:flex">
          {nodes.map((node, i) => (
            <li
              key={node.key}
              style={{ width: node.size, height: node.size, marginLeft: -42 }}
              className="relative shrink-0"
            >
              <Link
                href={node.href}
                style={{ zIndex: nodes.length - i }}
                className={`group relative flex h-full w-full items-center justify-center rounded-full text-center transition-all duration-300 ${node.className}`}
              >
                {node.content}
              </Link>
            </li>
          ))}
        </ul>
      </>
    )
  }

  return (
    <>
      {swipe}
      <div
        ref={sceneRef}
        // `touch-pan-y` deja que el dedo scrollee la página sobre la sección (una tablet
        // ya cae de este lado del corte).
        className="relative mt-6 hidden h-[360px] w-full touch-pan-y overflow-hidden md:block"
      >
        {nodes.map((node, i) => (
          // La agarradera es hermana del link, no hija: así no hay nada que anular ni
          // que interceptar, porque apretarla nunca fue apretar el link. El que mueve
          // la física es este contenedor; adentro, cada uno en lo suyo.
          <div
            key={node.key}
            ref={(el) => {
              nodeRefs.current[i] = el
            }}
            style={{
              width: node.size,
              height: node.size,
              // Antes del primer frame se esconden arriba, fuera de cuadro, para que
              // no se vean amontonadas en la esquina mientras arranca el motor.
              transform: `translate(0px, ${-node.size - 80}px)`,
              opacity: live ? 1 : 0,
            }}
            className="absolute left-0 top-0 transition-opacity duration-300"
          >
            <Link
              href={node.href}
              className={`group flex h-full w-full cursor-pointer select-none items-center justify-center rounded-full text-center ${node.className}`}
            >
              {node.content}
            </Link>

            {/* Montada sobre el borde de abajo, mitad adentro y mitad afuera: se apoya
                en el contorno en vez de taparle el texto. El piso de la escena deja el
                aire necesario para que no la corte. */}
            <span
              data-drag-handle=""
              aria-hidden="true"
              style={{
                width: handleSize(node.size),
                height: handleSize(node.size),
                left: "50%",
                top: "100%",
              }}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 cursor-grab select-none items-center justify-center rounded-full border border-[#3D3935] bg-[#12100E] text-[#8A857F] shadow-lg shadow-black/50 transition-colors duration-200 hover:border-[#FB923C]/70 hover:text-[#FB923C] active:cursor-grabbing"
            >
              <GripIcon />
            </span>
          </div>
        ))}
      </div>
    </>
  )
}
