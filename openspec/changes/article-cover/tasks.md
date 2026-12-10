# Tasks

> Change creado el **2026-12-10**. Depende de nada; se puede aplicar antes o después de
> `career-roadmap-page`. Si se aplica después, el artículo ya va a poder linkear a `/plan`
> con un link vivo.

## 0 · Antes

> **El artículo terminado vive en este change**, en `article/como-cambiar-de-carrera-cuando-sentis-que-ya-es-tarde.md`.
> Está cerrado: 2.886 palabras, frontmatter completo, imágenes resueltas, links resueltos,
> video embebido. **No se reescribe nada de él al implementar.** La fuente editorial es el
> vault de Obsidian (`Personal Brand/Content/Create/Organic/Blog/`), que además guarda el
> historial de decisiones y las auditorías de voz en su footer.

- [x] 0.1 Leer `src/lib/blog.ts:16-55` (el bloque `PostAudio` + `parseAudio`). Es el molde
      exacto. No inventar otra forma de validar.
- [x] 0.2 Leer `app/[locale]/[slug]/page.tsx:20-55` y `:85-130`. Ahí están la línea del
      `ogImage` hardcodeado y el header del post.

## 1 · La capa de contenido

- [x] 1.1 Agregar `PostCover` y `parseCover` en `src/lib/blog.ts`, y el campo `cover` en
      `BlogPost`. `alt` vacío o ausente devuelve `null`, igual que `parseAudio` con `src`.
      Verifica: `npx tsc --noEmit`.
- [x] 1.2 Confirmar que los 14 posts existentes siguen parseando con `cover: null`.
      Verifica: `npm run build` pasa y `/blog` lista los 14.

## 2 · El render

- [x] 2.1 Renderizar el `<figure>` de portada en `app/[locale]/[slug]/page.tsx`, después
      del `</header>` y antes del cuerpo. Con `width={1200} height={630}` explícitos.
      Verifica: visual, y que no haya salto de layout al cargar.
- [x] 2.2 `<figcaption>` solo si hay caption. Sin contenedor vacío cuando no la hay.
      Verifica: probar los dos casos a mano.
- [x] 2.3 Mobile: la portada no puede generar scroll horizontal a 375px.
      Verifica: DevTools a 375px.

## 3 · La tarjeta al compartir

- [x] 3.1 Reemplazar `const ogImage = ${SITE_URL}/og-1200x630.jpg` por el condicional sobre
      `post.cover`, prefijando `SITE_URL`. **La URL tiene que quedar absoluta**: una ruta
      relativa pasa los validadores y después la card sale sin imagen.
      Verifica: `curl -s localhost:3000/<slug> | grep 'og:image'` devuelve una URL con `https://`.
- [x] 3.2 Verificar que un post sin cover sigue emitiendo el `/og-1200x630.jpg` global.
      Verifica: mismo curl sobre `/un-equipo-no-se-busca`.

## 4 · El artículo

- [x] 4.1 **El artículo ya está listo para producción dentro de este change.** Copiarlo tal
      cual, no reescribirlo ni re-traducirlo del vault:
      `cp openspec/changes/article-cover/article/como-cambiar-de-carrera-cuando-sentis-que-ya-es-tarde.md content/blog/`
      Trae el frontmatter completo (incluido el bloque `cover`), las 5 imágenes con su ruta
      y su `alt`, los 4 links resueltos y el `<iframe>` del video. Sin marcadores.
      Verifica: `grep -nE "\[IMAGEN|\[LINK|\[VIDEO" content/blog/*.md` no devuelve nada.
- [x] 4.2 **Las 7 imágenes ya están en el repo**, en
      `public/images/blog/como-cambiar-de-carrera-cuando-sentis-que-ya-es-tarde/`:
      `cover-1200x630.png` · `cover-1600x900.png` (solo para el X Article, el sitio no la
      usa) · `01-plan-de-convergencia.png` · `02-apuntes-html-css.webp` · `03-books.png` ·
      `04-interes-compuesto.png` · `05-github.jpg`.
      Verifica: `ls public/images/blog/como-cambiar-de-carrera-cuando-sentis-que-ya-es-tarde/`
      devuelve 7 archivos, todos con permisos 644.
- [x] 4.3 El `<iframe>` del video ya viene en el Markdown porque `remark-gfm` no convierte
      una URL suelta en embed, y el pipeline de `src/lib/blog.ts` no sanitiza HTML, así que
      pasa tal cual. Viene con `loading="lazy"`, dominio `youtube-nocookie.com` y un
      contenedor de aspect-ratio 16:9.
      Verifica: visual a 375px, que el video no desborde.

## 5 · Cierre

- [x] 5.1 `npx tsc --noEmit` limpio. No es opcional: `typescript.ignoreBuildErrors: true`.
- [x] 5.2 `npm run lint` limpio.
- [x] 5.3 `npm run build && npm run start`, y verificar a mano el post en los dos locales.
- [ ] 5.4 Pasar la card por el validador de X y por el Post Inspector de LinkedIn antes de
      compartir. LinkedIn cachea: si se comparte con la card rota, queda rota.
- [ ] 5.5 Subir aparte `cover-1600x900.png` como portada del X Article. El sitio no la usa.

## Qué quedó hecho

**Implementado el 2026-12-10.**

### Hecho

