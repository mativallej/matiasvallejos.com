import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  InstancedMesh,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NoColorSpace,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  RingGeometry,
  Scene,
  Shape,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TextureLoader,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
  type Material,
  type Texture,
} from "three"
import { starSky } from "./viz"

/**
 * Las escenas 3D de las stories de /building-in-public.
 *
 * Un solo `<canvas>` para todas las escenas, y una escena por frente que se construye
 * recién la primera vez que aparece. Este módulo se carga con `import()` recién cuando
 * hace falta una escena (ver `stories.tsx`): three.js no está en el camino de la
 * primera pantalla, y hasta que llega se ven los gráficos SVG de siempre (que son
 * también lo que ve quien tiene `prefers-reduced-motion` o un navegador sin WebGL).
 *
 * Los números y las leyendas están en el HTML de la historia: las escenas dibujan la
 * forma del dato que la historia ya dice. Lo único escrito acá son los títulos del
 * libro y los nombres de los repos, que también están en el HTML.
 */

export type StageData = {
  /** Acumulado de trabajos públicos de Tegu, mes a mes desde el primero. */
  tegu: number[]
  builders: number
  repos: number
  /** Stars de los repos que tienen, de mayor a menor, y los nombres de los primeros. */
  starred: number[]
  names: string[]
  /** Lo publicado, del más viejo al más nuevo; `fresh` si es de este mes. */
  pages: { title: string; fresh: boolean }[]
  /** La imagen para compartir (historia 9:16). */
  card: string
}

export type Stage = { dispose(): void }

const C = {
  ink: 0xfafaf9,
  acc: 0xfb923c,
  soft: 0xfdba74,
  twig: 0x8a857f,
  stone: 0x44403c,
  steel: 0xd6d3d1,
  deep: 0x7c2d12,
  paper: 0xe7e5e4,
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
const ease = (x: number) => 1 - Math.pow(1 - clamp01(x), 3)
const back = (x: number) => {
  const c = clamp01(x) - 1
  return 1 + 2.70158 * c * c * c + 1.70158 * c * c
}

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let r = Math.imul(s ^ (s >>> 15), 1 | s)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

const std = (color: number, o: Partial<ConstructorParameters<typeof MeshStandardMaterial>[0]> = {}) =>
  new MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...o })

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  draw(c.getContext("2d")!)
  const tex = new CanvasTexture(c)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

/** Un punto con halo, para partículas y destellos. */
const glowTexture = () =>
  canvasTexture(64, 64, (g) => {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    r.addColorStop(0, "#fff")
    r.addColorStop(0.4, "#fff")
    r.addColorStop(1, "rgba(255,255,255,0)")
    g.fillStyle = r
    g.fillRect(0, 0, 64, 64)
  })

type Built = { group: Group; R: number; update(t: number): void }

/* ───────────────────────────── portada: polvo ────────────────────────────── */

