import {
  AdditiveBlending,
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
  RepeatWrapping,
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
import { FOLLOWERS_PER_DOT, PACE, VIEWS_PER_DOT, starSky } from "./viz"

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
  /** La proyección de la curva de Tegu, a este ritmo, y su etiqueta. */
  ahead: number[]
  aheadLabel: string
  /** X: visualizaciones totales, las del post récord y los seguidores. */
  views: number
  topPost: number
  followers: number
  /** La cara de Matías, para el centro de los seguidores. */
  face: string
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
const easeInOut = (x: number) => {
  const p = clamp01(x)
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
}
// Un rebote chico: con el clásico (1,70) todo "saltaba" al aparecer.
const back = (x: number) => {
  const c = clamp01(x) - 1
  return 1 + 1.6 * c * c * c + 0.6 * c * c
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

/** `p`: segundos desde que se pidió proyectar (el play), o -1. */
type Built = { group: Group; R: number; update(t: number, p: number): void }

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

function curve(values: number[], ahead: number[], aheadLabel: string): Built {
  const group = new Group()
  const vals = values.length > 1 ? values : [0, values[0] ?? 0]
  const n = vals.length
  const m = ahead.length
  const N = n + m
  const maxReal = Math.max(...vals, 1)
  const maxAll = Math.max(maxReal, ...ahead)
  // Todo se arma en el dominio con el futuro incluido; `plot` lo estira para que,
  // sin proyectar, lo medido llene el ancho. Proyectar es soltar ese estiramiento.
  const X = (i: number) => -3 + (i / (N - 1)) * 6
  const Y = (v: number) => -1.5 + (v / maxAll) * 3
  const pts = vals.map((v, i) => new Vector3(X(i), Y(v), 0))
  const path = new CatmullRomCurve3(pts, false, "centripetal")
  const plot = new Group()
  group.add(plot)

  const tube = new TubeGeometry(path, 220, 0.042, 10, false)
  const total = tube.index!.count
  plot.add(new Mesh(tube, std(C.acc, { emissive: C.acc, emissiveIntensity: 0.35 })))

  // El área debajo, con espesor: crece desde la base.
  const shape = new Shape()
  shape.moveTo(X(0), 0)
  for (let i = 0; i <= 90; i++) {
    const p = path.getPoint(i / 90)
    shape.lineTo(p.x, p.y + 1.5)
  }
  shape.lineTo(X(n - 1), 0)
  const slab = new Mesh(
    new ExtrudeGeometry(shape, { depth: 0.7, bevelEnabled: false }),
    std(C.deep, { transparent: true, opacity: 0.7, roughness: 0.8 }),
  )
  slab.position.z = -0.72
  const base = new Group()
  base.position.y = -1.5
  base.add(slab)
  plot.add(base)

  const floor = new Mesh(new BoxGeometry(6.4, 0.02, 0.9), std(C.stone))
  floor.position.set(0, -1.52, -0.35)
  group.add(floor)

  const end = new Mesh(new SphereGeometry(0.13, 24, 16), std(C.acc, { emissive: C.acc, emissiveIntensity: 0.7 }))
  group.add(end)
  const ringMat = new MeshBasicMaterial({ color: C.acc, transparent: true, side: DoubleSide, depthWrite: false })
  const ring = new Mesh(new RingGeometry(0.17, 0.21, 48), ringMat)
  group.add(ring)

  // La proyección: punteada, en el naranja apagado, detrás de una línea que marca hoy.
  const future = m
    ? new CatmullRomCurve3([pts[n - 1], ...ahead.map((v, i) => new Vector3(X(n + i), Y(v), 0))], false, "centripetal")
    : null
  const DOTS = 26
  const dots = new InstancedMesh(
    new SphereGeometry(0.04, 12, 8),
    std(C.soft, { emissive: C.soft, emissiveIntensity: 0.5 }),
    DOTS,
  )
  dots.count = 0
  group.add(dots)
  const today = new Mesh(new BoxGeometry(0.014, 1, 0.014), std(C.twig))
  today.visible = false
  group.add(today)
  const tip = new Mesh(new SphereGeometry(0.1, 20, 14), std(C.soft, { emissive: C.soft, emissiveIntensity: 0.6 }))
  tip.visible = false
  group.add(tip)
  const font =
    getComputedStyle(document.querySelector(".font-mono") ?? document.body).fontFamily || "ui-monospace, monospace"
  const { tex, aspect } = labelTexture(aheadLabel, null, font)
  const label = new Sprite(new SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 }))
  label.scale.set(0.3 * aspect, 0.3, 1)
  label.center.set(1, 0)
  group.add(label)

  const o = new Object3D()
  const view = new Vector3()
  const at = (v: Vector3, sx: number, sy: number) =>
    view.set(-3 + (v.x + 3) * sx, -1.5 + (v.y + 1.5) * sy, v.z)

  return {
    group,
    R: 3.55,
    update(t, p) {
      const z = future && p >= 0 ? easeInOut(p / 1.4) : 0
      const sx = 1 + ((N - 1) / (n - 1) - 1) * (1 - z)
      const sy = 1 + (maxAll / maxReal - 1) * (1 - z)
      plot.scale.set(sx, sy, 1)
      plot.position.set(-3 * (1 - sx), -1.5 * (1 - sy), 0)

      const k = ease(t / 2)
      tube.setDrawRange(0, Math.floor((total * k) / 3) * 3)
      base.scale.y = Math.max(0.001, ease((t - 0.3) / 1.8))
      end.position.copy(at(pts[n - 1], sx, sy))
      ring.position.copy(end.position)
      end.scale.setScalar(Math.max(0.001, back((t - 1.9) / 0.4)))
      const ping = t > 2.2 && p < 0 ? ((t - 2.2) % 1.8) / 1.8 : 1
      ring.scale.setScalar(1 + ping * 2.6)
      ringMat.opacity = (1 - ping) * 0.6

      if (future && p >= 0) {
        const reach = ease((p - 1.1) / 2.4)
        today.visible = z > 0.05
        today.scale.y = Math.max(0.001, (end.position.y + 1.5) * z)
        today.position.set(end.position.x, -1.5 + today.scale.y / 2, -0.02)
        dots.count = Math.round(DOTS * reach)
        for (let i = 0; i < dots.count; i++) {
          o.position.copy(at(future.getPoint((i + 1) / DOTS), sx, sy))
          o.updateMatrix()
          dots.setMatrixAt(i, o.matrix)
        }
        dots.instanceMatrix.needsUpdate = true
        tip.visible = reach > 0
        tip.position.copy(at(future.getPoint(reach), sx, sy))
        label.position.set(tip.position.x - 0.05, tip.position.y + 0.18, 0)
        ;(label.material as SpriteMaterial).opacity = ease((p - 3.2) / 0.7)
      } else {
        today.visible = false
        tip.visible = false
        dots.count = 0
        ;(label.material as SpriteMaterial).opacity = 0
      }
      group.rotation.y = -0.35 + Math.sin(t * 0.35) * 0.3
      group.rotation.x = 0.12
    },
  }
}