| Archivo | Qué |
|---|---|
| `src/lib/blog.ts` | `PostCover` + `parseCover` (espejo exacto de `PostAudio`/`parseAudio`), campo `cover` en `BlogPost`, poblado en `getAllPosts` y en `getPostBySlug`. Además `allowDangerousHtml` en el pipeline — ver "Lo que el change daba por sentado y no era cierto" |
| `app/[locale]/[slug]/page.tsx` | `ogImage` condicional sobre `post.cover` con `SITE_URL` adelante, y el `<figure>` de portada entre el `</header>` y el cuerpo |
| `content/blog/como-cambiar-de-carrera-cuando-sentis-que-ya-es-tarde.md` | **nuevo** — copiado tal cual desde `article/`, sin reescribir nada |
| `public/images/blog/como-cambiar-.../` | las 7 imágenes ya estaban; se normalizaron a 644 |

### Verificado, con el comando

- **`npx tsc --noEmit`** — cero errores en `blog.ts` y en `[slug]/page.tsx`. Siguen los 14 preexistentes, todos en archivos que este change no toca.
- **`npm run build`** — pasa. El post prerenderiza en los dos locales.
- **Rutas** — `/como-cambiar-de-carrera-cuando-sentis-que-ya-es-tarde` y su `/es/` devuelven **200**.
- **`og:image` con portada** → `https://www.matiasvallejos.com/images/blog/como-cambiar-.../cover-1200x630.png`, absoluta, con `width=1200`, `height=630` y el `alt` del frontmatter. Igual en `twitter:image`.
- **`og:image` sin portada** → los 14 viejos siguen con `https://www.matiasvallejos.com/og-1200x630.jpg`. Chequeado en `un-equipo-no-se-busca`, `como-medis-determina-hacia-donde-vas` y `la-marca-es-producto`.
- **`<figure>` de portada** — presente con su `<figcaption>` en el post nuevo; **0 ocurrencias** en los posts sin cover, sin contenedor vacío.
- **`parseCover`, casos negativos** — sin bloque → `null` · string suelto → `null` · `src` sin `alt` → `null` · `alt` vacío → `null` · `src` vacío → `null`. Con `src`+`alt` devuelve el objeto, y `caption` solo si estaba.
- **Los 14 viejos parsean con `cover: null`**, verificado recorriendo `content/blog/` con el mismo parser.
- **`cover-1200x630.png` mide 1200×630 reales** (leído del header PNG). La de 1600×900 también mide lo que dice y el sitio no la referencia.
- **Sitemap** — el artículo entra en las dos variantes de locale, vía `getAllPosts()`.
- **`/blog`** lista los 15.
- **Mobile y desktop** — Chrome headless a 375, 768 y 1280px, en los dos locales: `scrollWidth === clientWidth` en los 6 casos. La portada escala 343×181 → 736×387 → 1016×534. El video queda 16:9 (343×193 / 720×405) y no desborda.
- **Imágenes** — las 8 del post cargan, cero respuestas >= 400 tras recorrer la página entera.
- **Lint** — limpio en los dos archivos (con un rig flat-config externo; `npm run lint` está roto en el repo por su cuenta, ver el change `career-roadmap-page`).

### Lo que el change daba por sentado y no era cierto

**La tarea 4.3 afirmaba que el `<iframe>` "pasa tal cual" porque "el pipeline de `src/lib/blog.ts` no sanitiza HTML". Es falso, y el video no se renderizaba.**

`remark-rehype` **descarta** los nodos de HTML crudo salvo que se le pase
`allowDangerousHtml: true`, y `rehype-stringify` necesita la misma opción para emitirlos.
Sin las dos, el bloque del video desaparecía en silencio: el HTML servido tenía **0**
ocurrencias de `iframe`. No fallaba el build ni el lint ni el tsc — simplemente no estaba
el video, que es la prueba fechada en público más fuerte del artículo.

Se agregó `allowDangerousHtml: true` a `remarkRehype` y a `rehypeStringify`.

**Alcance real del cambio:** de los 15 posts, **el nuevo es el único con HTML crudo**
(verificado con `grep -lE "^<[a-z]+[ >]" content/blog/*.md`), así que los otros 14 renderizan
idéntico. El contenido del blog es Markdown propio commiteado en el repo, nunca input de
usuario, así que no hay superficie que sanitizar. **Si alguna vez el blog acepta Markdown
de terceros, esto hay que revertirlo o meter `rehype-sanitize`.**

### Lo que quedó afuera

- **5.4 — validar la card en X y en LinkedIn.** No se puede hacer contra `localhost`: los
  dos validadores necesitan la URL pública. **Hay que correrlo después del deploy y antes
  de compartir** — LinkedIn cachea, y si se comparte con la card rota queda rota.
- **5.5 — subir `cover-1600x900.png` como portada del X Article.** Es una acción manual en
  X, fuera del repo.

### Deuda que este change deja anotada

- **El listado `/blog` no muestra la portada.** Con un solo post que la tiene, mostrarla
  dejaría el índice disparejo. Cuando haya varios, vale la pena.
- **Los 14 posts viejos siguen con la card genérica.** No es regresión: es el estado previo.
- **Los links internos del cuerpo del post no preservan el locale.** El artículo linkea a
  `/plan` y a `/books` como Markdown plano, así que en `/es/como-cambiar-...` esos links
  llevan a la versión `en`. Es el comportamiento que ya tenía todo el blog (el cuerpo se
  inyecta con `dangerouslySetInnerHTML`, fuera del `Link` de `next-intl`), no algo que
  introduzca este change. Resolverlo es otro change.