function dust(): Built {
  const group = new Group()
  const n = 320
  const rand = rng(7)
  const pos = new Float32Array(n * 3)
  const col = new Float32Array(n * 3)
  const ink = new Color(C.ink)
  const acc = new Color(C.acc)
  for (let i = 0; i < n; i++) {
    pos.set([(rand() - 0.5) * 9, (rand() - 0.5) * 14, (rand() - 0.5) * 5], i * 3)
    const c = rand() < 0.25 ? acc : ink
    col.set([c.r, c.g, c.b], i * 3)
  }
  const geo = new BufferGeometry()
  geo.setAttribute("position", new BufferAttribute(pos, 3))
  geo.setAttribute("color", new BufferAttribute(col, 3))
  const mat = new PointsMaterial({
    size: 0.06,
    map: glowTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  const pts = new Points(geo, mat)
  group.add(pts)
  return {
    group,
    R: 5.5,
    update(t) {
      mat.opacity = 0.45 * ease(t / 1.5)
      pts.rotation.y = t * 0.03
      pts.position.y = Math.sin(t * 0.2) * 0.25
    },
  }
}

/* ─────────────────────────────── Tegu: la curva ─────────────────────────────── */

function curve(values: number[]): Built {
  const group = new Group()
  const vals = values.length > 1 ? values : [0, values[0] ?? 0]
  const n = vals.length
  const max = Math.max(...vals, 1)
  const pts = vals.map((v, i) => new Vector3(-3 + (i / (n - 1)) * 6, -1.5 + (v / max) * 3, 0))
  const path = new CatmullRomCurve3(pts, false, "centripetal")

  const tube = new TubeGeometry(path, 220, 0.055, 10, false)
  const total = tube.index!.count
  group.add(new Mesh(tube, std(C.acc, { emissive: C.acc, emissiveIntensity: 0.35 })))

  // El área debajo, con espesor: crece desde la base.
  const shape = new Shape()
  shape.moveTo(-3, 0)
  for (let i = 0; i <= 90; i++) {
    const p = path.getPoint(i / 90)
    shape.lineTo(p.x, p.y + 1.5)
  }
  shape.lineTo(3, 0)
  const slab = new Mesh(
    new ExtrudeGeometry(shape, { depth: 0.7, bevelEnabled: false }),
    std(C.deep, { transparent: true, opacity: 0.7, roughness: 0.8 }),
  )
  slab.position.z = -0.72
  const base = new Group()
  base.position.y = -1.5
  base.add(slab)
  group.add(base)

  const floor = new Mesh(new BoxGeometry(6.4, 0.02, 0.9), std(C.stone))
  floor.position.set(0, -1.52, -0.35)
  group.add(floor)

  const end = new Mesh(new SphereGeometry(0.13, 24, 16), std(C.acc, { emissive: C.acc, emissiveIntensity: 0.7 }))
  end.position.copy(pts[n - 1])
  group.add(end)
  const ringMat = new MeshBasicMaterial({ color: C.acc, transparent: true, side: DoubleSide, depthWrite: false })
  const ring = new Mesh(new RingGeometry(0.17, 0.21, 48), ringMat)
  ring.position.copy(end.position)
  group.add(ring)

  return {
    group,
    R: 3.55,
    update(t) {
      const k = ease(t / 2)
      tube.setDrawRange(0, Math.floor((total * k) / 3) * 3)
      base.scale.y = Math.max(0.001, ease((t - 0.3) / 1.8))
      end.scale.setScalar(Math.max(0.001, back((t - 1.9) / 0.4)))
      const p = t > 2.2 ? ((t - 2.2) % 1.8) / 1.8 : 1
      ring.scale.setScalar(1 + p * 2.6)
      ringMat.opacity = (1 - p) * 0.6
      group.rotation.y = -0.35 + Math.sin(t * 0.35) * 0.3
      group.rotation.x = 0.12
    },
  }
}

/* ─────────────────────────── Docta Valley: el auditorio ─────────────────────── */

/**
 * Una persona por builder, sentadas en gradas curvas alrededor del escenario y
 * mirándolo. Llegan de a una, en desorden, y cada tanto pasa la ola.
 */
function auditorium(count: number): Built {
  const group = new Group()
  const n = Math.max(1, Math.min(count, 800))
  const rows = Math.max(3, Math.round(Math.sqrt(n / 3)))
  const span = MathUtils.degToRad(150)
  const r0 = 1.05
  const dr = 2.75 / Math.max(1, rows - 1)
  const radii = Array.from({ length: rows }, (_, j) => r0 + j * dr)
  const sum = radii.reduce((a, b) => a + b, 0)
  const counts = radii.map((r) => Math.round((n * r) / sum))
  counts[rows - 1] += n - counts.reduce((a, b) => a + b, 0)

  // El escenario va adelante (hacia la cámara); las gradas suben hacia atrás.
  const stageZ = 1.3
  const rand = rng(11)
  const seats: { x: number; y: number; z: number; a: number; ry: number; start: number; ph: number }[] = []
  counts.forEach((c, j) => {
    for (let i = 0; i < c; i++) {
      const a = -span / 2 + (span * (i + 0.5)) / c
      seats.push({
        x: Math.sin(a) * radii[j],
        y: j * 0.16,
        z: stageZ - Math.cos(a) * radii[j],
        a,
        ry: -a,
        start: 0,
        ph: rand() * Math.PI * 2,
      })
    }
  })
  seats
    .map((s, i) => ({ i, r: rand() }))
    .sort((p, q) => p.r - q.r)
    .forEach((o, rank) => (seats[o.i].start = (rank / seats.length) * 1.8))

  const bodyGeo = new CylinderGeometry(0.042, 0.072, 0.13, 10)
  bodyGeo.translate(0, 0.065, 0)
  const headGeo = new SphereGeometry(0.047, 12, 10)
  headGeo.translate(0, 0.18, 0)
  const bodies = new InstancedMesh(bodyGeo, std(0xffffff, { roughness: 0.6 }), seats.length)
  const heads = new InstancedMesh(headGeo, std(0xffffff, { roughness: 0.5 }), seats.length)
  group.add(bodies, heads)

  // Las gradas: un escalón oscuro debajo de cada fila.
  radii.forEach((r, j) => {
    const step = new Mesh(
      new CylinderGeometry(r + dr * 0.45, r + dr * 0.45, 0.04, 64, 1, true, Math.PI - span / 2 - 0.05, span + 0.1),
      std(C.stone, { side: DoubleSide, roughness: 0.9 }),
    )
    step.position.set(0, j * 0.16 - 0.02, stageZ)
    group.add(step)
  })

  // El escenario, con su borde encendido.
  const stage = new Mesh(new CylinderGeometry(0.5, 0.5, 0.05, 48), std(0x292524))
  stage.position.set(0, -0.03, stageZ)
  const rim = new Mesh(new RingGeometry(0.5, 0.55, 64), new MeshBasicMaterial({ color: C.acc, side: DoubleSide }))
  rim.rotation.x = -Math.PI / 2
  rim.position.set(0, 0.0, stageZ)
  group.add(stage, rim)

  const o = new Object3D()
  const acc = new Color(C.acc)
  const soft = new Color(C.soft)
  const ink = new Color(C.ink)
  const tmp = new Color()

  // Centrado: las gradas ocupan de z = stageZ - rMax a stageZ.
  const rMax = radii[rows - 1]
  group.position.set(0, -0.5, -(stageZ - rMax / 2) + 0.2)
  const pivot = new Group()
  pivot.add(group)

  return {
    group: pivot,
    R: rMax * 0.98,
    update(t) {
      let wave = -9
      if (t > 2.3) {
        const p = ((t - 2.3) % 5) / 1.8
        if (p <= 1) wave = -span / 2 - 0.3 + p * (span + 0.6)
      }
      seats.forEach((s, i) => {
        const pop = back((t - s.start) / 0.35)
        const up = Math.exp(-Math.pow((s.a - wave) / 0.16, 2))
        o.position.set(s.x, s.y + up * 0.12 + Math.sin(t * 1.4 + s.ph) * 0.006, s.z)
        o.rotation.set(0, s.ry, 0)
        o.scale.setScalar(Math.max(0.001, pop))
        o.updateMatrix()
        bodies.setMatrixAt(i, o.matrix)
        heads.setMatrixAt(i, o.matrix)
        tmp.copy(acc).lerp(ink, up)
        bodies.setColorAt(i, tmp)
        tmp.copy(soft).lerp(ink, up)
        heads.setColorAt(i, tmp)
      })
      bodies.instanceMatrix.needsUpdate = true
      heads.instanceMatrix.needsUpdate = true
      bodies.instanceColor!.needsUpdate = true
      heads.instanceColor!.needsUpdate = true
      pivot.rotation.x = 0.55
      pivot.rotation.y = Math.sin(t * 0.25) * 0.22
    },
  }
}

/* ─────────────────────────────── Open source: el cielo ───────────────────────────── */

function starTexture() {
  return canvasTexture(128, 128, (g) => {
    g.translate(64, 64)
    g.shadowColor = "#FB923C"
    g.shadowBlur = 22
    g.fillStyle = "#FB923C"
    g.beginPath()
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5
      const r = i % 2 ? 17 : 40
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    }
    g.closePath()
    g.fill()
  })
}

/** El nombre de un repo y sus stars, como etiqueta. Devuelve la textura y su proporción. */
function labelTexture(name: string, count: string | null, font: string) {
  const px = 44
  const probe = document.createElement("canvas").getContext("2d")!
  probe.font = `500 ${px}px ${font}`
  const tail = count ? ` ${count}\u2605` : ""
  const wName = probe.measureText(name).width
  const w = Math.ceil(wName + probe.measureText(tail).width + 16)
  const h = 64
  const tex = canvasTexture(w, h, (g) => {
    g.font = `500 ${px}px ${font}`
    g.textBaseline = "middle"
    g.fillStyle = "#E7E5E4"
    g.fillText(name, 8, h / 2 + 2)
    if (tail) {
      g.fillStyle = "#FB923C"
      g.fillText(tail, 8 + wName, h / 2 + 2)
    }
  })
  return { tex, aspect: w / h }
}

/**
 * Mi GitHub como un cielo (`starSky`, el mismo que dibuja el SVG): cada repo es una
 * estrella y su tamaño son sus stars. Las grandes van adelante, con su nombre; las
 * chicas, a distintas profundidades, titilan. Al girar se ve el volumen, y cada tanto
 * cruza una estrella fugaz.
 */
function sky(total: number, starred: number[], names: string[]): Built {
  const group = new Group()
  // El cielo se arma en una caja virtual de 300×200 y se pasa al mundo: 1 unidad = 50.
  const VW = 262
  const VH = 205
  const S = 1 / 50
  const LABEL_H = 0.32
  // El cuerpo que usa el layout para medir los nombres: el de la textura (44 px de 64),
  // con un margen por el relleno del canvas.
  const fs = (LABEL_H / S) * (44 / 64) * 1.08
  const stars = starSky(total, starred, names, VW, VH, 1.25, fs)
  const rand = rng(23)
  const font =
    getComputedStyle(document.querySelector(".font-mono") ?? document.body).fontFamily || "ui-monospace, monospace"

  const starMap = starTexture()
  const glowMap = glowTexture()
  const items = stars.map((st, i) => {
    const big = st.stars > 0
    const z = big ? 0.25 + rand() * 0.5 : -1.1 + rand() * 1.9
    const pos = new Vector3((st.x - VW / 2) * S, (VH / 2 - st.y) * S, z)
    const sprite = new Sprite(
      new SpriteMaterial({
        map: big ? starMap : glowMap,
        color: big ? 0xffffff : 0xfde7c8,
        transparent: true,
        depthWrite: false,
      }),
    )
    sprite.position.copy(pos)
    sprite.scale.setScalar(0.001)
    group.add(sprite)
    const size = big ? st.r * S * 3.6 : st.r * S * 2.6
    let label: Sprite | null = null
    if (st.label) {
      const { tex, aspect } = labelTexture(st.label.name, st.label.count, font)
      label = new Sprite(new SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 }))
      label.scale.set(LABEL_H * aspect, LABEL_H, 1)
      label.center.set(0, 0.5)
      label.position.set((st.label.x - VW / 2) * S, (VH / 2 - st.y) * S, z)
      group.add(label)
    }
    const t0 = big ? 0.15 + i * 0.14 : 0.6 + (i / stars.length) * 1.4
    return { sprite, label, size, big, t0, phase: rand() * Math.PI * 2, speed: 1.2 + rand() * 1.6 }
  })

  // Polvo de fondo, lejos: da profundidad sin competir con las estrellas.
  const n = 140
  const pos = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (rand() - 0.5) * 9
    pos[i * 3 + 1] = (rand() - 0.5) * 6
    pos[i * 3 + 2] = -2.2 - rand() * 2
  }
  const dustGeo = new BufferGeometry()
  dustGeo.setAttribute("position", new BufferAttribute(pos, 3))
  const dustMat = new PointsMaterial({
    color: C.twig,
    size: 0.03,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  group.add(new Points(dustGeo, dustMat))

  const shooter = new Sprite(
    new SpriteMaterial({ map: glowMap, color: C.soft, transparent: true, depthWrite: false, opacity: 0 }),
  )
  group.add(shooter)

  return {
    group,
    R: 2.45,
    update(t) {
      items.forEach((it) => {
        const p = Math.max(0.001, back((t - it.t0) / 0.4))
        if (it.big) {
          const tw = Math.pow(Math.max(0, Math.sin(t * 1.4 + it.phase)), 10)
          it.sprite.scale.setScalar(it.size * p * (1 + 0.08 * Math.sin(t * 2 + it.phase) + 0.18 * tw))
          it.sprite.material.rotation = Math.sin(t * 0.5 + it.phase) * 0.12
        } else {
          it.sprite.scale.setScalar(it.size * p)
          it.sprite.material.opacity = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * it.speed + it.phase))
        }
        if (it.label) (it.label.material as SpriteMaterial).opacity = clamp01((t - it.t0 - 0.3) / 0.5)
      })
      dustMat.opacity = 0.5 * clamp01(t / 1.5)
      // La estrella fugaz: cruza en diagonal cada 6,5 s.
      const ft = t > 3 ? ((t - 3) % 6.5) / 0.9 : 2
      if (ft < 1) {
        shooter.position.set(-2.6 + 3.4 * ft, 1.7 - 1.3 * ft, -0.4)
        shooter.scale.set(0.5, 0.06, 1)
        shooter.material.rotation = -0.36
        shooter.material.opacity = Math.sin(Math.PI * ft)
      } else shooter.material.opacity = 0
      group.rotation.y = Math.sin(t * 0.25) * 0.18
      group.rotation.x = Math.sin(t * 0.19) * 0.06
    },
  }
}