/* ───────────────────────────── X: las visualizaciones ───────────────────────────── */

/**
 * Un punto cada 50.000 visualizaciones, en una esfera alrededor del post: salen del
 * centro y se quedan girando, con ondas que se van. Los naranjas son el post récord.
 * Por adentro corre un chorro de polvo hacia afuera: el alcance no para.
 */
function reach(views: number, top: number): Built {
  const group = new Group()
  const n = Math.max(1, Math.round(views / VIEWS_PER_DOT))
  const hot = Math.max(0, Math.min(n, Math.round(top / VIEWS_PER_DOT)))
  const hotSet = new Set(Array.from({ length: hot }, (_, i) => Math.floor(((i + 0.5) * n) / Math.max(1, hot))))
  const glow = glowTexture()
  const rand = rng(31)
  const R = 1.5
  const items = Array.from({ length: n }, (_, i) => {
    const y = 1 - ((i + 0.5) / n) * 2
    const r = Math.sqrt(1 - y * y)
    const a = i * 2.39996
    const isHot = hotSet.has(i)
    const sp = new Sprite(
      new SpriteMaterial({
        map: glow,
        color: isHot ? C.acc : C.soft,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        opacity: isHot ? 1 : 0.75,
      }),
    )
    sp.scale.setScalar(0.001)
    group.add(sp)
    return {
      sp,
      to: new Vector3(Math.cos(a) * r * R, y * R, Math.sin(a) * r * R),
      start: 0.4 + rand() * 1.8,
      size: isHot ? 0.34 : 0.22,
    }
  })

  const core = new Mesh(new SphereGeometry(0.16, 24, 16), std(C.acc, { emissive: C.acc, emissiveIntensity: 0.9 }))
  const halo = new Sprite(
    new SpriteMaterial({ map: glow, color: C.acc, transparent: true, depthWrite: false, blending: AdditiveBlending }),
  )
  group.add(core, halo)

  const waves = [0, 1, 2].map(() => {
    const mat = new MeshBasicMaterial({ color: C.acc, transparent: true, side: DoubleSide, depthWrite: false })
    const w = new Mesh(new RingGeometry(0.97, 1, 96), mat)
    group.add(w)
    return { w, mat }
  })

  const DUST = 420
  const dir: Vector3[] = []
  const off: number[] = []
  const dp = new Float32Array(DUST * 3)
  for (let i = 0; i < DUST; i++) {
    const u = rand() * 2 - 1
    const a = rand() * Math.PI * 2
    const r = Math.sqrt(1 - u * u)
    dir.push(new Vector3(Math.cos(a) * r, u, Math.sin(a) * r))
    off.push(rand())
  }
  const dustGeo = new BufferGeometry()
  dustGeo.setAttribute("position", new BufferAttribute(dp, 3))
  const dustMat = new PointsMaterial({ color: C.soft, size: 0.025, transparent: true, opacity: 0, depthWrite: false })
  group.add(new Points(dustGeo, dustMat))

  const pivot = new Group()
  pivot.add(group)
  return {
    group: pivot,
    R: 2.05,
    update(t) {
      items.forEach((it) => {
        const k = ease((t - it.start) / 0.9)
        it.sp.position.copy(it.to).multiplyScalar(k)
        it.sp.scale.setScalar(Math.max(0.001, it.size * Math.min(1, k * 1.4)))
      })
      const pop = back(t / 0.6)
      core.scale.setScalar(Math.max(0.001, pop * (1 + 0.06 * Math.sin(t * 2.4))))
      halo.scale.setScalar(Math.max(0.001, pop * 1.1))
      waves.forEach(({ w, mat }, i) => {
        const q = t > 1.4 ? ((t - 1.4) / 3.6 + i / 3) % 1 : 0
        w.scale.setScalar(0.2 + q * 2.1)
        mat.opacity = t > 1.4 ? (1 - q) * 0.35 : 0
        w.lookAt(0, 0, 10)
      })
      for (let i = 0; i < DUST; i++) {
        const q = (t * 0.18 + off[i]) % 1
        const d = 0.2 + q * 2.4
        dp[i * 3] = dir[i].x * d
        dp[i * 3 + 1] = dir[i].y * d
        dp[i * 3 + 2] = dir[i].z * d
      }
      dustGeo.attributes.position.needsUpdate = true
      dustMat.opacity = 0.55 * clamp01((t - 0.8) / 1.2)
      group.rotation.y = t * 0.14
      pivot.rotation.x = 0.18 + Math.sin(t * 0.2) * 0.08
    },
  }
}

