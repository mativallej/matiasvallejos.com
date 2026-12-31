/**
 * El reloj, las transiciones y los objetos del Wrapped, sin React: el HTML ya viene
 * entero del servidor y acá solo se anima. `mount` devuelve la función que limpia todo.
 */
type Options = {
  /** Dónde están las hojas de los objetos. */
  assets: string
  sizes: Record<string, [number, number]>
  /** Segundos que dura entero. */
  total: number
}

const FRAMES = 16
const COLS = 4
/** Pasar de hoja: las dos corren juntas por la mesa, como en la home. */
const TURN = { duration: 720, easing: "cubic-bezier(.2,0,0,1)" }

export function mount(root: HTMLElement, { assets, sizes, total }: Options): () => void {
  const off = new AbortController()
  const on = { signal: off.signal }
  const $ = <T extends HTMLElement>(id: string) => root.querySelector<T>(`#${id}`)!
  const $$ = <T extends Element = HTMLElement>(s: string, r: Element = root) => [...r.querySelectorAll<T>(s)]
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
  const deck = $("deck")
  const prev = $<HTMLButtonElement>("prev")
  const next = $<HTMLButtonElement>("next")
  const play = $<HTMLButtonElement>("play")
  const bars = $("bars")
  const marks = $$<HTMLButtonElement>("#bars button")
  const fills = $$("#bars b")
  const slides = $$(".s")
  const canvases = $$<HTMLCanvasElement>("canvas")
  const last = slides.length - 1
  const each = total / slides.length

  let idx = -1
  let t = 0
  let playing = !reduce
  let held = false
  let down = { t: 0, x: 0 }
  let then = 0
  let clock = 0
  let waiting = 0
  let frozen = false
  let raf = 0
  let outTimer = 0
  let turn = 0
  let runs: Animation[] = []

  /* ─── los objetos: cada hoja trae 16 vistas del mismo objeto girando ─── */
  const sheets: Record<string, HTMLImageElement> = {}
  const painted = new Set<string>()
  const sheet = (i: number) => {
    const key = slides[i]?.dataset.k
    if (!key) return
    if (!sheets[key]) {
      const im = new Image()
      im.src = `${assets}/${key}.webp`
      im.decode?.().catch(() => {})
      sheets[key] = im
    }
    return sheets[key]
  }

  const draw = (i: number, time: number) => {
    const key = slides[i].dataset.k!
    const im = sheets[key]
    const g = canvases[i].getContext("2d")
    if (!g || !im?.complete || !im.naturalWidth) return
    const [w, h] = sizes[key]
    const p = (reduce ? 0.72 : 0.5 + 0.5 * Math.sin(time * 0.85 - 0.4)) * (FRAMES - 1)
    const a = Math.min(FRAMES - 2, Math.floor(p))
    const f = p - a
    const put = (n: number, alpha: number) => {
      g.globalAlpha = alpha
      g.drawImage(im, (n % COLS) * w, Math.floor(n / COLS) * h, w, h, 0, 0, w, h)
    }
    g.clearRect(0, 0, w, h)
    put(f < 0.5 ? a : a + 1, 1)
    // Fundido corto entre vistas: uno largo deja fantasmas en los títulos de los libros.
    if (f > 0.42 && f < 0.58) put(f < 0.5 ? a + 1 : a, f < 0.5 ? (f - 0.42) * 6 : (0.58 - f) * 6)
    painted.add(key)
  }

  /* ─── transiciones ─── */
  const animate = (el: Element | null, frames: Keyframe[], options: KeyframeAnimationOptions) => {
    if (reduce || !el) return
    runs.push(el.animate(frames, { fill: "both", easing: "cubic-bezier(.2,.8,.2,1)", ...options }))
  }
  const rise = (el: Element, delay: number, y = 14) =>
    animate(el, [{ transform: `translateY(${y}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 620, delay })
  const fade = (el: Element, delay: number, duration: number) =>
    animate(el, [{ opacity: 0 }, { opacity: 1 }], { duration, delay, easing: "linear" })

  const count = (el: HTMLElement) => {
    if (reduce) return
    const id = turn
    const n = Number(el.dataset.n)
    const t0 = performance.now() + 650
    const show = (v: number) => {
      el.textContent = Math.round(v).toLocaleString("de-DE") + (v >= n ? (el.dataset.s ?? "") : "")
    }
    const step = (now: number) => {
      if (id !== turn || off.signal.aborted) return show(n)
      const x = Math.min(1, Math.max(0, (now - t0) / 1700))
      show(n * (1 - Math.pow(1 - x, 3)))
      if (x < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }

  const enter = (i: number, dir: number) => {
    const s = slides[i]
    // La primera no viene de ningún lado: ya está sobre la mesa.
    if (dir) animate(s, [{ transform: `translateX(${dir * 100}vw)` }, { transform: "none" }], TURN)
    animate(s.querySelector(".ob"), [{ transform: "scale(0.9)", opacity: 0 }, { transform: "none", opacity: 1 }], {
      duration: 900,
      delay: 120,
    })
    animate(s.querySelector(".obj"), [{ translate: "0 -4px" }, { translate: "0 5px" }], {
      duration: 3200,
      direction: "alternate",
      iterations: Infinity,
      easing: "ease-in-out",
    })
    $$(".big", s).forEach((e) => rise(e, 260))
    let delay = 320
    $$(".q", s).forEach((e, k) => {
      if (k) delay = Math.max(delay, 1300)
      $$("span", e).forEach((w) => {
        fade(w, delay, 380)
        delay += 60
      })
    })
    $$(".low:not(.q)", s).forEach((e) => rise(e, 1200, 6))
    $$(".act", s).forEach((e) => rise(e, 1700, 8))
    $$(".st p, .med li, .nums p", s).forEach((e, k) => rise(e, 700 + k * 130))
    $$(".ln", s).forEach((e) =>
      animate(e, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1500, delay: 600, easing: "ease-in-out" }),
    )
    $$(".ar, .line circle", s).forEach((e, k) => fade(e, k ? 300 + k * 450 : 1700, 500))
    $$(".gir li", s).forEach((e, k) => {
      const at = 800 + k * 300
      rise(e, at, 8)
      if (k < 4)
        animate(e, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
          duration: 320,
          delay: at + 380,
          easing: "ease-out",
          pseudoElement: "::after",
        })
    })
    $$("[data-n]", s).forEach(count)
  }

  const paint = () =>
    fills.forEach((f, k) => {
      const x = k !== idx ? 0 : playing || t ? Math.min(1, t / each) : 1
      f.style.transform = `scaleX(${x})`
    })

  const show = (i: number, dir = 1) => {
    if (i === idx || i < 0 || i > last) return
    const was = idx
    turn++
    runs.forEach((a) => a.cancel())
    runs = []
    clearTimeout(outTimer)
    slides.forEach((s, k) => {
      s.classList.toggle("on", k === i)
      s.classList.toggle("out", k === was && !reduce)
      s.inert = k !== i
    })
    idx = i
    t = 0
    frozen = false
    marks.forEach((m, k) => (k === i ? m.setAttribute("aria-current", "true") : m.removeAttribute("aria-current")))
    bars.parentElement!.style.setProperty("--at", String(i))
    prev.disabled = i === 0
    next.disabled = i === last
    ;[i, i + 1, i + 2, i - 1].forEach(sheet)
    if (was >= 0) {
      const w = slides[was]
      animate(w, [{ transform: "none" }, { transform: `translateX(${dir * -100}vw)` }], TURN)
      outTimer = window.setTimeout(() => w.classList.remove("out"), TURN.duration)
    }
    draw(i, 0)
    enter(i, was < 0 ? 0 : dir)
    paint()
  }
  const go = (d: number) => show(idx + d, d)

  /* ─── reloj y controles ─── */
  const setPlaying = (p: boolean) => {
    playing = p
    play.setAttribute("aria-label", p ? "Pausar" : "Reproducir")
    play.querySelector("path")!.setAttribute("d", p ? "M3 2h3v12H3zM10 2h3v12h-3z" : "M4 2l10 6-10 6z")
    paint()
  }

  const tick = (now: number) => {
    // Una pestaña que vuelve de segundo plano no se saltea tarjetas.
    const dt = Math.min((now - then) / 1000, 0.25)
    then = now
    const run = playing && !root.dataset.hold && !(held && now - down.t > 300)
    const im = sheet(idx)!
    const ready = im.complete || waiting > 5
    waiting = ready ? 0 : waiting + dt
    if (frozen === run) {
      frozen = !run
      runs.forEach((a) => {
        if (frozen && a.playState === "running") a.pause()
        else if (!frozen && a.playState === "paused") a.play()
      })
    }
    if (run) {
      clock += dt
      if (ready && !held) {
        t += dt
        paint()
      }
    }
    if (!reduce || !painted.has(slides[idx].dataset.k!)) draw(idx, clock)
    if (run && t >= each) {
      if (idx < last) {
        const over = t - each
        show(idx + 1)
        t = over
      } else setPlaying(false)
    }
    raf = requestAnimationFrame(tick)
  }

  prev.addEventListener("click", () => go(-1), on)
  next.addEventListener("click", () => go(1), on)
  marks.forEach((m, k) => m.addEventListener("click", () => show(k, k < idx ? -1 : 1), on))
  play.addEventListener(
    "click",
    () => {
      if (!playing && idx === last && t >= each) show(0, -1)
      setPlaying(!playing)
    },
    on,
  )
  addEventListener(
    "keydown",
    (e) => {
      if (root.dataset.hold) return
      if (e.key === "ArrowRight") go(1)
      if (e.key === "ArrowLeft") go(-1)
    },
    on,
  )
  // Tocar pasa de tarjeta, deslizar también, mantener apretado pausa. Los botones de la
  // última tarjeta no cuentan como tocarla.
  deck.addEventListener(
    "pointerdown",
    (e) => {
      if ((e.target as Element).closest("a, button")) return
      held = true
      down = { t: performance.now(), x: e.clientX }
    },
    on,
  )
  addEventListener("pointercancel", () => (held = false), on)
  addEventListener(
    "pointerup",
    (e) => {
      if (!held) return
      held = false
      const dx = e.clientX - down.x
      if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1)
      else if (performance.now() - down.t < 300) go(e.clientX > innerWidth * 0.35 ? 1 : -1)
    },
    on,
  )
  deck.addEventListener("contextmenu", (e) => e.preventDefault(), on)

  setPlaying(playing)
  const first = sheet(0)!
  const loaded = new Promise<unknown>((r) => {
    if (first.complete) return r(null)
    first.onload = first.onerror = r
  })
  Promise.race([Promise.all([document.fonts.ready, loaded]), new Promise((r) => setTimeout(r, 4000))]).then(() => {
    if (off.signal.aborted) return
    show(0)
    then = performance.now()
    raf = requestAnimationFrame(tick)
  })

  return () => {
    off.abort()
    cancelAnimationFrame(raf)
    clearTimeout(outTimer)
    runs.forEach((a) => a.cancel())
  }
}