/* ──────────────────────────── Escritura: el libro ──────────────────────────── */

function paperTexture(page: { title: string; fresh: boolean } | null) {
  return canvasTexture(256, 344, (g) => {
    g.fillStyle = "#F5F5F4"
    g.fillRect(0, 0, 256, 344)
    let y = 40
    if (page) {
      g.fillStyle = page.fresh ? "#C2410C" : "#1C1917"
      g.font = "600 24px 'STIX Two Text', Georgia, serif"
      const words = page.title.split(/\s+/)
      let line = ""
      const lines: string[] = []
      for (const w of words) {
        const next = line ? `${line} ${w}` : w
        if (g.measureText(next).width > 206 && line) {
          lines.push(line)
          line = w
        } else line = next
      }
      if (line) lines.push(line)
      lines.slice(0, 4).forEach((l, i) => g.fillText(i === 3 && lines.length > 4 ? `${l}…` : l, 24, y + i * 28))
      y += Math.min(4, lines.length) * 28 + 18
    }
    // Los renglones escritos, como garabatos.
    const rand = rng(page ? page.title.length * 97 : 3)
    g.strokeStyle = page ? "#A8A29E" : "#D6D3D1"
    g.lineWidth = 2
    for (; y < 320; y += 20) {
      const len = page ? 140 + rand() * 70 : 208
      g.beginPath()
      for (let x = 0; x <= len; x += 4) {
        const yy = y + (page ? Math.sin(x * 0.35 + rand()) * 2.2 : 0)
        if (x === 0) g.moveTo(24, yy)
        else g.lineTo(24 + x, yy)
      }
      g.stroke()
    }
  })
}