/* ────────────────────────────── X: los seguidores ──────────────────────────────── */

/** La cara, recortada en círculo con borde naranja. Se dibuja cuando carga la foto. */
function faceTexture(url: string) {
  const S = 256
  const tex = canvasTexture(S, S, () => {})
  const img = new Image()
  img.onload = () => {
    const g = (tex.image as HTMLCanvasElement).getContext("2d")!
    g.save()
    g.beginPath()
    g.arc(S / 2, S / 2, S / 2 - 10, 0, Math.PI * 2)
    g.clip()
    g.drawImage(img, 0, 0, S, S)
    g.restore()
    g.lineWidth = 10
    g.strokeStyle = "#FB923C"
    g.beginPath()
    g.arc(S / 2, S / 2, S / 2 - 6, 0, Math.PI * 2)
    g.stroke()
    tex.needsUpdate = true
  }
  img.src = url
  return tex
}

/**
 * Un punto cada 50 seguidores, en tres órbitas inclinadas alrededor de la cara. Entran
 * de a uno y después giran, cada órbita a su ritmo.
 */
function orbits(count: number, faceUrl: string): Built {
  const group = new Group()
  const n = Math.max(1, Math.round(count / FOLLOWERS_PER_DOT))
  const radii = [0.95, 1.35, 1.75]
  const sum = radii.reduce((a, b) => a + b, 0)
  const counts = radii.map((r) => Math.round((n * r) / sum))
  counts[2] += n - counts.reduce((a, b) => a + b, 0)
  const tilts: [number, number][] = [
    [1.15, 0.35],
    [1.3, -0.45],
    [1.05, 0.1],
  ]
  const dotGeo = new SphereGeometry(0.045, 12, 8)
  const dotMat = std(C.acc, { emissive: C.acc, emissiveIntensity: 0.45 })
  let idx = 0
  const rings = radii.map((r, j) => {
    const g = new Group()
    g.rotation.set(tilts[j][0], 0, tilts[j][1])
    const line = new Mesh(
      new RingGeometry(r - 0.005, r + 0.005, 128),
      new MeshBasicMaterial({ color: C.stone, side: DoubleSide, transparent: true, opacity: 0 }),
    )
    line.rotation.x = -Math.PI / 2
    g.add(line)
    const mesh = new InstancedMesh(dotGeo, dotMat, counts[j])
    g.add(mesh)
    group.add(g)
    const first = idx
    idx += counts[j]
    return { r, mesh, line, c: counts[j], first, speed: (0.22 - j * 0.05) * (j % 2 ? -1 : 1) }
  })

  const face = new Sprite(new SpriteMaterial({ map: faceTexture(faceUrl), transparent: true, depthWrite: false }))
  group.add(face)

  const o = new Object3D()
  return {
    group,
    R: 2.0,
    update(t) {
      face.scale.setScalar(Math.max(0.001, 0.95 * back(t / 0.6)))
      rings.forEach((ring) => {
        ;(ring.line.material as MeshBasicMaterial).opacity = 0.7 * clamp01((t - 0.3) / 0.8)
        for (let i = 0; i < ring.c; i++) {
          const a = (i / ring.c) * Math.PI * 2 + t * ring.speed
          const pop = back((t - 0.5 - ((ring.first + i) / n) * 2.4) / 0.45)
          o.position.set(Math.cos(a) * ring.r, 0, Math.sin(a) * ring.r)
          o.scale.setScalar(Math.max(0.001, pop))
          o.updateMatrix()
          ring.mesh.setMatrixAt(i, o.matrix)
        }
        ring.mesh.instanceMatrix.needsUpdate = true
      })
      group.rotation.y = Math.sin(t * 0.25) * 0.25
    },
  }
}

