import * as THREE from "three"

/**
 * La cara de la credencial se dibuja en un <canvas> 2D y se sube como textura.
 * Es a proposito: evita tener que modelar y versionar un .glb, deja el texto en
 * el idioma de la pagina y usa las mismas fuentes que el resto del sitio.
 */
const W = 768
const H = 1080

const BG = "#0C0A09"
const BORDER = "#3D3935"
const WHITE = "#FAFAF9"
const MUTED = "#A8A29E"
const DIM = "#57534E"
const ORANGE = "#E8742A"

/** Las familias reales que next/font le puso a las variables CSS del layout. */
function fonts() {
  const root = getComputedStyle(document.documentElement)
  return {
    serif: root.getPropertyValue("--font-stix").trim() || "Georgia, serif",
    mono: root.getPropertyValue("--font-jetbrains").trim() || "monospace",
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/**
 * La tira de abajo no es un codigo de barras: es la linea de anos, una marca por
 * ano desde que empezo a jugar hasta hoy, con el ultimo encendido. Es el mismo
 * relato que cuenta la seccion "La historia".
 */
function yearStrip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  from: number,
  to: number,
) {
  const years = to - from + 1
  const gap = w / (years - 1)
  for (let i = 0; i < years; i++) {
    const last = i === years - 1
    const cx = x + i * gap
    const h = last ? 26 : 14
    ctx.fillStyle = last ? ORANGE : "#44403C"
    ctx.fillRect(Math.round(cx), y + (26 - h), 3, h)
  }
  ctx.font = `500 17px ${fonts().mono}`
  ctx.fillStyle = DIM
  ctx.textAlign = "left"
  ctx.fillText(String(from), x, y + 56)
  ctx.textAlign = "right"
  ctx.fillStyle = ORANGE
  ctx.fillText(String(to), x + w, y + 56)
  ctx.textAlign = "left"
}

function base(ctx: CanvasRenderingContext2D) {
  // El borde redondeado y la ranura del clip son geometria 3D (ver lanyard.tsx).
  // Aca solo va el fondo.
  ctx.fillStyle = BG
  ctx.fillRect(0, 0, W, H)
}

function loadPhoto(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

export type BadgeCopy = {
  name: string
  jobTitle: string
  place: string
  nationality: string
  pillars: string[]
  /** La linea de anos de abajo: desde que empezo a jugar hasta hoy. */
  from: number
  to: number
  site: string
  photo: string
}

export async function paintBadge(copy: BadgeCopy): Promise<{
  front: THREE.CanvasTexture
  back: THREE.CanvasTexture
}> {
  try {
    await document.fonts.ready
  } catch {}
  const { serif, mono } = fonts()
  const photo = await loadPhoto(copy.photo)

  // --- Frente
  const f = document.createElement("canvas")
  f.width = W
  f.height = H
  const ctx = f.getContext("2d")!
  base(ctx)

  ctx.font = `500 22px ${mono}`
  ctx.fillStyle = DIM
  ctx.textAlign = "left"
  ctx.fillText(copy.site.toUpperCase(), 56, 150)
  ctx.textAlign = "right"
  ctx.fillStyle = ORANGE
  ctx.fillText(copy.nationality.toUpperCase(), W - 56, 150)

  const px = 56
  const py = 196
  const pw = W - 112
  const ph = 520
  ctx.save()
  roundRect(ctx, px, py, pw, ph, 28)
  ctx.clip()
  ctx.fillStyle = "#12100E"
  ctx.fillRect(px, py, pw, ph)
  if (photo) {
    // cover: la foto llena el marco sin deformarse
    const scale = Math.max(pw / photo.width, ph / photo.height)
    const dw = photo.width * scale
    const dh = photo.height * scale
    ctx.drawImage(photo, px + (pw - dw) / 2, py + (ph - dh) / 2 - 20, dw, dh)
  }
  ctx.restore()
  ctx.strokeStyle = BORDER
  ctx.lineWidth = 2
  roundRect(ctx, px, py, pw, ph, 28)
  ctx.stroke()

  ctx.textAlign = "left"
  ctx.fillStyle = WHITE
  ctx.font = `400 74px ${serif}`
  ctx.fillText(copy.name, 56, 810)

  // El jobTitle lo elige Matias y puede crecer: paso de 28 caracteres a 43 en
  // español y 46 en ingles. A 25px de mono, 46 caracteres miden ~690px contra los
  // 656 que hay entre margen y margen, asi que se salia de la credencial. El cuerpo
  // se achica hasta entrar en vez de cortarse, y el piso son 16px para que siga
  // siendo legible en la textura.
  ctx.fillStyle = MUTED
  const jobMax = W - 112
  let jobSize = 25
  ctx.font = `500 ${jobSize}px ${mono}`
  while (jobSize > 16 && ctx.measureText(copy.jobTitle).width > jobMax) {
    jobSize -= 1
    ctx.font = `500 ${jobSize}px ${mono}`
  }
  ctx.fillText(copy.jobTitle, 56, 858)

  ctx.strokeStyle = BORDER
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(56, 906)
  ctx.lineTo(W - 56, 906)
  ctx.stroke()

  ctx.fillStyle = DIM
  ctx.font = `500 22px ${mono}`
  ctx.fillText(copy.place.toUpperCase(), 56, 956)
  yearStrip(ctx, 56, 982, W - 112, copy.from, copy.to)

  // --- Dorso
  const b = document.createElement("canvas")
  b.width = W
  b.height = H
  const bx = b.getContext("2d")!
  base(bx)

  bx.textAlign = "left"
  bx.fillStyle = DIM
  bx.font = `500 22px ${mono}`
  bx.fillText(copy.site.toUpperCase(), 56, 150)

  let y = 360
  for (const pillar of copy.pillars) {
    bx.fillStyle = ORANGE
    bx.fillRect(56, y - 26, 6, 32)
    bx.fillStyle = WHITE
    bx.font = `400 62px ${serif}`
    bx.fillText(pillar, 86, y)
    y += 112
  }

  bx.fillStyle = DIM
  bx.font = `500 22px ${mono}`
  bx.fillText(copy.place.toUpperCase(), 56, 956)
  yearStrip(bx, 56, 982, W - 112, copy.from, copy.to)

  const front = new THREE.CanvasTexture(f)
  const back = new THREE.CanvasTexture(b)
  for (const t of [front, back]) {
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    t.needsUpdate = true
  }
  return { front, back }
}