/**
 * Un libro abierto donde cada página es una pieza publicada. Las páginas pasan de
 * derecha a izquierda y al caer muestran su título real; las de este mes, en naranja.
 * Cuando termina, la lapicera sigue escribiendo la página que viene.
 */
function book(list: { title: string; fresh: boolean }[]): Built {
  const group = new Group()
  const pages = list.slice(-40)
  const n = pages.length
  const W = 1.45
  const D = 1.95
  const th = 0.014

  const cover = new Mesh(new BoxGeometry(W * 2 + 0.18, 0.06, D + 0.14), std(C.deep, { roughness: 0.7 }))
  cover.position.y = -0.03
  group.add(cover)
  const stackMat = std(C.paper, { roughness: 0.95 })
  const left = new Mesh(new BoxGeometry(W, 1, D), stackMat)
  const right = new Mesh(new BoxGeometry(W, 1, D), stackMat)
  left.position.x = -W / 2 - 0.01
  right.position.x = W / 2 + 0.01
  group.add(left, right)

  const blank = paperTexture(null)
  const rightTop = new Mesh(new PlaneGeometry(W, D), new MeshStandardMaterial({ map: blank, roughness: 0.95 }))
  rightTop.rotation.x = -Math.PI / 2
  rightTop.position.x = W / 2 + 0.01
  group.add(rightTop)

  const sheets = pages.map((p) => {
    const pivot = new Group()
    const front = new Mesh(new PlaneGeometry(W, D), new MeshStandardMaterial({ map: blank, roughness: 0.95 }))
    front.rotation.x = -Math.PI / 2
    front.position.x = W / 2
    const tex = paperTexture(p)
    tex.center.set(0.5, 0.5)
    tex.rotation = Math.PI
    const backFace = new Mesh(new PlaneGeometry(W, D), new MeshStandardMaterial({ map: tex, roughness: 0.95 }))
    backFace.rotation.x = Math.PI / 2
    backFace.position.x = W / 2
    pivot.add(front, backFace)
    pivot.visible = false
    group.add(pivot)
    return pivot
  })

  // La lapicera, con la punta en el origen.
  const pen = new Group()
  const body = new Mesh(new CylinderGeometry(0.04, 0.04, 0.75, 16), std(C.acc, { roughness: 0.4 }))
  body.position.y = 0.12 + 0.375
  const nib = new Mesh(new ConeGeometry(0.04, 0.12, 16), std(C.steel, { metalness: 0.6, roughness: 0.3 }))
  nib.rotation.x = Math.PI
  nib.position.y = 0.06
  pen.add(body, nib)
  group.add(pen)

  const every = Math.min(0.42, 6.5 / Math.max(1, n))
  const first = 0.8

  const pivot = new Group()
  pivot.add(group)

  return {
    group: pivot,
    R: 1.95,
    update(t) {
      const flipping = (t - first) / every
      const landed = clamp01(Math.floor(flipping) / n) * n
      const leftH = 0.02 + landed * th
      const rightH = 0.02 + (n - landed) * th
      left.scale.y = leftH
      left.position.y = leftH / 2
      right.scale.y = Math.max(0.001, rightH)
      right.position.y = rightH / 2
      rightTop.position.y = rightH + 0.002

      sheets.forEach((s, i) => {
        const p = clamp01((flipping - i) / 1.1)
        // Visible mientras pasa, y la última que cayó queda arriba de la pila izquierda.
        s.visible = (p > 0 && p < 1) || (p >= 1 && i === landed - 1)
        if (!s.visible) return
        s.rotation.z = Math.PI * ease(p)
        s.position.y = (p >= 1 ? leftH : Math.max(leftH, rightH)) + 0.004
      })

      // La punta recorre los renglones de la página derecha, con el temblor de una mano.
      const w = t * 0.9
      const row = Math.floor(w) % 6
      const x = 0.22 + (w % 1) * 1.0
      const z = -0.65 + row * 0.26
      pen.position.set(x, rightH + 0.005 + Math.abs(Math.sin(t * 28)) * 0.012, z)
      pen.rotation.set(0.35, 0, -0.55)
      pen.visible = t > 0.4

      pivot.rotation.x = 0.95
      pivot.rotation.y = Math.sin(t * 0.3) * 0.12
      pivot.scale.setScalar(Math.max(0.001, back(t / 0.5)))
    },
  }
}

