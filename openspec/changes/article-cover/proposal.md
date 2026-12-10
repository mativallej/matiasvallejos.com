# Proposal

## Why

**Hoy ningún artículo del blog tiene portada, y los 14 comparten la misma imagen al compartirse.**

```ts
// app/[locale]/[slug]/page.tsx:28
const ogImage = `${SITE_URL}/og-1200x630.jpg`
```

Esa línea está adentro de `generateMetadata` del post, así que *todos* los posts declaran
la misma `og:image` y la misma `twitter:image`. Compartir "Un equipo no se busca" y
compartir "Quién me manda a hacer un marketplace" produce en X y en LinkedIn **la misma
tarjeta**, con la misma foto. La card es lo único que se ve antes de decidir si se hace
click, y hoy no distingue un artículo de otro.

Y en la página tampoco hay portada. El header del post (`app/[locale]/[slug]/page.tsx:98-112`)
es fecha, tiempo de lectura, título, descripción y tags. El `BlogPost` de `src/lib/blog.ts:25-36`
no tiene ningún campo de imagen: `slug`, `title`, `description`, `date`, `tags`, `category`,
`featured`, `twitterUrl`, `audio`, `content`. Las imágenes de los artículos existen
(`public/images/blog/<slug>/`) pero entran como Markdown dentro del cuerpo, nunca como
portada.

El disparador concreto es el artículo *"Cómo cambiar de carrera cuando sentís que ya es
tarde"*, que tiene portada propia hecha: la foto del plan de convergencia escrito a mano,
invertida sobre `#080706` con los totales en `#FB923C`. Hoy no hay dónde ponerla.

## What Changes

- **El frontmatter acepta un bloque `cover` opcional**, en la misma línea del bloque
  `audio` que ya existe y que `parseAudio` (`src/lib/blog.ts:42-55`) valida a mano:

  ```yaml
  cover:
    src: "/images/blog/<slug>/cover-1200x630.png"
    alt: "La hoja del plan de convergencia, escrita a mano en 2021"
    caption: "El plan de convergencia, agosto a diciembre. Escrito a mano."   # opcional
  ```

- **Un post con `cover` la renderiza** arriba del cuerpo, debajo del header, con su
  caption si la tiene.
- **Un post con `cover` la usa como `og:image` y `twitter:image`**, en vez del
  `/og-1200x630.jpg` global. Un post sin `cover` sigue usando el global, exactamente como
  hoy.
- **Se publica el artículo** `content/blog/como-cambiar-de-carrera-cuando-sentis-que-ya-es-tarde.md`
  como el primer consumidor de la capacidad.

**No cambia:** los 14 posts existentes. Ninguno declara `cover`, así que ninguno cambia de
comportamiento ni de card. La capacidad es puramente aditiva.

## Capabilities

### New Capabilities

- `article-cover` — el bloque `cover` del frontmatter, su render en la página y su efecto
  sobre la tarjeta al compartir.

### Modified Capabilities

*(ninguna)*

## Impact

| Archivo | Qué pasa |
|---|---|
| `src/lib/blog.ts` | `PostCover` + `parseCover` (espejo de `PostAudio`/`parseAudio`) y el campo en `BlogPost` |
| `app/[locale]/[slug]/page.tsx` | `ogImage` deja de ser constante; se renderiza la portada en el header |
| `content/blog/como-cambiar-de-carrera-cuando-sentis-que-ya-es-tarde.md` | **nuevo** — el artículo |
| `public/images/blog/como-cambiar-de-carrera-cuando-sentis-que-ya-es-tarde/` | **ya copiadas**: `cover-1200x630.png` (208 KB), `cover-1600x900.png` (333 KB, para el X Article, no la usa el sitio), `01-plan-de-convergencia.png`, `02-apuntes-html-css.webp`, `04-interes-compuesto.png` |

**Qué ve producción al mergear:** los 14 posts viejos, idénticos. El artículo nuevo, con su
portada arriba y con su propia tarjeta al compartirse.

## Por qué el `cover` es un bloque y no un string

Podría ser `cover: "/images/..."` y listo. Va como bloque por tres razones:

1. **El `alt` no es opcional en la práctica.** Una portada sin texto alternativo es una
   imagen muda para un lector de pantalla y para Google. Si el campo es un string, el `alt`
   no tiene dónde vivir y termina siendo el título del post, que casi nunca describe la
   imagen.
2. **El precedente ya existe en este repo.** `audio` es un bloque con `src` + metadatos y
   `parseAudio` lo valida devolviendo `null` cuando falta `src`. Copiar esa forma es más
   barato que inventar otra.
3. **La caption es contenido.** En este artículo la portada es una foto de un documento de
   2021, y decir qué es forma parte del argumento.

## Lo que este change NO hace

- **No genera portadas.** No hay OG dinámico, ni `next/og`, ni plantilla. La portada es un
  archivo que alguien diseñó y puso en `public/`. Un generador automático produciría la
  misma tarjeta genérica que el problema que este change viene a resolver.
- **No pone portada a los 14 posts viejos.** Cada uno necesita una imagen propia y eso es
  trabajo de diseño, no de código. Van entrando de a uno.
- **No toca `/blog`** (el listado). Mostrar la portada en las tarjetas del índice es un
  cambio de layout con su propia discusión. Queda anotado como deuda.