/**
 * Una nave chica, hecha de piezas: fuselaje, cabina, alas en flecha, deriva y la
 * tobera con su llama. Apunta a +Z, así `lookAt` la orienta en la ruta.
 */
function spaceship(glowMap: Texture) {
  const group = new Group()
  const hull = std(0xe7e5e4, { metalness: 0.35, roughness: 0.35 })
  const wingMat = std(C.steel, { metalness: 0.3, roughness: 0.45 })
  const accent = std(C.acc, { roughness: 0.4 })

  const body = new CylinderGeometry(0.06, 0.075, 0.32, 18)
  body.rotateX(Math.PI / 2)
  group.add(new Mesh(body, hull))
  const nose = new ConeGeometry(0.06, 0.17, 18)
  nose.rotateX(Math.PI / 2)
  nose.translate(0, 0, 0.245)
  group.add(new Mesh(nose, hull))
  const stripe = new CylinderGeometry(0.077, 0.077, 0.03, 18)
  stripe.rotateX(Math.PI / 2)
  stripe.translate(0, 0, -0.07)
  group.add(new Mesh(stripe, accent))

  const cockpit = new Mesh(new SphereGeometry(0.045, 16, 12), std(0x1c1917, { metalness: 0.7, roughness: 0.15 }))
  cockpit.scale.set(0.95, 0.75, 1.7)
  cockpit.position.set(0, 0.048, 0.09)
  group.add(cockpit)

  const wing = (side: 1 | -1) => {
    const sh = new Shape()
    sh.moveTo(0.04 * side, 0.06)
    sh.lineTo(0.3 * side, -0.1)
    sh.lineTo(0.31 * side, -0.16)
    sh.lineTo(0.04 * side, -0.15)
    sh.closePath()
    const geo = new ExtrudeGeometry(sh, { depth: 0.014, bevelEnabled: false })
    geo.rotateX(Math.PI / 2)
    geo.translate(0, 0.007 - 0.01, 0)
    return new Mesh(geo, wingMat)
  }
  group.add(wing(1), wing(-1))
  // Las puntas de las alas, en naranja.
  for (const side of [1, -1]) {
    const tip = new Mesh(new BoxGeometry(0.02, 0.022, 0.07), accent)
    tip.position.set(0.305 * side, -0.003, -0.13)
    group.add(tip)
  }

  const fin = new Shape()
  fin.moveTo(-0.06, 0)
  fin.lineTo(-0.15, 0.14)
  fin.lineTo(-0.19, 0.14)
  fin.lineTo(-0.16, 0)
  fin.closePath()
  const finGeo = new ExtrudeGeometry(fin, { depth: 0.012, bevelEnabled: false })
  finGeo.rotateY(-Math.PI / 2)
  finGeo.translate(-0.006, 0.05, 0)
  group.add(new Mesh(finGeo, wingMat))

  const nozzle = new CylinderGeometry(0.05, 0.062, 0.06, 18, 1, true)
  nozzle.rotateX(Math.PI / 2)
  nozzle.translate(0, 0, -0.19)
  group.add(new Mesh(nozzle, std(0x292524, { side: DoubleSide, metalness: 0.5 })))

  // La llama: un halo naranja y un centro casi blanco, que titilan.
  const glow = new Sprite(
    new SpriteMaterial({ map: glowMap, color: C.acc, transparent: true, depthWrite: false, blending: AdditiveBlending }),
  )
  glow.position.set(0, 0, -0.27)
  const core = new Sprite(
    new SpriteMaterial({ map: glowMap, color: 0xfff7ed, transparent: true, depthWrite: false, blending: AdditiveBlending }),
  )
  core.position.set(0, 0, -0.23)
  group.add(glow, core)

  return {
    group,
    update(t: number) {
      const f = 1 + 0.12 * Math.sin(t * 9) + 0.06 * Math.sin(t * 23)
      glow.scale.setScalar(0.3 * f)
      core.scale.setScalar(0.12 * f)
    },
  }
}

