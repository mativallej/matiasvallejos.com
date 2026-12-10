# article-cover Specification

## Purpose
Que un artículo del blog pueda declarar su propia portada, que esa portada se vea en la
página y que sea la imagen con la que el artículo se comparte, sin cambiar el
comportamiento de ningún post que no la declare.

## ADDED Requirements

### Requirement: El frontmatter acepta un bloque `cover` opcional

`src/lib/blog.ts` SHALL exponer un campo `cover: PostCover | null` en `BlogPost`, parseado
desde el frontmatter con la misma forma que `parseAudio` ya usa para `audio`. El parseo
SHALL devolver `null` cuando falta el bloque, cuando `src` no es un string no vacío, o
cuando `alt` no es un string no vacío.

#### Scenario: Un post con cover completa

- **WHEN** un `.md` de `content/blog/` declara `cover` con `src` y `alt`
- **THEN** `getPostBySlug` devuelve ese post con `cover.src` y `cover.alt`, y `cover.caption` definida solo si estaba en el frontmatter

#### Scenario: Un cover sin alt no es un cover

- **WHEN** un post declara `cover` con `src` pero sin `alt`
- **THEN** `post.cover` es `null` y el build no falla

#### Scenario: Los 14 posts existentes no cambian

- **WHEN** se corre `npm run build` sin tocar ningún `.md` existente
- **THEN** todos devuelven `cover: null` y el build pasa

### Requirement: La portada se renderiza debajo del header y arriba del cuerpo

Cuando `post.cover` no es `null`, la página del post SHALL renderizar la imagen en un
`<figure>` ubicado después del header (fecha, título, descripción y tags) y antes del
cuerpo, con el `alt` del frontmatter y con `width` y `height` explícitos de 1200 y 630 para
reservar el espacio antes de que cargue.

#### Scenario: Con caption

- **WHEN** el cover trae `caption`
- **THEN** el `<figure>` incluye un `<figcaption>` con ese texto

#### Scenario: Sin caption

- **WHEN** el cover no trae `caption`
- **THEN** no se renderiza ningún `<figcaption>` ni contenedor vacío

#### Scenario: Sin cover no hay figure

- **WHEN** `post.cover` es `null`
- **THEN** el HTML del post no contiene ningún `<figure>` de portada y el cuerpo arranca donde arrancaba antes

### Requirement: La portada es la imagen con la que el artículo se comparte

`generateMetadata` del post SHALL usar `${SITE_URL}${post.cover.src}` como `og:image` y
como `twitter:image` cuando el post tiene cover, y `${SITE_URL}/og-1200x630.jpg` cuando no.
La URL emitida SHALL ser absoluta en los dos casos.

#### Scenario: Un post con cover declara su propia imagen

- **WHEN** se corre `npm run build && npm run start` y se inspecciona el `<head>` del post con cover
- **THEN** `og:image` y `twitter:image` apuntan a `https://www.matiasvallejos.com/images/blog/<slug>/cover-1200x630.png`

#### Scenario: Un post sin cover conserva la global

- **WHEN** se inspecciona el `<head>` de cualquiera de los 14 posts existentes
- **THEN** `og:image` sigue siendo `https://www.matiasvallejos.com/og-1200x630.jpg`

#### Scenario: Nunca una ruta relativa

- **WHEN** se inspecciona el `<head>` de un post con cover
- **THEN** el valor de `og:image` empieza con `https://`

### Requirement: La portada entra en el `og:image` con sus dimensiones declaradas

El objeto de `openGraph.images` SHALL seguir declarando `width: 1200` y `height: 630`, y el
archivo referenciado SHALL tener esas dimensiones reales.

#### Scenario: El archivo mide lo que el metadata dice

- **WHEN** se inspecciona `public/images/blog/<slug>/cover-1200x630.png`
- **THEN** mide 1200×630 píxeles

### Requirement: El artículo se publica con su portada

El repo SHALL contener `content/blog/como-cambiar-de-carrera-cuando-sentis-que-ya-es-tarde.md`
declarando su `cover`, y la ruta `/como-cambiar-de-carrera-cuando-sentis-que-ya-es-tarde`
SHALL responder 200 en los dos locales.

#### Scenario: La ruta responde

- **WHEN** se piden `/como-cambiar-de-carrera-cuando-sentis-que-ya-es-tarde` y su equivalente en `/es/`
- **THEN** las dos devuelven 200 y muestran la portada

#### Scenario: Entra en el sitemap

- **WHEN** se pide `/sitemap.xml`
- **THEN** aparece la entrada del artículo, porque `getAllPosts()` ya alimenta el sitemap
