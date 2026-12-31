# Estado actual

**La foto viva del sistema.** Se reescribe cada corrida; no es inmutable como un
[`audit/`](audit/README.md) ni una serie como [`measure/`](measure/README.md). Es lo
que hay que leer primero para saber **dónde quedó todo** y qué sigue.

**Última actualización:** 2026-12-31 (rediseño)

> **Qué es cada cosa, para no buscar dos veces.** [`README`](README.md) es la puerta ·
> [`POSICIONAMIENTO`](POSICIONAMIENTO.md) es a quién le vende el sitio ·
> [`DECISIONES`](DECISIONES.md) son las preguntas que contesta Matías ·
> [`ANTIPATRONES`](ANTIPATRONES.md) es el estado presente de cada defecto ·
> [`ROADMAP`](ROADMAP.md) es qué sigue · [`audit/`](audit/README.md) son fotos
> fechadas · [`measure/`](measure/README.md) son las series.

> **2026-12-27 — Docta Valley tiene su propio sistema.** Vive en su repo
> (`mativallej/docta-valley`, `docs/seo/`). Cómo se enlazan los tres sitios y qué no se
> hace está en su `docs/seo/RED.md`. Acá cambió: los enlaces a Docta Valley van directo a
> `www`, el grafo usa el `@id` que publica cada organización, y las cifras de la comunidad
> quedan unificadas en +300 personas, 6 eventos y 11 startups, que es lo que dice su sitio.
> Abierta: [`D-13`](DECISIONES.md#d-13).

> **2026-12-31 — Rediseño, medido contra un build local. Falta deploy.** El sitemap da
> **113 URLs**, sin redirecciones; canarios 9/9, 404 4/4, ninguna invariante rota.
> Lighthouse móvil: home 88, post 92, about 93, y 100 en accesibilidad, buenas prácticas
> y SEO en las tres ([`measure/lighthouse.md`](measure/lighthouse.md)). `/projects` y
> `/crafts` ahora son `/products`, y `/open-source` es nueva. Los totales de más abajo
> son los del 2026-12-16.

---

## 1. El sistema, montado

| Pieza | Estado |
|---|---|
| Skills (`mv-seo-audit`, `mv-measure-snapshot`, `mv-seo-fix`) | ✅ clonadas de `tegu-landing` y adaptadas |
| Catálogo de antipatrones | ✅ 28 clases con invariante, comando y guardia |
| Trip-wire `scripts/seo-watch.mjs` | ✅ corre, 9 clases pasaron de `ninguna` a `trip-wire` |
| Exports de GSC archivados | ✅ 6 carpetas, ventana de 12 meses verificada |
| Línea de base | ✅ [`audit/audit-2026-12-14.md`](audit/audit-2026-12-14.md) |
| **Serie histórica** | ⬜ **un solo export.** Hasta el segundo, nada puede decir "mejoró" |
| Vercel Analytics | ⬜ emite, ningún export bajó |
| Lighthouse (laboratorio) | ✅ [`measure/lighthouse.md`](measure/lighthouse.md) · trip-wire `scripts/lighthouse-watch.mjs` |
| Core Web Vitals (campo, CrUX) | ⬜ **no medido** — es lo que Google usa. PSI sin key da 429 |
| GSC por API | ⬜ manual — [`D-01`](DECISIONES.md#d-01) |

## 2. Indexación — ✅ arreglado, falta deploy

> **El 2026-12-16 el sitemap pasó de 25 a 106 URLs** y el duplicado entre idiomas se
> cerró. Verificado contra un build local, trip-wire **sin invariantes rotas**.
> **Sigue `DETECTADO` hasta que producción deje de servir `main`.**

### Lo que ofrece el sitemap ahora

| | Cuántas | Antes |
|---|---|---|
| Rutas estáticas | 9 | 8 |
| Posts | 15 | 15 |
| **Notas** (hub por libro) | **14** | 0 |
| **Conceptos** (los que pasan D-08) | **60** de 166 | 0 |
| **Reflexiones** | **1** | 0 |
| **Case studies** | **3** | 0 — y tenían 172 impresiones |
| Proyectos | 3 | 3 |
| **Total** | **107** | **25** |

Los **106 conceptos** que no pasan el umbral se publican con `noindex, follow`:
**nunca se borran**. `noindex` es reversible y conserva los enlaces internos; un 404
tira la posición y no vuelve.

### El duplicado entre idiomas, cerrado

[`D-03`](DECISIONES.md#d-03): el corte es **por tipo de página, no por idioma**.

- **Blog, reflexiones, notas y conceptos** → una sola canónica, la sin prefijo, para
  los dos locales, y **cero `hreflang`**. Era el mismo texto en español servido en dos
  URLs; Google ya había desindexado 3 y cambiado la canónica a 2.
- **Home, about, projects, press, plan, índices y case studies** → siguen bilingües de
  verdad, con sus 3 alternates.

Verificado: `/es/la-marca-es-producto` canonicaliza a `/la-marca-es-producto` sin
`hreflang`; `/es` conserva sus 3.

### Lo que medía mal y ahora no

| | Antes | Ahora |
|---|---|---|
| `<title>` de concepto | mediana 84, máximo **266** | mediana **56**, máximo **60** |
| Descriptions sobre 155 | 21 | **6** |
| Grupos de `robots.txt` desalineados | 9 | **0** |
| `/products` | **404** con 33 impresiones | **301** a `/projects` |
| Invariantes rotas | 2 | **0** |

Las 6 descriptions y los 10 títulos que siguen largos son **texto escrito por Matías**
—títulos de post y de libro—. Se recortan sólo en la etiqueta `<meta>`; **el texto
visible queda intacto**, y reescribirlos más cortos es decisión suya.

## 3. La página de entidad está vacía

`/about` sirve un placeholder —*"We're working on it"*— y acumula **157 impresiones,
1 clic, posición 10,79**.

> **Corrijo algo que escribí el 2026-12-14.** El audit lo clasificó como un problema de
> título porque midió el largo del `<title>` y **no leyó la página**. El título no es
> el problema: **la página está vacía.** Medir un proxy y deducir la causa es el mismo
> error que [`D1`](ANTIPATRONES.md#d1) describe para los comandos que devuelven vacío.

Es la página que más naturalmente gana el SERP del nombre, y hoy no dice nada.

## 3bis. Cómo te describen los modelos — ✅ arreglado, falta deploy

**El 2026-12-16 los cuatro lugares quedaron alineados** con el posicionamiento que
Matías declaró: **emprendedor, founder de Tegu**, y la identidad larga en
`Person.description`. Verificado contra un build local, en los dos idiomas.

| Dónde | Ahora dice |
|---|---|
| `public/llms.txt:3` | Emprendedor, founder de Tegu |
| `Person.jobTitle` | `Meta.jobTitle` por idioma |
| `Person.description` | la identidad larga, **ahora en el HTML servido** |
| `<title>` | `Matias Vallejos — Emprendedor, founder de Tegu` / `Entrepreneur, founder of Tegu` |

**Sigue `DETECTADO` hasta que producción lo sirva.** Hoy producción sirve `main`.

<details><summary>Cómo estaba antes</summary>

**`public/llms.txt:3` decía "Product Engineer & Co-Founder".** Es el archivo que piden
ChatGPT, Claude y Perplexity antes que nada, y de ahí sale textual la frase con la que
te describen. Matías declaró ese posicionamiento viejo el 2026-12-16: es **builder,
emprendedor, creador y escritor** ([`D-05`](DECISIONES.md#d-05)).

Hoy hay **cuatro lugares con cuatro respuestas**, y el único que está bien es el que
menos pesa para una máquina:

| Dónde | Qué dice | Quién lo lee |
|---|---|---|
| `public/llms.txt:3` | Product Engineer & Co-Founder | **los modelos** |
| `src/lib/schema.ts:27` | Entrepreneur & Founder | Google |
| `app/[locale]/layout.tsx:28` | Entrepreneur & Founder @ Tegu | el SERP |
| El hero | **lo correcto** | la persona que ya llegó |

Ver [`A0bis`](ANTIPATRONES.md#a-llms).

</details>

## 4. Las decisiones — 6 abiertas, 5 cerradas

| | |
|---|---|
| ✅ Cerradas | [`D-03`](DECISIONES.md#d-03) corte por tipo de página · [`D-05`](DECISIONES.md#d-05) **builder, emprendedor, creador, escritor** · [`D-07`](DECISIONES.md#d-07) US es comprador real · [`D-08`](DECISIONES.md#d-08) 80 palabras propias · [`D-12`](DECISIONES.md#d-12) no entran |
| 🔴 **Las que más bloquean ahora** | [`D-10`](DECISIONES.md#d-10) y [`D-11`](DECISIONES.md#d-11) — las comerciales, y **las escribe Matías** |
| ⬜ El resto | D-01, D-02, D-04, D-06, D-09 |

**Lo que bloquea ahora no es técnico: es escritura.** D-10 y D-11 —qué oferta manda y cuánto se cuenta del `0 → 5.020`— necesitan texto de Matías, no código.

## 4bis. `/building-in-public` — nueva, 2026-12-16

> 🔁 **Rehecha el 2026-12-26.** La página es ahora el Wrapped 2026. Lo que sigue describe la
> versión anterior y queda como historial ([`DECISIONES.md`](DECISIONES.md)).

La página de progreso, con su URL propia. **Cierra [`D-11`](DECISIONES.md#d-11) en su
parte estructural**: la prueba, lo rankeable y lo citable por un modelo, en un lugar.

**La regla que la gobierna: todo lo derivable se deriva.** Un tablero que se edita a
mano decae en público, y ésta es la peor página para que pase.

| Bloque | Fuente | ¿Solo? |
|---|---|---|
| Tegu — 168 trabajos, 47 pros, 50 reseñas, último ayer | `api.tegu.ar/public/*` | ✅ |
| Open source — 207 stars, 60 forks, 32 repos | `/api/github-stats` | ✅ |
| Escritura — 16 posts, 16.969 palabras, 14 libros, 166 conceptos | el repo | ✅ |
| Usuarios Tegu, Docta Valley, alcance, Search Console | `src/data/bip.ts` | ✏️ con fecha |

**Cada número manual lleva su `measuredAt` y la página lo muestra.** Pasados 45 días se
marca `desactualizado` — ya se disparó solo con el dato de alcance, que es de mayo.

**La métrica que abre son los trabajos terminados, no los usuarios registrados.** Un
registro no prueba nada y nadie lo verifica desde afuera; 168 trabajos con el último de
ayer salen de un endpoint público. Es el número más chico y el que más vale.

**Y el alcance publica el ratio, no los seguidores** —831 impresiones por seguidor—
porque la métrica de éxito declarada de la marca es *respeto y oportunidades, no
followers*, y lo asimétrico de la cuenta no es su tamaño.

> ✅ **Reconciliado el 2026-12-20:** `tegu.ar/building-in-public` publicaba *"3.000+
> usuarios registrados"* y acá el pitch dice **5.020**. Matías confirmó que **5.020 es
> el correcto**; lo que se corrige es tegu.ar (`teguapp/tegu-landing`), no este sitio.

**2026-12-20 — la página pasa a ser de Matías, no de Tegu.** La primera pantalla es
una card de cuatro tiles iguales (Tegu, Docta Valley, open source, escritura) con un
mini-gráfico cada uno, y entra entera en un teléfono. Todos los números salen de
`src/lib/bip-snapshot.ts`, que alimenta también la imagen para compartir
(`/api/bip-card/<locale>/<story|post>`, PNG 1080×1920 y 1080×1350, regenerada cada 6
h): la imagen no puede publicar otra cifra que la página. Fuera el título grande, la
bajada y la nota de la proyección. El alcance en X sigue fuera: su dato es del
2026-05-13 y está vencido.

**2026-12-20, después — stories en el teléfono, página en desktop, y 3D.** En el
teléfono la página son seis historias que se deslizan, se tocan y avanzan solas
(pausables, y quietas con `prefers-reduced-motion`): la card, un frente por historia y
el cierre con la imagen para compartir. En desktop es el mismo HTML leído como página:
una sección por frente, el texto de un lado y la escena del otro, sin nada que avance
solo. Las escenas son three.js —la curva de Tegu (con un ▶ que la vuelve a dibujar
mientras el número cuenta), un auditorio con una persona por builder de Docta Valley,
un cielo con una estrella por repo y su tamaño según sus stars, un libro que pasa sus
páginas con los títulos reales—. three.js se pide recién cuando hace falta una escena
(un gesto, o una escena que entra en pantalla): cargarlo de entrada llevaba
Lighthouse móvil de 90 a 71 (TBT 164 → 915 ms); diferido mide 91 (TBT 128 ms),
mediana de 5. Sin WebGL o con movimiento reducido queda el gráfico SVG. **Todo el
texto y todos los números siguen en el HTML del servidor:** lo que un buscador o un
modelo lee no depende del 3D.

**Y sin leyendas ni fechas**, a pedido de Matías: ni "cada X = 1 Y", ni "medido el…",
ni "en vivo", ni en la página ni en la imagen. La regla de los 45 días sigue: la fecha
de cada número manual vive en `src/data/bip.ts`, y el que se vence se marca
`desactualizado` — lo único que se muestra.

## 4ter. Lo que se arregló el 2026-12-16 — todo pendiente de deploy

| | Antes | Ahora |
|---|---|---|
| **Errores de tipos** | **12**, escondidos por `ignoreBuildErrors` | **0** |
| URLs en el sitemap | 25 | **106** |
| Grupos de `robots.txt` desalineados | 9 | **0** |
| `<title>` sobre 60 | 10 | **7** — los 7 son títulos de artículos de Matías |
| `description` sobre 155 | 21 | **1** |
| `/products` | **404** con 33 impresiones | **301** a `/projects` |
| `/es` | title y description **en inglés** | en español |
| `llms.txt` | *"Product Engineer"* | *"Emprendedor, founder de Tegu"* |
| `Person.alternateName` | ausente | las dos variantes de D-06 |
| `ProfilePage` | ausente | en la home, **sólo** el locale por defecto |
| `/about` | placeholder *"We're working on it"* | 3.123 caracteres de texto real |
| `<title>` de `/about` | *"About · Matias Vallejos"* | el nombre primero |
| Páginas de proyecto | eyebrow *"Estamos trabajando en esto."* | etiqueta neutra |
| `dateModified` | siempre `datePublished` | sólo si el post declara `updated` |
| Invariantes rotas | 2 | **0** |

### Mobile

Auditado el 2026-12-16 sobre lo que se construyó esta sesión. **Sin `whitespace-nowrap`
sin acotar, sin anchos fijos de tres dígitos, sin grillas que no colapsen, `viewport`
correcto y gutter de 16px en las cuatro páginas tocadas.** Los SVG escalan con
`w-full` y su texto compensa el factor con `useVizScale()`.

Se arregló un desborde real: el tooltip del gráfico tenía `whitespace-nowrap` y un
título largo se salía de pantalla en 360px.

> ⚠️ **Esto es auditoría de código, no de render.** No hay navegador headless en el
> entorno y no se instaló uno. **Nadie miró el sitio a 360px todavía**, y eso no lo
> reemplaza un `grep`.

## 4quater. Rendimiento — medido por primera vez el 2026-12-16

**Antes de esto no había ninguna corrida de Lighthouse en el repo.** Ahora hay una
serie, un script y un audit: [`audit/audit-perf-2026-12-16.md`](audit/audit-perf-2026-12-16.md).

| Página | Perf | A11y | BP | SEO |
|---|---|---|---|---|
| Home | 90 → **90** | 92 → **100** | 100 | 92 → **100** |
| Post | 74 → **92** | 92 → **100** | 100 | 92 → **100** |

**El hallazgo grande es el post, no la home.** Las imágenes del cuerpo de un post
salen de Markdown y no pasaban por `next/image`: **914 KB de imágenes sin optimizar**,
bajándose antes de que pintara el primer párrafo. Un PNG solo pesaba 355 KB. Con el
optimizador y `loading="lazy"`, la página pasó de **1.322 KB a 485 KB** y el LCP de
**8.486 ms a 2.278 ms**. Son 14 de los 15 posts del sitemap.

**La home se queda en 90 y el techo está en ~95.** Está medido, no estimado: el LCP
simulado sólo reacciona al peso del **JavaScript** (~3,6 ms por KB), y la home sirve
299 KB. Sacar framer-motion entero —19 componentes— vale **175 ms y cero puntos**; se
midió con la biblioteca stubbeada antes de tocar nada. El refactor no se hizo por eso.

**Lo que se revirtió:** `content-visibility: auto` en las secciones. No movió el score
y rompía `/#contact` en carga fría por 2.731 px.

> ⚠️ **Esto es laboratorio.** Lo que Google usa para rankear es el campo (CrUX), y
> **sigue sin medir** — [`E1`](ANTIPATRONES.md#e1).

---

## 5. Qué sigue

**Lo mecánico está hecho.** Lo que queda, en orden:

1. **Desplegar la rama.** Es lo único que separa todo esto de estar en producción.
2. ~~`/about` escrita~~ — **hecho**.
3. **Una URL por oferta** ([`D-10`](DECISIONES.md#d-10)) — el pitch existe en la home
   y no se puede linkear desde LinkedIn, que es el canal real.
4. **El `0 → 5.020` como página propia** ([`D-11`](DECISIONES.md#d-11)) — la prueba,
   lo rankeable y lo citable por un modelo, las tres cosas en una página.
5. **Segundo export de Search Console**, en enero. Es el que convierte "esto está
   así" en "esto mejoró".

**3 y 4 los escribe Matías.** Un agente estructura y publica; la voz es suya.

## 6. Cómo se actualiza esto

```bash
node scripts/seo-watch.mjs --append   # el trip-wire, y la fila de la semana
```

Después de cada corrida del audit o de un export nuevo, **se reescribe este archivo**.
Las series no: ésas se appendean y no se editan hacia atrás.
