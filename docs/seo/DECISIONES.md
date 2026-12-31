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
| D-01 | ¿Search Console entra por API o el export sigue a mano? | el loop entero | **Cerrada 2026-12-16 (Matías)** — API, service account |
| D-02 | ¿La canónica del sitio es `www` o el ápex? | `canonical-host` | **Cerrada 2026-12-16 (Matías)** — queda `www` |
| D-03 | ¿El español es traducción del inglés, o contenido propio? | `hreflang-o-separacion` | **Cerrada 2026-12-16 (Matías)** — corte por tipo de página |
| D-04 | ¿Qué URL tiene que ganar el SERP de "matias vallejos"? | `serp-del-nombre` | **Cerrada 2026-12-16 (Matías)** — la home |
| D-05 | ¿El título de la entidad es *Entrepreneur & Founder* o *Product Engineer*? | `person-entity` | **Decidida 2026-12-16 (Matías)** — ninguno de los dos |
| D-06 | ¿Qué `alternateName` lleva la `Person`? | `person-entity` | **Cerrada 2026-12-16 (Matías)** — dos variantes |
| D-07 | ¿El inglés apunta a US o es sólo el idioma por defecto? | `ingles-para-us` | **Cerrada 2026-12-16 (Matías)** — sí, US es comprador real |
| D-08 | ¿Se indexan todas las reflexiones o hay umbral? | `umbral-de-indexacion` | **Cerrada 2026-12-16 (Matías)** — 80 palabras propias |
| D-09 | ¿Qué de AEO se mide, cada cuánto y quién lo llena? | `aeo-panel` | **Abierta** |
| D-10 | ¿Cuál de las tres ofertas manda en la home? | `url-por-oferta` | **Abierta** |
| D-11 | ¿El `0 → 5.020` se cuenta entero, con el cómo? | `pagina-de-prueba` | **Abierta** |
| D-12 | ¿Las empresas tradicionales entran a este sitio? | `cuarto-comprador` | **Cerrada 2026-12-16 (Matías)** — no entran |
| D-13 | ¿`tegu.ar` y `doctavalley.com.ar` siguen en el `sameAs` de la `Person`? | `person-entity` | **Abierta** |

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

### ✅ Decidido — 2026-12-16 (Matías)

**Opción (b): el corte es por tipo de página, no por idioma.**

| | Qué hace |
|---|---|
| **Bilingüe de verdad** — home, about, projects, press, plan, los índices, los case studies | Par `en-US` ↔ `es-AR` ↔ `x-default`, con el chrome y el copy traducidos |
| **Un solo idioma** — blog, reflexiones, notas, conceptos | **Una sola canónica, la sin prefijo, para los dos locales. Cero `hreflang`** |

**La canónica es la sin prefijo y no la `/es/` a propósito:** es la que tiene las
impresiones y el historial —28 contra 1 en `/la-marca-es-producto`— y es la que Google
ya venía eligiendo por su cuenta cuando reportó las dos como duplicadas.
Canonicalizar al revés tiraba eso.

**Implementado el 2026-12-16** en `src/lib/seo.ts` (`buildAlternates(..., { singleLanguage })`)
y `app/sitemap.ts`. Verificado contra un build local: `/es/la-marca-es-producto`
canonicaliza a `/la-marca-es-producto` y no emite `hreflang`; `/es` sigue con sus 3
alternates. **Sigue `DETECTADO` hasta que producción lo sirva.**

### 🔸 Lo que la acotó antes de cerrarse

