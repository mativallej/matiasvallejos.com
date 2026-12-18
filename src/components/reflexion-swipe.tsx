"use client"

import { useEffect, useRef, useState } from "react"
import { useReducedMotion } from "framer-motion"
import { Link } from "@/i18n/navigation"

type SwipeItem = { slug: string; title: string; tint: string }

// En mobile las burbujas son fichas del mismo tamaño: la del medio es la elegida y
// las vecinas esperan atrás, a los costados. Todas iguales porque acá el tamaño ya
// no cuenta nada: lo que dice cuál importa es estar al frente.
const SIZE = 216
// Con menos de cinco lugares el carrusel no puede ser infinito sin que se vea el
// salto: la ficha que da la vuelta cruzaría por delante. Con cinco o más, la que da
// la vuelta va siempre de un lugar invisible a otro invisible.
const MIN_SLOTS = 5
// Cuánto tiene que moverse el dedo de costado antes de que el gesto sea nuestro y
// no un toque ni un scroll de la página.
const DRAG_START = 8
// Para pasar de ficha alcanza con arrastrar esto, o con un golpe rápido más corto.
const SWIPE_MIN = 48
const FLICK_SPEED = 0.4 // px/ms
const FLICK_MIN = 16

/** Distancia con signo de `slot` al centro, dando la vuelta por el lado más corto. */
function offsetOf(slot: number, pos: number, slots: number) {
  let d = (((slot - pos) % slots) + slots) % slots
  if (d > slots / 2) d -= slots
  return d
}

/** El camino más corto de `from` a `to` en un círculo de `n`. */
function shortest(from: number, to: number, n: number) {
  let k = (((to - from) % n) + n) % n
  if (k > n / 2) k -= n
  return k
}

/**
 * Cómo se ve una ficha según su distancia al centro, que puede ser fraccionaria
 * mientras se arrastra. Hasta 1 es el viaje del centro al costado; de 1 a 2 se
 * achica, se esconde detrás y se apaga. De 2 en adelante no se ve.
 *
 * Las vecinas se oscurecen con una capa encima y no bajándoles la opacidad: una
 * ficha transparente deja ver la de atrás a través, y en pleno arrastre los dos
 * títulos quedaban uno encima del otro.
 */
function look(o: number, step: number) {
  const a = Math.abs(o)
  const sign = Math.sign(o)
  const near = Math.min(a, 1)
  const far = Math.min(Math.max(a - 1, 0), 1)
  return {
    x: sign * (near * step + far * step * 0.45),
    scale: 1 - near * 0.3 - far * 0.15,
    dim: near * 0.55 + far * 0.2,
    opacity: a >= 2 ? 0 : 1 - far,
    z: Math.round(100 - a * 10),
  }
}

