# Decisiones abiertas — SEO y entidad

Las decisiones que **tiene que tomar Matías**, no un agente. Cada una bloquea al
menos un trabajo del [`ROADMAP.md`](ROADMAP.md).

**Este archivo es append-only.** Una decisión no se borra ni se reescribe: se cierra,
con fecha, con lo que se decidió y con el cambio que la implementó. El historial de
*por qué* algo se decidió así vale tanto como la decisión.

> **La regla que hace existir este archivo.** Cómo se mide algo es dirección, no
> forma. Un agente que elige el umbral está eligiendo hacia dónde va el sitio. Por
> eso las skills **leen** este archivo y nunca inventan un umbral: si acá no está, la
> auditoría clasifica el hallazgo como `sin criterio` y lo sube a esta lista.
>
> Lo mismo con los hechos. Un agente **nunca** escribe en el schema un título, un
> premio, un empleo, un nombre legal ni una cifra que no esté ya en el sitio o acá.
> Inventar una propiedad de `Person` no es un error de SEO: es publicar algo falso
> sobre una persona real con el formato que Google lee como verdad declarada.

---

## Índice

| # | Decisión | Bloquea | Estado |
|---|---|---|---|
| D-01 | ¿Search Console entra por API o el export sigue a mano? | el loop entero | **Abierta** |
| D-02 | ¿La canónica del sitio es `www` o el ápex? | `canonical-host` | **Abierta** |
| D-03 | ¿El español es traducción del inglés, o contenido propio? | `hreflang-o-separacion` | **Abierta — la más cara** |
| D-04 | ¿Qué URL tiene que ganar el SERP de "matias vallejos"? | `serp-del-nombre` | **Abierta** |
| D-05 | ¿El título de la entidad es *Entrepreneur & Founder* o *Product Engineer*? | `person-entity` | **Abierta** |
| D-06 | ¿Qué `alternateName` lleva la `Person`? | `person-entity` | **Abierta — necesita un dato que no está en el repo** |
| D-07 | ¿El inglés apunta a US o es sólo el idioma por defecto? | `ingles-para-us` | **Abierta** |
| D-08 | ¿Se indexan todas las reflexiones o hay umbral? | `umbral-de-indexacion` | **Abierta** |
| D-09 | ¿Qué de AEO se mide, cada cuánto y quién lo llena? | `aeo-panel` | **Abierta** |

---

<a id="d-01"></a>

## D-01 · ¿Search Console entra por API o el export sigue a mano?

**Contexto.** Hoy el dato llega como CSV bajado a mano. El export del 2026-12-14 es
el primero que existe: **no hay serie**, así que ninguna lectura puede decir todavía
*"esto empeoró"*, sólo *"esto está así"*. Un export manual que depende de que alguien
se acuerde produce exactamente eso, con huecos.

**Opciones.**
**(a)** Service account de Google Cloud + Search Console API, leída por un script del
repo. Cuesta ~10 minutos de setup y un JSON fuera del repo.
**(b)** Seguir a mano, mensual, con la skill `mv-measure-snapshot` validando la
ventana.
**(c)** A mano, pero con un recordatorio agendado que falle ruidosamente si el export
más reciente pasa los 35 días.

**Lo que hay que saber para elegir:** (a) es la única que hace el loop autónomo de
verdad; también es la única que mete una credencial en el entorno.

**Quién decide:** Matías. **Forma de la respuesta:** a, b o c.

---

<a id="d-02"></a>

## D-02 · ¿La canónica del sitio es `www` o el ápex?

**Contexto.** Las dos resuelven y Google ve las dos. Medido el 2026-12-14:

| URL | Estado en GSC |
|---|---|
| `https://www.matiasvallejos.com/` | la canónica declarada — 24 clics, 844 impresiones |
| `https://matiasvallejos.com/` | **"Página con redirección"**, y aun así **2 clics y 8 impresiones propias** al 25% de CTR |
| `http://matiasvallejos.com/`, `http://www.matiasvallejos.com/` | "Página con redirección" |

`src/lib/seo.ts:3` fija `SITE_URL` en `https://www.matiasvallejos.com`, así que el
código ya eligió `www`. **La decisión no es técnica, es de marca:** el ápex es más
corto, se dicta mejor en voz alta y es lo que la gente escribe. Cambiarlo ahora cuesta
una migración de canónicas, sitemap y `sameAs`, y es barato **hoy** porque el sitio
tiene 2.305 impresiones; en un año no lo es.

**Esto no se decide solo porque el código ya tenga un valor.** Un default no es una
decisión: es un default.

**Quién decide:** Matías. **Forma de la respuesta:** `www` o ápex.

---

<a id="d-03"></a>

## D-03 · ¿El español es traducción del inglés, o contenido propio?

**La decisión más cara del archivo, y la que más se nota medida.**