El cierre de [`D-07`](#d-07) **saca la opción (c) de la mesa**: el inglés no puede ser
una capa fina si US es comprador. Quedan (a) y (b).

Y aparece un dato nuevo que empuja a la (b): las reflexiones, las notas y la lectura
son contenido personal en español que **ningún founder de US va a leer**, mientras que
las ofertas y el caso de Tegu sí tienen que estar en los dos. **El corte natural no es
por idioma: es por tipo de página.**

Eso es una hipótesis, no una decisión. **Sigue siendo de Matías.**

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

### ✅ Decidido — 2026-12-16 (Matías)

> **"Mi posicionamiento es como builder, como emprendedor, creador y escritor."**

**Ninguna de las dos opciones de esta decisión era la correcta.** La pregunta estaba
mal planteada: asumía que había que elegir entre `Entrepreneur & Founder` y
`Product Engineer`, y **las dos son posicionamiento viejo**.

**El hero ya lo dice bien** y es la fuente de verdad:

> *"Soy alguien que escribe, construye y aporta valor a la gente."*
> *"Soy alguien que aprende a aprender, que escribe para entenderse y que construye
> desde la confianza, no desde el miedo… Una identidad que no depende de un club, de
> una empresa ni de un aplauso."*

**Lo que queda por definir es sólo la forma**, no la dirección: `jobTitle` es **un
string**, y "builder, emprendedor, creador y escritor" son cuatro. Matías elige la
redacción; las cuatro palabras ya están decididas y **no se negocian**.

### ✅ La forma, cerrada — 2026-12-16 (Matías)

> **Tagline:** *"Founder @ Tegu — de 0 a 5.020 usuarios, bootstrap, desde Córdoba ·
> Emprendedor"* · *"Founder @ Tegu — 0 to 5,020 users, bootstrapped, from Córdoba ·
> Entrepreneur"*
>
> **`jobTitle`:** *"Emprendedor. Founder de Tegu y co-founder de Docta Valley"*

La decisión de arriba cerró la **dirección** y dejó la **forma** abierta. Esta es la
forma, y suma Docta Valley, que no estaba en ningún campo de la entidad.

**El reparto, que es el punto fino:** **Founder en Tegu, co-founder en Docta Valley.**
Son dos relaciones distintas y el sitio las decía mezcladas — `llms.txt` abría con
"founder de Tegu" y seguía con "Co-founder of Tegu", y `author-bio` decía
"Co-fundé Docta Valley" al lado de "Founder de Tegu". Ahora cada empresa lleva la suya
en los nueve lugares donde vive el posicionamiento: `Meta.jobTitle`, `Meta.title`,
`Meta.ogAlt`, `Meta.description`, `Hero.tagline`, `About.foundations`, `WhatIDo`,
`author-bio`, `llms.txt`, el `README`, el `manifest` y la `description` de `/about`.

**Lo que queda anotado y no cierra un agente:**

1. **El `<title>` lleva las dos empresas, no el tagline entero.** El tagline mide 104
   caracteres en inglés y 106 en español; el `<title>` corta a los 60. Lleva
   `Matias Vallejos — Founder de Tegu, co-founder Docta Valley`, 58 — las dos
   relaciones, sin los números. Meter el tagline completo ahí lo cortaría justo en el
   dato que lo hace valer.
2. ~~**El 5.020 del tagline está pendiente de reconciliar.**~~ **Cerrado el
   2026-12-20:** `tegu.ar/building-in-public` publicaba "3.000+ usuarios registrados"
   y acá el pitch dice 5.020. Matías: *"El 5.020 es el correcto, cambiá el 3.000+"*. El
   número de este sitio queda; el que se corrige es el de tegu.ar.
3. **El `· Entrepreneur` del tagline en español** quedó tal cual lo escribió Matías en
   el documento de marca, pero el resto del sitio usa "Emprendedor"; acá se tradujo
   para no mezclar idiomas en la misma línea.

### Dónde sigue viviendo el posicionamiento viejo

Cuatro lugares, cuatro respuestas distintas, y **la peor es la que más pesa**:

| Archivo | Qué dice | Quién lo lee |
|---|---|---|
| **`public/llms.txt:3`** | **"Product Engineer & Co-Founder"** | **ChatGPT, Claude, Perplexity.** Es el primer archivo que piden |
| `src/lib/schema.ts:27` | `jobTitle: "Entrepreneur & Founder"` | Google, para el panel |
| `app/[locale]/layout.tsx:28` | `"Matias Vallejos — Entrepreneur & Founder @ Tegu"` | El SERP |
| El hero | lo correcto | La persona que ya llegó |

**`llms.txt` es el más caro de los cuatro y el más fácil de olvidar.** Es el único que
ningún informe de Search Console va a reportar nunca, y es literalmente de dónde sale
la frase cuando un modelo lo describe.

⚠️ **`llms.txt:3` también dice "240+ tech-builder community"** y el sitio dice **300+**.
Mismo archivo, dos datos viejos.

### El resto de la evidencia

Hay además una versión escrita como posicionamiento formal en el material de marca:

> **"Builder-founder argentino que shipea antes de teorizar."**

El mismo documento declara **lo que NO es**: coach motivacional, thought leader
genérico de AI, influencer de productividad, *"expert in everything"*.

**Eso coincide con lo decidido** —builder y emprendedor están los dos— y agrega el
límite: el `jobTitle` no puede ser nada de esa lista de "lo que NO soy".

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

### ✅ Decidido — 2026-12-16 (Matías)

**Opción (a): US es comprador real.** El comprador declarado es *"founder LatAm o USA
early stage, founders seed+"*. **El inglés no es decorativo y el español tampoco es
la versión principal: los dos idiomas tienen comprador.**

**Consecuencias, y la segunda contradice lo que el sitio hace hoy:**

1. Las 360 impresiones de US **sí** son una pérdida, y las consultas que las traen
   —expense tracker, posición 20 a 50— son del tema equivocado.
2. **El `x-default` apunta hoy al inglés** y eso ahora es una decisión deliberada, no
   un default heredado. Queda bien como está.
3. Esto **no** cierra D-03: que los dos idiomas tengan comprador no dice si el mismo
   texto va en los dos. Ver abajo.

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

### 🔸 Medido — 2026-12-16

Matías: *"las notas son muy importantes, los blogs también"*. Antes de decidir, los
números, porque **cambian cuál de las tres opciones es razonable**:

| Tipo | Cuántos | Mediana de palabras | Bajo 150 palabras | En el sitemap |
|---|---|---|---|---|
| Posts | 15 | **982** | **0 de 15** | ✅ los 15 |
| Notas (hub por libro) | 14 | 98 | 14 de 14 | ❌ |
| **Conceptos** | **166** | **79** | **120 de 166** | ❌ |
| Reflexiones | 1 | 1.046 | 0 de 1 | ❌ |

```bash
find content/concepts -name '*.md' | wc -l    # → 166
ls content/blog/*.md | wc -l                   # → 15
```

**Los tres grupos son casos distintos y mezclarlos es el error:**

**1. Los posts ya están resueltos.** Mediana de 982 palabras, ninguno fino. Están los
15 en el sitemap y 12 tienen impresiones. Su único problema es el lado `/es/`, que es
[`D-03`](#d-03), no éste.

**2. Las 14 notas son hubs y los hubs se juzgan por sus enlaces, no por su texto.**
98 palabras es poco para un artículo y normal para un índice. Son 14, cada una sobre
un libro distinto, y son el nivel que le da estructura a los 166 conceptos. **No hay
argumento para dejarlas afuera.**

**3. Los 166 conceptos son la decisión de verdad.** Meterlos todos **multiplica el
sitio por ocho** —de 25 URLs a más de 200— de una sola vez, y:

- **120 de 166 tienen menos de 150 palabras.** El más corto tiene **3**.
- Los más cortos son **sólo la cita de un libro ajeno, sin comentario propio**. Eso es
  fino, es duplicado —la cita existe en otro lado— y es texto de un tercero.
- Los que **sí** traen análisis propio son otra cosa y valen: el de *Escaping the
  Build Trap* sobre betting tiene ~250 palabras de lectura suya, y eso no está en
  ninguna otra parte de internet.

**El corte natural no es el largo total: es si hay algo propio además de la cita.**
Un concepto con comentario aporta lo que ninguna otra página aporta; uno que es sólo
la cita, no. Es medible —palabras fuera del `>` del blockquote— **y el número lo pone
Matías**, no el test.

> ⚠️ **Y hay un problema aparte que hay que arreglar igual, entren o no al índice.**
> El `<title>` de un concepto es **la cita entera**: mediana de **84 caracteres**,
> **106 de 166 pasan los 60**, el peor tiene **266**. El slug más largo tiene **245
> caracteres**. Un título de 266 caracteres se corta y Google elige él qué mostrar.
> Esto es [`B3`](ANTIPATRONES.md#b3) a escala y **no depende de esta decisión.**

**Y lo primero de todo, que no es una decisión:** `/notes` y `/reading` devuelven
**404 en producción**. La rama no está desplegada. **Hoy no hay una sola nota
indexada, ni puede haberla.**

### ✅ Decidido — 2026-12-16 (Matías)

**Un concepto entra al índice con 80 palabras propias o más** — texto fuera de la
cita. **60 de los 166 pasan; los otros 106 se publican con `noindex`, no se borran.**

**Las 14 notas entran todas**, y también la reflexión y los 3 case studies.

El umbral no es un número mágico: es donde el corte deja adentro los libros que
posicionan y afuera los que son biblioteca personal.

| Libro | Pasan |
|---|---|
| `from-zero-to-one` | 8 de 8 |
| `escaping-the-build-trap` | 13 de 16 |
| `lean-startup` | 11 de 12 |
| `despertando-al-gigante` | **0 de 38** |
| `como-ganar-amigos` | 6 de 41 |

**Implementado el 2026-12-16** en `src/lib/notes.ts`
(`CONCEPT_INDEX_MIN_OWN_WORDS = 80`), leído por el sitemap y por el `robots` de la
página de concepto. El sitemap pasó de **25 a 106 URLs**.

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

---

> **Las tres que siguen nacen de las respuestas de Matías del 2026-12-16**, cuando el
> objetivo del sitio pasó de ser uno —ganar el SERP del nombre— a tres: vender
> advisory, alimentar a Tegu y sostener la entidad. El análisis de demanda que las
> fundamenta está en [`POSICIONAMIENTO.md`](POSICIONAMIENTO.md).

<a id="d-10"></a>

## D-10 · ¿Cuál de las tres ofertas manda en la home?

**Contexto.** Hay tres: advisory de **growth**, advisory de **producto / marca /
autoridad**, y **Tegu** —el sitio es también su funnel—. Hoy la home tiene **una sola
línea de oferta**, en inglés, y es sólo de growth:

> *"I took Tegu from 0 to 5,020 users. No growth team, no funding, from Córdoba. What
> are you working on?"*

**El pitch es bueno** —trae el número y nombra la restricción, que es lo que lo hace
creíble—. El problema es otro: **no tiene URL propia.** No se puede linkear desde
LinkedIn ni X —que es el canal real—, no puede rankear, no la puede citar un modelo y
no se puede medir en Search Console.

**Una URL por oferta es trabajo mecánico y no necesita esta decisión.** Lo que sí la
necesita es **qué dice la home**, que es una sola y no puede liderar con tres cosas.

**Opciones.** (a) Growth manda y las otras dos son secundarias — es la que ya tiene
prueba numérica. (b) Manda el rol compuesto —*"te ayudo a llevar un producto de 0 a
sus primeros miles de usuarios"*— y growth, producto y marca son tres caras de eso.
(c) La home no vende: presenta a la persona, y las ofertas viven en sus URLs.

**Lo que hay que saber:** la (c) es la más honesta con el objetivo de entidad y la que
menos convierte. La (a) es la que más convierte y la que más te encasilla.

**Quién decide:** Matías. **Forma de la respuesta:** a, b o c.

<a id="d-11"></a>

## D-11 · ¿El `0 → 5.020` se cuenta entero, con el cómo?

**Contexto.** La línea de tiempo de la home ya publica los hitos —`0 → 100 → 600 →
843 → 2.110 → 3.000 → 5.020`— y **es el mejor activo del sitio**: es la prueba de la
oferta, es el contenido que puede rankear y es lo que un modelo puede citar. **Las
tres cosas, la misma página.**

Hoy está enterrada en el scroll de la home, sin URL propia.

Y la demanda está medida: la primera página de *"cómo conseguir los primeros usuarios
de un marketplace"* son blogs de agencia y páginas de herramientas no-code, **ninguno
con un caso real atrás**. Tu post `/quien-me-manda-a-hacer-un-marketplace` ya aparece
en página 1 de `"de 0 a 5000 usuarios" marketplace`.

**La pregunta no es si conviene. Es cuánto contás.**

**Opciones.** (a) El caso entero con el método: qué se hizo en cada salto, qué falló,
qué números se miraron. Es lo que lo vuelve imbatible y **es lo que regala el
playbook**. (b) El relato sin el método: los hitos y las lecciones, sin el cómo
operativo — se guarda para el advisory pago. (c) Sólo los hitos, como está.

**Lo que hay que saber, y es contraintuitivo:** regalar el método suele vender **más**
advisory, no menos — el que puede ejecutarlo solo no te iba a contratar igual, y el
que no, ahora sabe exactamente por qué te necesita. **Pero es tu material y es tu
llamada.**

**Esto además choca con un límite del sistema:** un agente **no escribe este
contenido**. Es tu voz y tu experiencia. Lo máximo que puede hacer es estructurarlo
una vez que vos lo escribas.

**Quién decide:** Matías. **Forma de la respuesta:** a, b o c.

<a id="d-12"></a>

## D-12 · ¿Las empresas tradicionales entran a este sitio?

**La que más define, y la que más incómoda es.**

**Contexto.** Los compradores declarados son cuatro, y el cuarto no se parece a los
otros tres:

| | Idioma | Qué busca | Qué lo convence |
|---|---|---|---|
| Founder early stage LatAm | español | los primeros usuarios | que lo hayas hecho sin plata |
| Founder early stage USA | inglés | lo mismo | lo mismo |
| Founder seed+ | español | métricas, retención, liquidez | que hables de números |
| **Empresa tradicional** | **español** | **"quiero digitalizarme"** | **que seas confiable, no rápido** |

**Los tres primeros son el mismo relato en dos idiomas. El cuarto es otro negocio** —
otra consulta, otra prueba, otro precio, y una señal de marca que compite con la de
founder. Una empresa tradicional de Córdoba y un founder de San Francisco no comparten
nada, y una home que le habla a los dos no convierte a ninguno.

**Opciones.** (a) No entran: el sitio es para founders, y las empresas tradicionales
se atienden por referido sin superficie propia. (b) Entran con su propia URL y su
propio caso, y la home no las nombra. (c) Entran y son el negocio principal — entonces
el posicionamiento cambia entero y "emprendedor destacado" pasa a ser el medio, no el
fin.

**Lo que hay que saber:** la (c) es probablemente la más rentable a corto plazo en
Córdoba y la que más te aleja del posicionamiento que decís querer. **Es una decisión
de negocio, no de SEO**, y por eso está acá y no la toma nadie más.

**Quién decide:** Matías. **Forma de la respuesta:** a, b o c.

### ✅ Decidido — 2026-12-16 (Matías)

**Opción (a): no entran.** El sitio es para founders. Las empresas tradicionales se
atienden por referido, sin superficie propia acá.

**Consecuencia directa:** el posicionamiento no se abre para acomodarlas. La audiencia
del sitio es la que ya declara el material de marca —founders técnicos, autodidactas,
builders de Argentina y LATAM— más los founders de US que cerró
[`D-07`](#d-07).

### 🔸 Evidencia nueva — 2026-12-16

Dos datos empujan a **(a)** o **(b)**, y ninguno la cierra:

1. **La audiencia declarada en el material de marca de Matías no incluye empresas
   tradicionales.** Dice: founders técnicos, autodidactas, quien recién empieza en IT,
   builders argentinos y LATAM.
2. **Ese negocio ya tiene su propio vehículo**, con marca y dominio propios, separado
   de la marca personal. No necesita esta casa.

**Sigue abierta** porque lo que ese material declara y lo que Matías contestó el
2026-12-16 no coinciden, y **esa contradicción la resuelve él.**

---

## Cierres del 2026-12-16

Las cuatro las contestó Matías el mismo día. Quedan acá juntas porque se
implementaron juntas, en `753f75f` y `ea75f9c`.

<a id="d-01-cierre"></a>

### ✅ D-01 — Search Console entra por API

**Opción (a): service account de Google Cloud, de sólo lectura.**

**Lo que desbloquea:** el loop deja de depender de que alguien se acuerde de bajar
el CSV. Hasta hoy hay **un solo export**, y por eso ninguna lectura puede decir
*"esto mejoró"* — sólo *"esto está así"*.

**Lo que falta y es de Matías**, porque toca su cuenta de Google y no la puede crear
un agente:

1. Google Cloud Console → proyecto nuevo → habilitar **Google Search Console API**.
2. IAM → Service Accounts → crear una → Keys → JSON → bajarlo a
   `~/.secrets/gsc-sa.json`, **fuera del repo** (`.gitignore` ya lo cubre).
3. Search Console → la propiedad → Configuración → Usuarios y permisos → agregar el
   email de la service account con permiso **Restringido**, que alcanza para leer.

Con eso hecho, el script que la consume se escribe en una corrida.

<a id="d-02-cierre"></a>

### ✅ D-02 — queda `www`

Era lo que `src/lib/seo.ts:3` ya tenía y lo que Google indexó. **Un default no es una
decisión hasta que alguien la toma**, y ahora está tomada: no se migra.

Las tres variantes —`http://`, `http://www` y el ápex— siguen redirigiendo, que es lo
correcto. Lo único pendiente de esa familia es la cadena de dos saltos desde
`http://` + ápex ([`C4`](ANTIPATRONES.md#c4)), que se arregla en el host.

<a id="d-04-cierre"></a>

### ✅ D-04 — la home gana el SERP del nombre

Es la que más clics trae: **11 de los 22**. Lleva el `ProfilePage` con `mainEntity`
apuntando a la `Person`, que es la señal de la que sale un Knowledge Panel.

**Sólo el locale por defecto.** Si `/es` también lo emitiera, dos URLs reclamarían ser
la página de la persona — justo la canibalización que esta decisión viene a cerrar.

<a id="d-06-cierre"></a>

### ✅ D-06 — dos variantes del nombre

```
alternateName: ["Matías Vallejos", "Matias Vallejo"]
```

La forma con tilde, y la que pierde la `s` final. La segunda no es teórica: junta
**70 impresiones propias en posición 7,31**, cuatro posiciones peor que la canónica.

**Van sólo las dos que Matías confirmó.** El nombre completo quedó afuera porque no lo
usa en público, y un `alternateName` inventado es una afirmación falsa sobre una
persona real en el formato que Google lee como verdad declarada.

---

## Cierres del 2026-12-20

<a id="tegu-5020-cierre"></a>

### ✅ Usuarios de Tegu: 5.020

Matías: *"El 5.020 es el correcto, cambiá el 3.000+"*. Cierra el punto 2 de D-05.
Este sitio no cambia; `tegu.ar` sí: el respaldo de `platform_metrics` en
`teguapp/tegu-landing` pasa de "3.000+" a "5.020" (rama
`claude/usuarios-registrados-5020`). Si la fila de Supabase también dice "3.000+",
hay que cambiarla ahí.

<a id="wrapped-2026-cierre"></a>

### ✅ Los datos del Wrapped 2026 son públicos

Matías: *"Los datos de [Wrapped] son todos públicos, son todos publicados."* La fuente
es su artifact *Wrapped 2026* (claude.ai/artifact/5DHTXWofrHKcbEoQtyxU9C). Desde hoy
estas cifras cuentan como "ya en el sitio o en este archivo" y un agente puede usarlas,
**con la fecha del Wrapped**: son de 2026 y no se actualizan solas.

| Tema | Lo que publica el Wrapped |
|---|---|
| Lanzamiento de Tegu | 2 de marzo de 2026 · **108** usuarios el día 1 · **397** a los diez días · **843** al cerrar marzo · sin publicidad paga |
| Usuarios de Tegu | **5.020** registrados · *"unos US$6.500 en total y sin inversión externa"* |
| Tegu en diciembre | **900+** pedidos publicados · **245** profesionales · **2** ciudades · en Córdoba, plomería es más de la mitad |
| Giros | cuatro: el Uber de los plomeros → paseadores de perros → todo por WhatsApp → suscripción mensual → hoy, el perfil del trabajador como producto |
| Prensa | tele, radio y diarios, ninguna nota paga: Canal 10, Cadena 3, Perfil, El Canciller, Radio Continental, iProUP |
| X | **+1M** visualizaciones hablando de marketplaces · **227K** en un solo post (sus 16 años en el fútbol) |
| GitHub | **207** estrellas |
| Docta Valley | **300+** · Builder House en Buenos Aires en agosto |
| Escritura | **16** artículos · **16.969** palabras · Reflexiones abierto en diciembre |
| Mantra 2027 | *"Construyo desde la confianza, no desde el miedo."* |

**Lo que no cierra:** el *"unos US$6.500 en total"* no dice si es facturado o
invertido, y `tegu.ar` publica `facturado_total` **$400.000** (pesos). Se cita con la
frase del Wrapped o no se usa. Lo que tiene fuente viva (stars de GitHub, artículos y
palabras, trabajos de Tegu) sigue saliendo de su fuente, no de esta tabla.

<a id="x-2026-12-20"></a>

### ✅ X: 4.630 seguidores y 3,2 M de impresiones en un año

Matías, el 2026-12-20: *"en Twitter llegué a 4.630 seguidores"*, *"más de 3.5 millones
de visualizaciones en total"*, *"principalmente me he movido por Twitter"*. El mismo día
mandó la captura de **X Account Analytics con la ventana de 1 año** (*"Las métricas 1Y
solo en X"*):

| Métrica (1 año) | Valor |
|---|---|
| Impresiones | **3,2 M** |
| Engagements | 56,3 K · tasa 1,7 % |
| Visitas al perfil | 17,7 K |
| Likes · guardados | 23,8 K · 10,3 K |
| Respuestas · reposts · compartidos | 1,5 K · 1,4 K · 1,5 K |
| Seguidores | 4,6 K (820 verificados) |

En `/building-in-public` va el número medido: **3,2 M de impresiones en un año**. El
"más de 3,5 M en total" es de toda la cuenta y no tiene captura, así que no se publica.
Los seguidores van como los dijo él (4.630; la captura redondea a 4,6 K). Todo en
`bip.reach` con fecha 2026-12-20, y la primera pantalla pasa a seis tiles: los cuatro
de antes más impresiones y seguidores en X. El récord de un solo post (374.829) ya
estaba publicado en `/mi-guia-para-hacer-crecer-un-marketplace-sin-inversion-externa`.

### ✅ La curva de Tegu es de usuarios, no de trabajos

Matías, el 2026-12-20: *"La proyección debe ser en usuarios no en jobs"* y *"170 jobs y
esas cosas quitalas"*. En `/building-in-public` la curva de Tegu (tile, historia 3D e
imagen para compartir) y su proyección pasan a usuarios registrados. Salen los
renglones de trabajos, profesionales y pedidos. La curva se arma solo con hitos ya
publicados: 843 al cerrar marzo, 2.110 al cerrar abril, 3.293 en agosto y el 5.020 de
hoy (`bip.teguUsersMilestones`). Los meses del medio se interpolan para dar forma a la
curva y no se publican como cifras.

**Lo que no entra todavía:** Instagram (*"en Instagram subí 300 seguidores"*: no dice
si son 300 nuevos o 300 en total) y TikTok (dijo que tiene cuenta, sin número).

### ✅ `/building-in-public` es el Wrapped 2026

Matías, el 2026-12-26: *"son lo mismo, literalmente lo mismo. Lo viejo lo tenés que
borrar"* y *"Wrapped, cámbialo a Building in Public Page"*. La página vieja se borra, con
el generador de su imagen (`/api/bip-card`) y el código que solo usaba ella, y en su URL
queda el Wrapped, que conserva el botón de compartir con imagen. `/wrapped-2026`, donde salió ese mismo día, va con 301.

Está escrito en español, así que lleva una sola canónica, la sin prefijo, y entra al
sitemap (D-03). Las cifras son las del Wrapped, que ya eran públicas, y quedan fechadas
en 2026: no se actualizan solas. `tegu.ar/building-in-public` es otra página y no cambia.

### ✅ Los proyectos viven en `/products`

Matías, el 2026-12-30: *"cambia crafts, por products"*. `/crafts` (que existió un día) y
`/projects` van con 301 directo a `/products`, con las fichas de cada proyecto y sin
cadena. El sitemap, las canónicas, las migas y los `@id` de cada producto siguen a la URL
nueva. `/products` ya tenía 33 impresiones en posición 5,94 cuando devolvía 404
(`ANTIPATRONES.md` C10): vuelve a ser una página.

El mismo día: *"Agrega una page nueva open-source, que tenga los projects opensource que hay en
products"*. `/open-source` es URL nueva, está en el sitemap y no redirige a nadie: los tres repos
de `/products` nunca tuvieron página propia. Entra sólo lo que tiene licencia.

---

<a id="d-13"></a>

## D-13 · ¿`tegu.ar` y `doctavalley.com.ar` siguen en el `sameAs` de la `Person`?

**Contexto.** `sameAs` significa *"esta URL es la misma persona"*. X, LinkedIn, GitHub e
Instagram lo son. `tegu.ar` y `doctavalley.com.ar` son **organizaciones**: la relación
correcta es `worksFor`, `affiliation` y `founder`, y desde el 2026-12-27 las tres están
declaradas con el `@id` que publica cada sitio.

**Recomendación:** sacarlas del `sameAs`. No se pierde ningún enlace visible, y se deja de
decir que Matías y Tegu son la misma entidad.

**Quién decide:** Matías. **Forma de la respuesta:** sacarlas o dejarlas.
