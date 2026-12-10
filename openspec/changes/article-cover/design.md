# Design

## La forma del dato

Espejo exacto de `PostAudio` / `parseAudio`, que ya resuelve este mismo problema en
`src/lib/blog.ts:16-55`.

```ts
export type PostCover = {
  src: string
  alt: string
  caption?: string
}

// Un post sin `cover`, o con un `cover` sin `src` o sin `alt`, no tiene portada.
// Devolver null y no romper es el contrato que ya usa parseAudio.
function parseCover(raw: unknown): PostCover | null {
  if (!raw || typeof raw !== "object") return null
  const { src, alt, caption } = raw as Record<string, unknown>
  if (typeof src !== "string" || src.length === 0) return null
  if (typeof alt !== "string" || alt.length === 0) return null
  return { src, alt, caption: typeof caption === "string" ? caption : undefined }
}
```

`alt` es obligatorio a nivel de parseo, no de convención. Un `cover` sin `alt` se trata
como si no existiera. Es la única forma de que la regla se cumpla sin un linter.

## La URL absoluta, que es donde esto se rompe

`og:image` y `twitter:image` **tienen que ser absolutas**. Una ruta relativa como
`/images/blog/.../cover.png` la aceptan los validadores pero X y LinkedIn no la resuelven,
y la tarjeta sale sin imagen. El `src` del frontmatter es relativo (porque el `<img>` de la
página lo necesita así), por lo tanto el metadata lo tiene que prefijar:

```ts
const ogImage = post.cover ? `${SITE_URL}${post.cover.src}` : `${SITE_URL}/og-1200x630.jpg`
```

Mismo `SITE_URL` que ya se importa en ese archivo. Sin `absoluteUrl()` porque esa helper es
para rutas de página, no para assets.

## Dimensiones: una sola imagen para dos trabajos

La portada hace de hero en la página y de tarjeta al compartir, y son dos relaciones de
aspecto distintas. Se resuelve eligiendo **1200×630 (1,91:1)** y no otra cosa:

- Es el estándar de Open Graph y el que X espera para `summary_large_image`, que es la card
  que este repo ya declara.
- Como hero a 1080px de ancho (el `max-w` del artículo) da 567px de alto, que es una
  proporción razonable y no empuja el cuerpo abajo del fold.

El archivo de **1600×900** que está en la carpeta **no lo usa el sitio**. Es para la
portada del X Article, que es otro formato y se sube a mano. Queda versionado al lado del
artículo para que no se pierda.

## Dónde va en la página

Debajo del header existente (fecha · tiempo de lectura · título · descripción · tags) y
arriba del cuerpo. No arriba del título.

El motivo es que el `<h1>` es lo primero que tiene que leer alguien que llega de un link, y
una imagen de 567px de alto antes del título empuja el título abajo del fold en mobile. El
patrón "header después, imagen antes" lo usan los medios para vender la nota en una
portada; acá el lector ya hizo click, el título ya cumplió su trabajo en la card.

Markup, con `images.unoptimized: true` ya configurado:

```tsx
{post.cover && (
  <figure className="mb-12">
    <img
      src={post.cover.src}
      alt={post.cover.alt}
      width={1200}
      height={630}
      className="w-full rounded-lg border border-[#3D3935]/60"
    />
    {post.cover.caption && (
      <figcaption className="mt-3 font-mono text-caption text-[#57534E]">
        {post.cover.caption}
      </figcaption>
    )}
  </figure>
)}
```

`width` y `height` explícitos aunque el optimizador esté apagado: sin eso el navegador no
reserva el espacio y la página salta cuando carga la imagen (CLS).

## Por qué no un OG generado al vuelo

`next/og` permitiría componer la tarjeta con el título sobre un fondo de marca y resolver
los 14 posts de una. Se descarta:

- Produciría **la misma tarjeta con distinto texto**, que es una versión más prolija del
  problema actual, no una solución. Lo que distingue una card es la imagen, no la
  tipografía del título.
- La portada de este artículo (la foto de un papel escrito a mano en 2021) es justamente lo
  que ninguna plantilla puede generar, y es la razón por la que funciona.

## Deuda que deja abierta

- **El listado `/blog` no muestra la portada.** Cuando varios posts la tengan, mostrarla en
  las tarjetas del índice va a tener sentido. Hoy, con uno solo, dejaría el listado disparejo.
- **Los 14 posts viejos siguen con la card genérica.** No es regresión, es el estado actual.
