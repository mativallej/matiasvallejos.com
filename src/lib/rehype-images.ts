/**
 * Las imagenes de un post salen de Markdown, asi que `rehype-stringify` emite un
 * `<img src>` pelado: sin optimizador, sin `srcset` y sin `loading`. Medido sobre
 * `/la-marca-es-producto` el 2026-12-16, eso eran **1.322 KB de pagina, 950 de
 * ellos en cinco imagenes** que el navegador baja antes de pintar el primer
 * parrafo — un PNG de 355 KB entre ellas.
 *
 * Este plugin las pasa por dos cosas que `next/image` ya hace en el resto del
 * sitio y que el pipeline de Markdown se saltea:
 *
 * 1. **`loading="lazy"`**, asi lo que esta abajo del fold deja de competir con el
 *    texto. El LCP de un post es un `<p>`, no una imagen: no hay nada que perder.
 * 2. **El optimizador de Next** (`/_next/image`), que sirve WebP/AVIF y el ancho
 *    que el viewport pide en vez del original.
 *
 * Solo toca rutas locales de `/images/...`. Deja como estan las externas, los SVG
 * —el optimizador los pasa de largo— y cualquier `<img>` que el post ya haya
 * escrito a mano con `loading` o `srcset` propios.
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

export function rehypeOptimizeImages() {
  return (tree: Node) => {
    visit(tree, (node) => {
      if (node.type !== "element" || node.tagName !== "img") return

      const props = (node.properties ??= {})
      const src = props.src

      if (typeof src !== "string" || !src.startsWith("/images/")) return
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
  }
}