/* ─────────────────────────── Docta Valley: el coliseo ─────────────────────── */

/**
 * La pared de un coliseo: una arcada por piso, con los arcos calados (se ve a través)
 * y un ático con ventanitas arriba. Una sola bahía de ancho; se repite alrededor.
 */
function arcade(levels: number, attic: boolean) {
  const LV = 72
  const AT = attic ? 26 : 0
  const H = levels * LV + AT
  return canvasTexture(64, H, (g) => {
    g.fillStyle = "#B9A88E"
    g.fillRect(0, 0, 64, H)
    // Columnas adosadas en los bordes: repetidas, quedan entre arco y arco.
    g.fillStyle = "#CDBEA6"
    g.fillRect(0, 0, 7, H)
    g.fillRect(57, 0, 7, H)
    for (let i = 0; i < levels; i++) {
      const bottom = H - i * LV
      // La cornisa de arriba de cada piso.
      g.fillStyle = "#D8CBB5"
      g.fillRect(0, bottom - LV, 64, 7)
      g.fillStyle = "#8F7F68"
      g.fillRect(0, bottom - LV + 7, 64, 2)
      // El arco: el borde oscuro y después el calado.
      const top = bottom - LV + 22
      g.fillStyle = "#8F7F68"
      g.beginPath()
      g.arc(32, top, 19, Math.PI, 0)
      g.lineTo(51, bottom)
      g.lineTo(13, bottom)
      g.closePath()
      g.fill()
      g.globalCompositeOperation = "destination-out"
      g.beginPath()
      g.arc(32, top + 1, 16, Math.PI, 0)
      g.lineTo(48, bottom)
      g.lineTo(16, bottom)
      g.closePath()
      g.fill()
      g.globalCompositeOperation = "source-over"
    }
    if (attic) {
      g.fillStyle = "#D8CBB5"
      g.fillRect(0, 0, 64, 4)
      g.globalCompositeOperation = "destination-out"
      g.fillRect(26, 9, 12, 9)
      g.globalCompositeOperation = "source-over"
    }
  })
}

/**
 * Un coliseo con una persona por builder en las gradas, mirando a la arena. La pared
 * está entera atrás y derrumbada adelante, como el de Roma: si no, tapa a la gente.
 * Llegan de a una, en desorden, y cada tanto pasa la ola.
 */