export function ReflexionSwipe({
  items,
  more,
}: {
  items: SwipeItem[]
  more?: { href: string; label: string }
}) {
  const n = items.length
  // Las fichas se repiten hasta llenar cinco lugares: con dos reflexiones el círculo
  // es A B A B A B. Las copias no existen para el lector de pantalla ni para el Tab.
  const slots = n <= 1 ? n : n * Math.ceil(MIN_SLOTS / n)

  const [pos, setPos] = useState(0)
  const [drag, setDrag] = useState<number | null>(null)
  const [step, setStep] = useState(128)
  const stageRef = useRef<HTMLDivElement>(null)
  const gesture = useRef<{ id: number; x0: number; y0: number; t0: number; dragging: boolean } | null>(
    null,
  )
  const dragged = useRef(false)
  const reduced = useReducedMotion()

  const active = n > 0 ? ((pos % n) + n) % n : 0

  // La distancia entre el centro y el costado sale del ancho: en un teléfono angosto
  // las vecinas asoman menos, pero asoman siempre.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const fit = () => {
      if (!stage.clientWidth) return
      setStep(Math.round(Math.min(140, Math.max(96, stage.clientWidth * 0.34))))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(stage)
    return () => ro.disconnect()
  }, [])

  if (n === 0) return null

  const onPointerDown = (e: React.PointerEvent) => {
    dragged.current = false
    if (n < 2 || (e.pointerType === "mouse" && e.button !== 0)) return
    gesture.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: e.timeStamp, dragging: false }
  }

  const onPointerMove = (e: React.PointerEvent) => {
    const g = gesture.current
    if (!g || g.id !== e.pointerId) return
    const dx = e.clientX - g.x0
    const dy = e.clientY - g.y0
    if (!g.dragging) {
      if (Math.abs(dx) < DRAG_START) return
      // Si el dedo va más para abajo que de costado, es scroll de la página.
      if (Math.abs(dy) > Math.abs(dx)) {
        gesture.current = null
        return
      }
      g.dragging = true
      dragged.current = true
      stageRef.current?.setPointerCapture(e.pointerId)
    }
    setDrag(dx)
  }

  const onPointerUp = (e: React.PointerEvent) => {
    const g = gesture.current
    if (!g || g.id !== e.pointerId) return
    gesture.current = null
    if (!g.dragging) return
    const dx = e.clientX - g.x0
    const speed = Math.abs(dx) / Math.max(1, e.timeStamp - g.t0)
    setDrag(null)
    if (Math.abs(dx) >= SWIPE_MIN || (Math.abs(dx) >= FLICK_MIN && speed >= FLICK_SPEED)) {
      setPos((p) => p + (dx < 0 ? 1 : -1))
    }
  }

  const onPointerCancel = () => {
    gesture.current = null
    setDrag(null)
  }

  // Un arrastre no navega. Tocar una ficha del costado la trae al centro; sólo la
  // del centro abre la reflexión.
  const onClickCapture = (e: React.MouseEvent) => {
    if (dragged.current) {
      dragged.current = false
      e.preventDefault()
      e.stopPropagation()
      return
    }
    const slot = (e.target as Element).closest<HTMLElement>("[data-slot]")
    if (!slot) return
    const d = Number(slot.dataset.offset)
    if (d !== 0) {
      e.preventDefault()
      e.stopPropagation()
      setPos((p) => p + d)
    }
  }

  const p = drag === null ? 0 : Math.max(-1, Math.min(1, drag / step))
  const transition =
    drag !== null || reduced
      ? "none"
      : "transform 420ms cubic-bezier(0.22, 0.8, 0.3, 1), opacity 420ms ease"

  return (
    <div>
      <div
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onClickCapture={onClickCapture}
        // `touch-pan-y`: el scroll vertical sigue siendo de la página; el gesto de
        // costado es nuestro. El escenario va de borde a borde de la pantalla para
        // que las vecinas se corten contra el vidrio y no contra el margen.
        className="relative -mx-4 mt-4 h-[264px] touch-pan-y select-none overflow-hidden"
      >
        {Array.from({ length: slots }, (_, slot) => {
          const item = items[slot % n]
          const copy = slot >= n
          const d = offsetOf(slot, pos, slots)
          const v = look(d + p, step)
          return (
            <div
              key={slot}
              data-slot=""
              data-offset={d}
              aria-hidden={copy || undefined}
              className="absolute left-1/2 top-1/2 rounded-full shadow-xl shadow-[#080706]/70"
              style={{
                width: SIZE,
                height: SIZE,
                marginLeft: -SIZE / 2,
                marginTop: -SIZE / 2,
                transform: `translateX(${v.x}px) scale(${v.scale})`,
                opacity: v.opacity,
                zIndex: v.z,
                transition,
                pointerEvents: v.opacity === 0 ? "none" : undefined,
              }}
            >
              <Link
                href={`/reflexiones/${item.slug}`}
                tabIndex={copy ? -1 : undefined}
                draggable={false}
                // Con teclado, la ficha que recibe el foco pasa al centro. Con el dedo
                // no: de eso ya se encarga el click, y hacerlo dos veces la abriría.
                onFocus={(e) => {
                  if (copy || gesture.current) return
                  if (!e.currentTarget.matches(":focus-visible")) return
                  setPos((cur) => cur + offsetOf(slot, cur, slots))
                }}
                className={`flex h-full w-full items-center justify-center rounded-full px-9 text-center ring-1 ring-[#3D3935]/70 [-webkit-tap-highlight-color:transparent] ${item.tint}`}
              >
                <span className="font-serif text-[19px] leading-[1.25] tracking-[-0.01em] line-clamp-5">
                  {item.title}
                </span>
              </Link>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full bg-[#080706]"
                style={{ opacity: v.dim, transition }}
              />
            </div>
          )
        })}
      </div>

      {n > 1 && (
        <div className="flex justify-center">
          {items.map((item, i) => (
            <button
              key={item.slug}
              type="button"
              aria-label={item.title}
              aria-current={i === active ? "true" : undefined}
              onClick={() => setPos((cur) => cur + shortest(active, i, n))}
              className="flex h-6 min-w-6 items-center justify-center"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-300 ${
                  i === active ? "w-4 bg-[#A8A29E]" : "w-1.5 bg-[#3D3935]"
                }`}
              />
            </button>
          ))}
        </div>
      )}

      {more && (
        <div className="mt-6 flex justify-center">
          <Link
            href={more.href}
            className="group inline-flex items-center gap-1.5 rounded-full border border-[#3D3935]/60 px-3 py-1 font-mono text-caption text-[#A8A29E] transition-colors duration-200 hover:border-[#57534E] hover:text-white"
          >
            {more.label}
            <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5">
              →
            </span>
          </Link>
        </div>
      )}
    </div>
  )
}