/* ───────────────────────────── el cierre: la card ──────────────────────────── */

function card(url: string): Built {
  const group = new Group()
  const h = 3.4
  const w = (h * 9) / 16
  const alpha = canvasTexture(90, 160, (g) => {
    g.fillStyle = "#000"
    g.fillRect(0, 0, 90, 160)
    g.fillStyle = "#fff"
    g.beginPath()
    g.roundRect(0, 0, 90, 160, 6)
    g.fill()
  })
  alpha.colorSpace = NoColorSpace
  const mat = new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, alphaMap: alpha })
  let loaded = 0
  new TextureLoader().load(url, (tex) => {
    tex.colorSpace = SRGBColorSpace
    tex.anisotropy = 8
    mat.map = tex
    mat.needsUpdate = true
    loaded = performance.now()
  })
  const plane = new Mesh(new PlaneGeometry(w, h), mat)
  const edge = new Mesh(
    new PlaneGeometry(w + 0.04, h + 0.04),
    new MeshBasicMaterial({ color: C.stone, transparent: true, opacity: 0, alphaMap: alpha }),
  )
  edge.position.z = -0.01
  const glow = new Sprite(
    new SpriteMaterial({ map: glowTexture(), color: C.acc, transparent: true, opacity: 0, depthWrite: false }),
  )
  glow.scale.set(w * 2.6, h * 1.5, 1)
  glow.position.z = -0.4
  group.add(glow, edge, plane)
  const dustScene = dust()
  dustScene.group.scale.setScalar(0.5)
  group.add(dustScene.group)

  return {
    group,
    R: 1.9,
    update(t) {
      const k = loaded ? ease((performance.now() - loaded) / 600) : 0
      mat.opacity = k
      ;(edge.material as MeshBasicMaterial).opacity = k
      ;(glow.material as SpriteMaterial).opacity = 0.18 * k
      group.rotation.y = Math.sin(t * 0.6) * 0.32
      group.rotation.x = Math.sin(t * 0.4) * 0.06
      group.position.y = Math.sin(t * 0.9) * 0.05
      dustScene.update(t)
    },
  }
}

