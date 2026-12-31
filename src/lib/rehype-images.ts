import path from "node:path"
import sharp from "sharp"

/**
 * Las imagenes de un post salen de Markdown, asi que `rehype-stringify` emite un
 * `<img src>` pelado: sin optimizador, sin `srcset` y sin `loading`. Medido sobre
 * `/la-marca-es-producto` el 2026-12-16, eso eran **1.322 KB de pagina, 950 de
 * ellos en cinco imagenes** que el navegador baja antes de pintar el primer
 * parrafo — un PNG de 355 KB entre ellas.
 *
 * Este plugin las pasa por tres cosas que `next/image` ya hace en el resto del
 * sitio y que el pipeline de Markdown se saltea:
 *
 * 1. **`loading="lazy"`**, asi lo que esta abajo del fold deja de competir con el
 *    texto. El LCP de un post es un `<p>`, no una imagen: no hay nada que perder.
 * 2. **El optimizador de Next** (`/_next/image`), que sirve WebP/AVIF y el ancho
 *    que el viewport pide en vez del original.
 * 3. **`width` y `height`** con la medida real del archivo, asi el navegador guarda
 *    el lugar antes de que la imagen llegue y el texto no salta (CLS 0.025 → 0).
 *
 * Solo toca rutas locales de `/images/...`. Deja como estan las externas; a los SVG
 * —el optimizador los pasa de largo— les pone solo la medida. Lo que el post ya haya
 * escrito a mano en su `<img>` tampoco se pisa.
 */

const WIDTHS = [640, 828, 1200, 1920]
const QUALITY = 75

type Node = {
  type: string
  tagName?: string
  properties?: Record<string, unknown>
  children?: Node[]
}

const optimized = (src: string, width: number) =>
  `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${QUALITY}`

function visit(node: Node, fn: (n: Node) => void) {
  fn(node)
  for (const child of node.children ?? []) visit(child, fn)
}

/** La medida con la que se ve el archivo. Si no se puede leer, el post sale igual. */
async function measure(src: string) {
  try {
    const file = path.join(process.cwd(), "public", decodeURIComponent(src))
    const { width, height, orientation = 1 } = await sharp(file).metadata()
    // Del 5 en adelante la foto esta guardada de costado y se muestra girada.
    return orientation >= 5 ? { width: height, height: width } : { width, height }
  } catch {
    return null
  }
}

export function rehypeOptimizeImages() {
  return async (tree: Node) => {
    const sizes: Promise<void>[] = []

    visit(tree, (node) => {
      if (node.type !== "element" || node.tagName !== "img") return

      const props = (node.properties ??= {})
      const src = props.src

      if (typeof src !== "string" || !src.startsWith("/images/")) return

      if (props.width === undefined && props.height === undefined) {
        sizes.push(
          measure(src).then((size) => {
            if (size) Object.assign(props, size)
          }),
        )
      }

      if (src.endsWith(".svg")) return

      // Un post que ya se ocupo de esto a mano manda el.
      if (props.loading === undefined) props.loading = "lazy"
      if (props.decoding === undefined) props.decoding = "async"

      if (props.srcSet === undefined && props.srcset === undefined) {
        props.srcSet = WIDTHS.map((w) => `${optimized(src, w)} ${w}w`).join(", ")
        // El cuerpo del post mide 720px como maximo; abajo de eso ocupa el ancho
        // de la pantalla menos los margenes.
        props.sizes = "(max-width: 768px) 100vw, 720px"
        props.src = optimized(src, 1200)
      }
    })

    await Promise.all(sizes)
  }
}