**Contexto.** El sitio declara `hreflang` recíproco `en-US` ↔ `es-AR` ↔ `x-default`,
es decir: *"estas dos URLs son la misma página en dos idiomas"*. Los datos dicen que
eso no se sostiene.

| Evidencia | Medido |
|---|---|
| Google eligió **otra canónica** que la declarada en `/es/la-marca-es-producto` y `/es/building-in-public-open-source` | `coverage-duplicate-canonical-2026-12-14` |
| De las 11 URLs rastreadas y no indexadas, **8 son `/es/`** | `coverage-crawled-not-indexed-2026-12-14` |
| `/es` sirve el **title y la description en inglés** — los mismos de `/` | verificado contra producción, 2026-12-14 |
| `/es` rankea **mejor** que `/` para el nombre (2,39 contra 3,67) | `performance-branded-2026-12-14` |

Los posts de `content/blog/` están escritos en español y se sirven en las dos rutas.
Para Google, `/la-marca-es-producto` y `/es/la-marca-es-producto` son **el mismo texto
en español en dos URLs** — eso no es un par de idiomas, es un duplicado con `hreflang`
encima, y Google lo está resolviendo por su cuenta.

**Opciones.**
**(a) Son traducciones.** Entonces hay que traducir de verdad: cada post en dos
idiomas, metadata por idioma, y el `hreflang` pasa a ser cierto.
**(b) Son dos sitios con públicos distintos.** El español es el contenido personal
(reflexiones, notas, lectura) y el inglés es la cara profesional (case studies,
proyectos). Se corta el `hreflang` donde no hay par real y cada URL se canonicaliza a
sí misma.
**(c) El sitio es en español y el inglés es una capa fina** sobre la home, el about y
los case studies. El resto vive sólo en `/es/` y el `x-default` apunta al español.

**Lo que hay que saber:** la opción (a) es trabajo de escritura recurrente y de nadie
más que Matías. La (b) y la (c) son trabajo técnico de una vez. **Ninguna es la
correcta por SEO — dependen de a quién le escribe.**

**Quién decide:** Matías. **Forma de la respuesta:** a, b o c, y para la (b), dónde
cae el corte.

---

<a id="d-04"></a>

## D-04 · ¿Qué URL tiene que ganar el SERP de "matias vallejos"?

**Contexto.** Para la consulta del nombre —22 de los 25 clics del sitio— compiten
**diez URLs propias**:

| URL | Posición media | Clics | Impresiones |
|---|---|---|---|
| `/` | 3,67 | 11 | 218 |
| `/es` | **2,39** ← la mejor | 7 | 135 |
| `/blog` | 8,20 | 3 | 137 |
| `/books` | 9,07 | 1 | 29 |
| `/about` | 12,14 | 0 | 14 |
| …y cinco más | | | |

La posición media del sitio para el nombre es **3,1**: no es el primer resultado.

**Que haya diez no es gratis.** Google cuenta una impresión por consulta a nivel
sitio y una por URL a nivel página: la diferencia entre `Chart.csv` (1.764) y
`Pages.csv` (2.305) son **541 impresiones de páginas propias pisándose**.

**Opciones.** (a) La home, y todo lo demás se desindexa del SERP de marca por
enlazado interno y metadata. (b) `/about`, que es la página que describe a la persona
y es la que Google suele preferir para una entidad. (c) Dejarlo: un *sitelinks* bien
armado con varias URLs propias ocupa más SERP que una sola.

**Lo que hay que saber:** la (c) sólo sirve si el sitio ya es el resultado #1 y las
demás son sus sitelinks. Hoy no lo es.

**Quién decide:** Matías. **Forma de la respuesta:** una URL, o "c".

---

<a id="d-05"></a>

## D-05 · ¿El título de la entidad es *Entrepreneur & Founder* o *Product Engineer*?

**Contexto.** El sitio dice dos cosas distintas sobre la misma persona:

| Dónde | Qué dice |
|---|---|
| `src/lib/schema.ts:30` → `Person.jobTitle` | `"Entrepreneur & Founder"` |
| `app/[locale]/layout.tsx` → `<title>` | `"Matias Vallejos — Entrepreneur & Founder @ Tegu"` |
| El posicionamiento declarado por Matías | *"Product Engineer who bridges code and product"* |

**`jobTitle` es el campo del que Google arma el renglón de abajo del nombre** en un
Knowledge Panel. Dos respuestas distintas no es un matiz de copy: es la entidad
diciendo dos cosas.

**Esto no lo decide un agente.** Es cómo se presenta una persona.

**Quién decide:** Matías. **Forma de la respuesta:** una frase, la que va en
`jobTitle`, y si el `<title>` la repite o dice otra cosa a propósito.

---

<a id="d-06"></a>

## D-06 · ¿Qué `alternateName` lleva la `Person`?

**Contexto.** `alternateName` es como Google aprende que dos cadenas nombran a la
misma entidad. Hoy el schema no declara ninguno (`src/lib/schema.ts:26-50`), y los
datos muestran que hacen falta:

| Consulta | Impresiones | Posición | Clics |
|---|---|---|---|
| `matias vallejos` | 360 | 3,1 | 22 |
| `matias vallejo` *(sin la s)* | **70** | 7,31 | 2 |
| `vallegos` | 1 | 1 | 0 |

Hay además **18 consultas de otros Vallejos** —`tomas`, `oscar`, `alma`, `cristian`,
`rodrigo`…— con 30 impresiones y cero clics: el apellido atrae gente que busca a otra
persona, y eso **no se arregla**, se acota siendo inequívoco sobre cuál Vallejos es
este.

**Lo que falta y no está en el repo:** si el nombre lleva tilde en la forma que Matías
usa, y si el segundo nombre va. El prompt del agente menciona *"Matías Vallejos"* y
*"Matias Abelardo Vallejos"*, pero **un agente no escribe el nombre legal de una
persona en un dato estructurado sobre la base de un prompt.** Hace falta que Matías lo
confirme.

**Quién decide:** Matías. **Forma de la respuesta:** la lista exacta de cadenas que
van en `alternateName`.

---

<a id="d-07"></a>

## D-07 · ¿El inglés apunta a US o es sólo el idioma por defecto?

**Contexto.** Medido sobre 12 meses:

| País | Clics | Impresiones | Posición | CTR |
|---|---|---|---|---|
| Argentina | 44 | 708 | 4,98 | 6,21% |
| **Estados Unidos** | **0** | **360** | 8,11 | **0%** |
| Chile | 3 | 146 | 5,55 | 2,05% |

**US es el segundo país por impresiones y el primero por clics que no pasan.** 360
impresiones, ninguna convertida. Las consultas en inglés que las traen son de
`/case-study/ai-expense-tracker` —*"ai powered expense"* en posición 24, *"connect ai
to expense tracker"* en 22— es decir: **US no está buscando a Matías, está buscando
una herramienta** y encuentra un case study en página 3.

**Opciones.** (a) El inglés es para US y hay que trabajarlo: hoy la única superficie
que llega es un case study, y llega mal. (b) El inglés existe para que el sitio se
lea desde afuera, y US no es un objetivo: entonces esas 360 impresiones no son una
pérdida y no hay nada que arreglar. (c) El objetivo en inglés es **el nombre**, no el
tema: que un recruiter que busca "Matias Vallejos" encuentre la cara profesional.

**Lo que hay que saber:** esto cambia qué se escribe, no cómo. Es una decisión de a
quién le habla el sitio.

**Quién decide:** Matías. **Forma de la respuesta:** a, b o c.

---

<a id="d-08"></a>

## D-08 · ¿Se indexan todas las reflexiones o hay umbral?

**Contexto.** `/reflexiones` está en producción y **no está en el sitemap**
(`app/sitemap.ts` no la incluye). Tampoco `/notes`, ni `/notes/<slug>`, ni
`/notes/<slug>/<concepto>`, ni los `case-study/`.

Antes de agregarlas hay que contestar si **todas** entran al índice. El principio que
rige acá —*tener URL no es estar indexado*— dice que una página entra al índice si
contesta algo que ninguna otra página del sitio contesta. Una reflexión de tres
líneas y una nota atómica que repite el libro del que salió pueden no hacerlo.

**Y el corolario:** `noindex` antes que borrar. `noindex` es reversible y conserva los
enlaces internos; un 404 tira la posición y no vuelve.

**Opciones.** (a) Todas, sin umbral: son textos personales, el volumen es chico y el
costo de una página fina es bajo. (b) Umbral por largo. (c) Umbral por tipo: las
reflexiones sí, los conceptos de las notas no —viven como ancla dentro de la nota—.

**Quién decide:** Matías. **Forma de la respuesta:** a, b (con el número) o c.

---

<a id="d-09"></a>

## D-09 · ¿Qué de AEO se mide, cada cuánto y quién lo llena?

**Contexto.** `public/robots.txt` ya deja entrar explícitamente a `GPTBot`,
`OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `anthropic-ai`, `PerplexityBot` y
`Google-Extended`. La decisión de **dejarlos entrar** ya está tomada y está en el
código. Lo que no existe es la medición de si **citan**.

**Lo que se puede medir gratis:** las AI features de Google salen del informe
generativo de Search Console; Bing Webmaster Tools cubre su parte. **ChatGPT y
Perplexity no tienen API gratis**: se miden preguntándoles a mano, con un panel fijo
de prompts, y transcribiendo la respuesta.

**Eso significa que el AEO es manual por construcción.** No hay script que lo llene, y
una tabla de AEO que se llena sola es una tabla inventada.

**Opciones.** (a) Panel manual mensual, ~20 prompts. (b) Sólo lo que sale de GSC, y el
resto se declara "no medido". (c) Nada por ahora.

**Quién decide:** Matías. **Forma de la respuesta:** a, b o c; si es (a), cada cuánto.