/* ───────────────────────────────── el escenario ───────────────────────────────── */

/**
 * Un solo renderer para todas las escenas: cada frame dibuja, con tijera, la escena de
 * cada recuadro `[data-stage][data-scene]` que esté a la vista, en el lugar exacto
 * donde está ese recuadro. Así sirve igual para las stories del teléfono (la escena se
 * desliza con su historia) y para la página de desktop (la escena sigue al scroll).
 *
 * Cada escena se construye la primera vez que aparece y arranca de cero cada vez que
 * vuelve a entrar.
 */
export function createStage(canvas: HTMLCanvasElement, root: HTMLElement, data: StageData): Stage | null {
  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" })
  } catch {
    return null
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0x000000, 0)
  renderer.setScissorTest(true)

  const scene = new Scene()
  const camera = new PerspectiveCamera(32, 1, 0.1, 100)
  scene.add(new HemisphereLight(0xffffff, 0x2a1d14, 1.7))
  const sun = new DirectionalLight(0xffffff, 2.4)
  sun.position.set(3, 6, 8)
  scene.add(sun)

  const factories: Record<string, () => Built> = {
    dust: () => dust(),
    tegu: () => curve(data.tegu),
    docta: () => auditorium(data.builders),
    sky: () => sky(data.repos, data.starred, data.names),
    book: () => book(data.pages),
    card: () => card(data.card),
  }
  type View = { el: HTMLElement; key: string; built?: Built; t: number; on: boolean }
  const views: View[] = Array.from(root.querySelectorAll<HTMLElement>("[data-stage][data-scene]"))
    .filter((el) => factories[el.dataset.scene ?? ""])
    .map((el) => ({ el, key: el.dataset.scene!, t: 0, on: false }))

  let raf = 0
  let last = 0
  let running = false
  let cw = 0
  let ch = 0
  let dirty = true
  const fov = Math.tan(MathUtils.degToRad(camera.fov / 2))

  const loop = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    const c = canvas.getBoundingClientRect()
    if (c.width !== cw || c.height !== ch) {
      cw = c.width
      ch = c.height
      renderer.setSize(cw, ch, false)
      dirty = true
    }

    const visible: { v: View; x: number; y: number; w: number; h: number }[] = []
    for (const v of views) {
      const r = v.el.getBoundingClientRect()
      const x = r.left - c.left
      const y = r.top - c.top
      const seen = r.width > 0 && r.height > 0 && x < cw && x + r.width > 0 && y < ch && y + r.height > 0
      if (!seen) {
        v.on = false
        continue
      }
      if (!v.on) {
        v.on = true
        v.t = 0
      }
      if (!v.built) {
        v.built = factories[v.key]()
        scene.add(v.built.group)
      }
      v.t += dt
      v.built.update(v.t)
      visible.push({ v, x, y, w: r.width, h: r.height })
    }

    if (visible.length || dirty) {
      renderer.setScissor(0, 0, cw, ch)
      renderer.setViewport(0, 0, cw, ch)
      renderer.clear()
      dirty = visible.length > 0
    }
    for (const { v, x, y, w, h } of visible) {
      for (const o of views) if (o.built) o.built.group.visible = o === v
      const gy = ch - (y + h)
      renderer.setViewport(x, gy, w, h)
      const sx = Math.max(0, x)
      const sy = Math.max(0, gy)
      renderer.setScissor(sx, sy, Math.max(0, Math.min(cw, x + w) - sx), Math.max(0, Math.min(ch, gy + h) - sy))
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      camera.position.set(0, 0, v.built!.R / (fov * Math.min(1, camera.aspect)))
      camera.lookAt(0, 0, 0)
      renderer.render(scene, camera)
    }
    raf = requestAnimationFrame(loop)
  }

  const sync = () => {
    if (!document.hidden && !running) {
      running = true
      last = 0
      raf = requestAnimationFrame(loop)
    } else if (document.hidden && running) {
      running = false
      cancelAnimationFrame(raf)
    }
  }
  document.addEventListener("visibilitychange", sync)
  sync()

  // El play de una historia (`bip:replay`, ver `live.tsx`) vuelve a dibujar su escena.
  const replay = (e: Event) => {
    const id = (e as CustomEvent<{ id: string }>).detail?.id
    views.forEach((v) => {
      if (id && v.el.closest(`[id="${id}"]`)) v.t = 0
    })
  }
  window.addEventListener("bip:replay", replay)

  return {
    dispose() {
      cancelAnimationFrame(raf)
      running = false
      document.removeEventListener("visibilitychange", sync)
      window.removeEventListener("bip:replay", replay)
      const textures = new Set<Texture>()
      scene.traverse((o) => {
        const m = o as Mesh
        m.geometry?.dispose()
        const mats = (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []) as Material[]
        mats.forEach((mat) => {
          Object.values(mat).forEach((v) => v && (v as Texture).isTexture && textures.add(v as Texture))
          mat.dispose()
        })
      })
      textures.forEach((tx) => tx.dispose())
      renderer.dispose()
    },
  }
}