function coliseum(count: number): Built {
  const group = new Group()
  const n = Math.max(1, Math.min(count, 800))
  const rand = rng(11)

  // Elipses: la arena adentro, la pared afuera. Proporción del de Roma.
  const A = 2.2
  const B = 1.8
  const a0 = 0.78
  const b0 = 0.5
  const rows = Math.max(3, Math.min(8, Math.round(Math.sqrt(n / 12))))
  const tierH = 0.12
  const ring = (j: number) => {
    const k = rows > 1 ? j / (rows - 1) : 0
    return { a: a0 + 0.22 + k * (A - 0.32 - a0 - 0.22), b: b0 + 0.22 + k * (B - 0.32 - b0 - 0.22) }
  }
  const per = (j: number) => {
    const { a, b } = ring(j)
    return Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)))
  }
  const total = Array.from({ length: rows }, (_, j) => per(j)).reduce((x, y) => x + y, 0)
  const counts = Array.from({ length: rows }, (_, j) => Math.round((n * per(j)) / total))
  counts[rows - 1] += n - counts.reduce((x, y) => x + y, 0)

  const seats: { x: number; y: number; z: number; a: number; start: number; ph: number }[] = []
  counts.forEach((c, j) => {
    const { a, b } = ring(j)
    const off = rand() * Math.PI * 2
    for (let i = 0; i < c; i++) {
      const th = off + (Math.PI * 2 * i) / c
      seats.push({ x: Math.sin(th) * a, y: 0.04 + (j + 1) * tierH, z: Math.cos(th) * b, a: th, start: 0, ph: rand() * Math.PI * 2 })
    }
  })
  // Se llena como un estadio: de la arena hacia afuera, con un poco de desorden.
  seats
    .map((s, i) => ({ i, r: s.y + rand() * tierH * 1.6 }))
    .sort((p, q) => p.r - q.r)
    .forEach((o, rank) => (seats[o.i].start = 0.5 + (rank / seats.length) * 2.2))

  const bodyGeo = new CylinderGeometry(0.036, 0.06, 0.11, 10)
  bodyGeo.translate(0, 0.055, 0)
  const headGeo = new SphereGeometry(0.04, 12, 10)
  headGeo.translate(0, 0.155, 0)
  const bodies = new InstancedMesh(bodyGeo, std(0xffffff, { roughness: 0.6 }), seats.length)
  const heads = new InstancedMesh(headGeo, std(0xffffff, { roughness: 0.5 }), seats.length)
  group.add(bodies, heads)

  // Las gradas: un anillo elíptico por fila, cada uno más alto que el de adentro.
  const ellipse = (a: number, b: number) => {
    const sh = new Shape()
    sh.absellipse(0, 0, a, b, 0, Math.PI * 2, false, 0)
    return sh
  }
  const stoneMat = std(0x57534e, { roughness: 0.9 })
  for (let j = 0; j <= rows; j++) {
    const inner = j === 0 ? { a: a0 + 0.06, b: b0 + 0.06 } : ring(j - 1)
    const outer = j === rows ? { a: A - 0.05, b: B - 0.05 } : ring(j)
    const hi = { a: (inner.a + outer.a) / 2, b: (inner.b + outer.b) / 2 }
    const lo = j === 0 ? { a: a0, b: b0 } : { a: (ring(j - 1).a + inner.a) / 2, b: (ring(j - 1).b + inner.b) / 2 }
    const sh = ellipse(j === rows ? outer.a : hi.a, j === rows ? outer.b : hi.b)
    sh.holes.push(ellipse(j === 0 ? lo.a : lo.a, j === 0 ? lo.b : lo.b))
    const geo = new ExtrudeGeometry(sh, { depth: 0.04 + j * tierH, bevelEnabled: false, curveSegments: 72 })
    geo.rotateX(-Math.PI / 2)
    group.add(new Mesh(geo, j % 2 ? stoneMat : std(0x44403c, { roughness: 0.9 })))
  }

  // La arena, con el borde encendido.
  const arena = new Mesh(new CylinderGeometry(1, 1, 0.04, 64), std(0x292524))
  arena.scale.set(a0, 1, b0)
  arena.position.y = 0.0
  const rim = new Mesh(new RingGeometry(1, 1.07, 72), new MeshBasicMaterial({ color: C.acc, side: DoubleSide }))
  rim.rotation.x = -Math.PI / 2
  rim.scale.set(a0, b0, 1)
  rim.position.y = 0.025
  group.add(arena, rim)

  // La pared: tres pisos y el ático atrás, dos a los costados, uno adelante.
  const LH = 0.3
  const BAYS = 44
  const tall = arcade(3, true)
  const mid = arcade(2, false)
  const low = arcade(1, false)
  const rear = 2.0
  const side = 0.42
  const parts: [Texture, number, number, number][] = [
    [tall, Math.PI - rear / 2, rear, 3 + 26 / 72],
    [mid, Math.PI - rear / 2 - side, side, 2],
    [mid, Math.PI + rear / 2, side, 2],
    [low, Math.PI + rear / 2 + side, Math.PI * 2 - rear - side * 2, 1],
  ]
  for (const [src, start, len, levels] of parts) {
    for (const inset of [0, 0.08]) {
      const tex = src.clone()
      tex.wrapS = RepeatWrapping
      tex.repeat.set(Math.round((BAYS * len) / (Math.PI * 2)), 1)
      tex.needsUpdate = true
      const h = levels * LH
      const wall = new Mesh(
        new CylinderGeometry(1, 1, h, Math.max(8, Math.round(len * 40)), 1, true, start, len),
        new MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: DoubleSide, roughness: 0.85 }),
      )
      wall.scale.set(A - inset, 1, B - inset)
      wall.position.y = h / 2
      group.add(wall)
    }
  }

  const o = new Object3D()
  const acc = new Color(C.acc)
  const soft = new Color(C.soft)
  const ink = new Color(C.ink)
  const tmp = new Color()

  group.position.set(0, -0.55, 0.15)
  const pivot = new Group()
  pivot.add(group)

  return {
    group: pivot,
    R: 2.3,
    update(t) {
      // La ola da la vuelta entera cada 4 s, desde los 2,6 s.
      const wave = t > 2.6 ? (t - 2.6) * ((Math.PI * 2) / 4) : -99
      seats.forEach((s, i) => {
        const pop = back((t - s.start) / 0.35)
        let d = 9
        if (wave > -99) {
          d = (((s.a - wave) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI
        }
        const up = Math.exp(-Math.pow(d / 0.28, 2))
        o.position.set(s.x, s.y + up * 0.1 + Math.sin(t * 1.4 + s.ph) * 0.005, s.z)
        o.rotation.set(0, 0, 0)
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
      pivot.rotation.x = 0.62
      pivot.rotation.y = Math.sin(t * 0.25) * 0.28
      pivot.scale.setScalar(Math.max(0.001, back(t / 0.6)))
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

  // La nave: da vueltas por el cielo pasando entre los repos, adelante y atrás.
  const ship = spaceship(glowMap)
  ship.group.scale.setScalar(0.001)
  group.add(ship.group)
  const route = (a: number) =>
    new Vector3(2.35 * Math.sin(a), 0.75 * Math.sin(2 * a) + 0.1, 0.25 + 1.05 * Math.cos(a))
  const TRAIL = 46
  const trailPos = new Float32Array(TRAIL * 3)
  const trailCol = new Float32Array(TRAIL * 3)
  const trailGeo = new BufferGeometry()
  trailGeo.setAttribute("position", new BufferAttribute(trailPos, 3))
  trailGeo.setAttribute("color", new BufferAttribute(trailCol, 3))
  const trail = new Points(
    trailGeo,
    new PointsMaterial({
      size: 0.07,
      map: glowMap,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  )
  group.add(trail)
  const flame = new Color(C.acc)
  const SHIP_T0 = 2.2
  const LAP = 16

  return {
    group,
    R: 2.45,
    update(t) {
      // Entra por atrás y da una vuelta cada 16 s.
      const a = Math.PI + ((t - SHIP_T0) / LAP) * Math.PI * 2
      const here = route(a)
      const ahead = route(a + 0.04)
      const k = clamp01((t - SHIP_T0) / 1.2)
      ship.group.position.copy(here)
      ship.group.lookAt(group.localToWorld(ahead.clone()))
      // Se inclina hacia adentro de la curva, como un avión.
      const prev = route(a - 0.04)
      const d1x = here.x - prev.x
      const d1z = here.z - prev.z
      const d2x = ahead.x - here.x
      const d2z = ahead.z - here.z
      const turn = (d2x * d1z - d2z * d1x) / (Math.hypot(d1x, d1z) * Math.hypot(d2x, d2z) || 1)
      ship.group.rotateZ(Math.max(-0.55, Math.min(0.55, turn * 9)))
      ship.group.scale.setScalar(Math.max(0.001, ease(k)))
      ship.update(t)
      for (let i = 0; i < TRAIL; i++) {
        const p = route(a - 0.035 - i * 0.012)
        trailPos.set([p.x, p.y, p.z], i * 3)
        const f = k * Math.pow(1 - i / TRAIL, 1.6) * 0.8
        trailCol.set([flame.r * f, flame.g * f, flame.b * f], i * 3)
      }
      trailGeo.attributes.position.needsUpdate = true
      trailGeo.attributes.color.needsUpdate = true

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
  // Las últimas cuatro, despacio: el título de cada hoja se tiene que poder leer.
  const pages = list.slice(-4)
  const n = pages.length
  const W = 1.45
  const D = 1.95
  const th = 0.04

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

  // Una hoja tarda 1 (1,6 s de reloj, con PACE) en pasar y queda quieta antes de la siguiente.
  const flip = 1
  const every = 1.35
  const first = 0.8

  const pivot = new Group()
  pivot.add(group)

  return {
    group: pivot,
    R: 1.95,
    update(t) {
      const landed = Math.min(n, Math.max(0, Math.floor((t - first - flip) / every) + 1))
      const leftH = 0.04 + landed * th
      const rightH = 0.04 + (n - landed) * th
      left.scale.y = leftH
      left.position.y = leftH / 2
      right.scale.y = Math.max(0.001, rightH)
      right.position.y = rightH / 2
      rightTop.position.y = rightH + 0.002

      sheets.forEach((s, i) => {
        const p = clamp01((t - first - i * every) / flip)
        // Visible mientras pasa, y la última que cayó queda arriba de la pila izquierda.
        s.visible = (p > 0 && p < 1) || (p >= 1 && i === landed - 1)
        if (!s.visible) return
        s.rotation.z = Math.PI * ease(p)
        s.position.y = (p >= 1 ? leftH : Math.max(leftH, rightH)) + 0.004
      })

      // La punta recorre los renglones de la página derecha, con el temblor de una mano.
      const w = t * 0.4
      const row = Math.floor(w) % 6
      const x = 0.22 + (w % 1) * 1.0
      const z = -0.65 + row * 0.26
      pen.position.set(x, rightH + 0.005 + Math.abs(Math.sin(t * 14)) * 0.01, z)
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
      dustScene.update(t, -1)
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
    tegu: () => curve(data.tegu, data.ahead, data.aheadLabel),
    docta: () => coliseum(data.builders),
    views: () => reach(data.views, data.topPost),
    followers: () => orbits(data.followers, data.face),
    sky: () => sky(data.repos, data.starred, data.names),
    book: () => book(data.pages),
    card: () => card(data.card),
  }
  type View = { el: HTMLElement; key: string; built?: Built; t: number; p0: number; on: boolean }
  const views: View[] = Array.from(root.querySelectorAll<HTMLElement>("[data-stage][data-scene]"))
    .filter((el) => factories[el.dataset.scene ?? ""])
    .map((el) => ({ el, key: el.dataset.scene!, t: 0, p0: -1, on: false }))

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
        v.p0 = -1
      }
      if (!v.built) {
        v.built = factories[v.key]()
        scene.add(v.built.group)
      }
      v.t += dt * PACE
      v.built.update(v.t, v.p0 >= 0 ? v.t - v.p0 : -1)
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
  // El de Tegu proyecta: la escena sigue desde donde está y la curva se estira.
  const project = (e: Event) => {
    const id = (e as CustomEvent<{ id: string }>).detail?.id
    views.forEach((v) => {
      if (id && v.el.closest(`[id="${id}"]`)) v.p0 = v.t
    })
  }
  window.addEventListener("bip:project", project)

  return {
    dispose() {
      cancelAnimationFrame(raf)
      running = false
      document.removeEventListener("visibilitychange", sync)
      window.removeEventListener("bip:replay", replay)
      window.removeEventListener("bip:project", project)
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
