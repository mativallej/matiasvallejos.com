# Antipatrones de SEO y entidad — catálogo

Las **decisiones abiertas** viven en [`DECISIONES.md`](DECISIONES.md) y las cierra un
humano. Los **audits** son fotos fechadas e inmutables en [`audit/`](audit/README.md).
Esto es la tercera cosa: **el catálogo de las formas en que esto se rompe**, con su
invariante, cómo se detecta, si el sitio lo tiene hoy, y qué guardia lo ataja.

No es una lista de tareas. Es lo que hay que saber antes de mirar.

> **Por qué existe.** Un catálogo cortado por *fuente* —GSC, producción, el repo—
> tiene un punto ciego: ninguna fuente contesta *"¿lo que servimos está bien
> formado?"*. El caso que lo prueba acá: `/es` sirve el `<title>` y la `description`
> **en inglés**, y es la URL que mejor rankea para el nombre (posición 2,39). Ningún
> informe de Search Console lo iba a decir — GSC reporta la posición, no el idioma de
> la metadata. Lo encontró un `curl`.

## Cómo se lee

Cada antipatrón trae cuatro cosas. La cuarta es la que importa.

| Campo | Qué es |
|---|---|
| **Invariante** | La afirmación verificable que se rompe. Si no se puede escribir así, no es un antipatrón: es una opinión |
| **Estado** | `DETECTADO` · `LIMPIO` (medido y está bien) · `NO MEDIDO` — nunca vacío |
| **Detección** | El comando que lo reproduce. Un hallazgo que nadie puede re-correr es una opinión |
| **Guardia** | `test` (atrapa antes del merge) · `trip-wire` (`scripts/seo-watch.mjs`, atrapa en la corrida semanal) · **`ninguna`** |

**`ninguna` es el estado interesante.** Un defecto grave con guardia escrita es menos
urgente que uno leve que puede volver mañana sin que nadie se entere. Todo lo que está
en `ninguna` es trabajo pendiente, y la meta es que la columna se vacíe.

Severidades, las mismas del audit: **S0** credibilidad y entidad (publicar más
empeora) · **S1** oportunidad medible perdida · **S2** higiene barata y cierta ·
**S3** techo.

**Todo lo medido acá es del 2026-12-14**, contra `https://www.matiasvallejos.com` en
vivo —que sirve `main`— y contra los exports de
`docs/analytics/data/gsc/*-2026-12-14/`.

---

<a id="c12"></a>

## C12 · Un slug largo no rompe su página: rompe el build entero

**Invariante:** ningún segmento de URL pasa los **120 caracteres**.

**Cómo se manifiesta.** El título de un concepto *es* la cita que guarda, y una cita
puede tener 240 caracteres. El slug sale del título, Vercel escribe **un archivo por
ruta prerenderizada** y le pega sufijos —`.prerender-fallback.html`, 24 caracteres—,
y el filesystem corta en **255 bytes por nombre de archivo**. 240 + 24 = 264.

No falla esa página: falla `vercel build`, y con él **el deploy completo**. Las otras
105 URLs tampoco salen. Por eso esta clase es S0 y no S2 aunque el arreglo sea un
`slice`: el radio de daño no es la página mal nombrada, es todo lo demás.

**Estado: `ARREGLADO` 2026-12-17.** El build del merge de `main` murió con:

```
ENAMETOOLONG: name too long, open '/vercel/output/functions/en/notes/
como-ganar-amigos-e-influir-en-las-personas/la-diferencia-entre-la-apreciacion-y-
adulacion-es-sencilla-...-universalmente-condenada.prerender-fallback.html'
```

```bash
find content -name '*.md' -exec basename {} \; | awk '{print length($0), $0}' | sort -rn | head -3
# Antes → 245, 244, 221 caracteres
# Después → 122, 122, 122   (119 de slug + ".md")
```

**El arreglo:** `scripts/sync-notes.mjs` recorta el slug del concepto en el último
guión que entra en 120. El título **no** se toca: sigue entero en el `<h1>`, en la
`description` y en el índice del libro. El techo real es 231 (255 − 24); 120 deja
margen para un sufijo nuevo y para una URL que se pueda leer.

> **De paso apareció otra cosa.** Dos extractos del vault eran la misma cita —uno con
> punto final y otro sin—, así que slugificaban igual y **uno pisaba al otro en
> silencio** desde siempre. Ahora el duplicado se saltea y se avisa, en vez de
> publicarse como una segunda URL con el mismo texto.

**Guardia: `trip-wire`** — `scripts/seo-watch.mjs`, la única invariante que se mide
sobre el repo y no contra la red: cuando esta se rompe no hay deploy, así que no hay
nada en producción que medir.

---

<a id="b7"></a>

## B7 · Un número real existe pero la máquina lee el placeholder

**Invariante:** el número que está en el HTML servido es el número real, no la
constante que se usa mientras resuelve un fetch del cliente.

**Cómo se manifiesta.** Un componente arranca con una constante hardcodeada y pide el
dato de verdad en un `useEffect`. En un navegador se corrige al hidratar y nadie lo
nota. **Google y un modelo de lenguaje no esperan a la hidratación**, así que la única
versión que leen es la constante — y las constantes envejecen.

**Estado: `DETECTADO` · S1.** `src/components/dashboard.tsx` (`MakeItCard`) arranca con
`FALLBACK_GITHUB_STATS` y recién después pide `/api/github-stats`. Medido el
2026-12-16, el HTML servido de la home decía:

| | Servido | Real |
|---|---|---|
| stars | 195 | **207** |
| forks | 55 | **60** |
| **repos** | **18** | **32** |
| followers | 148 | **167** |

```bash
curl -s https://www.matiasvallejos.com/ \
  | perl -0777 -pe 's{<script\b[^>]*>.*?</script>}{ }gs; s{<[^>]*>}{ }g' \
  | grep -oE '[0-9]+ Stars'
# → 195 Stars        (el real es 207)
```

**Es exactamente la regla de la casa rota al revés:** *números reales o nada*. No hay
un número inventado — hay uno real que no llega.

> ✅ **Mitigado el 2026-12-16:** las constantes se actualizaron a los valores reales.
> **El arreglo de fondo sigue pendiente** y es resolver el dato en el server y pasarlo
> como prop inicial, que es lo que hace `/building-in-public`. No se hizo en la misma
> corrida porque toca `hero.tsx`, que estaba en edición.

**Guardia: `ninguna`.** La atajable es un `test` que compare la constante contra la
API. Mientras no exista, esto vuelve a envejecer solo.

---

<a id="b6"></a>

## B6 · El posicionamiento vive detrás de un toggle y no llega al HTML servido

**Invariante:** lo que define la entidad está en el HTML que se sirve, sin que haya que
interactuar con la página.

**Cómo se manifiesta.** Un texto se pone detrás de un *"ver la versión larga"*. El
componente lo monta recién al clic, así que no está en el HTML inicial: viaja sólo
dentro del payload RSC.

**Estado: `DETECTADO` · S1.** El posicionamiento declarado por Matías —*"Soy alguien
que aprende a aprender…"*— es `Hero.identityLong`, y está detrás del toggle.

```bash
curl -s https://www.matiasvallejos.com/es \
  | perl -0777 -pe 's{<script\b[^>]*>.*?</script>}{ }gs' | grep -c "aprende a aprender"
# → 0     fuera de los <script>
curl -s https://www.matiasvallejos.com/es | grep -c "aprende a aprender"
# → 1     sólo dentro del payload RSC
```

**Por qué importa, y son dos cosas distintas:** Google puede renderizar JS pero
pondera menos el contenido que exige una interacción; **un modelo de lenguaje que
busca la página no ejecuta JS y directamente no lo ve.**

> ✅ **Mitigado el 2026-12-16, pendiente de deploy.** El mismo texto ahora va en
> `Person.description` del JSON-LD, que **sí** está en el HTML servido. El toggle
> visual queda como está —es una decisión de diseño, no un defecto—; lo que se
> arregló es que el dato exista para una máquina sin depender del clic.

**Guardia: `trip-wire`** — pendiente. El chequeo es que `Person.description` no esté
vacío en el HTML servido.

---

<a id="a-llms"></a>

## A0bis · `llms.txt` sirve un posicionamiento viejo

**Invariante:** `public/llms.txt` dice lo mismo sobre la persona que el hero, el
`<title>` y el `jobTitle`.

**Cómo se manifiesta.** `llms.txt` se escribe una vez, cuando se arma el sitio, y
después nadie lo vuelve a mirar: **ningún informe de Search Console lo reporta**, no
tiene impresiones propias y no sale en ningún crawl de SEO clásico. Mientras tanto es
**el primer archivo que piden ChatGPT, Claude y Perplexity**, y de ahí sacan la frase
con la que describen a la persona.

**Estado: `DETECTADO` · S0.** `public/llms.txt:3` dice **"Product Engineer &
Co-Founder"**, que Matías declaró posicionamiento viejo el 2026-12-16
([`D-05`](DECISIONES.md#d-05)). La misma línea declara **"240+ tech-builder
community"** contra los **300+** que publica el sitio.

```bash
head -3 public/llms.txt
# → > Product Engineer & Co-Founder. Builds lean digital products...
grep -c "jobTitle" src/lib/schema.ts   # control positivo: → 1
```

**Es S0 porque la consecuencia es verificable y ya pasó**: una búsqueda del nombre
devuelve, en la descripción generada, *"Matias Vallejos is a Product Engineer and
Co-Founder at Tegu"* — la frase sale textual de ese archivo.

> ✅ **Arreglado el 2026-12-16, pendiente de deploy.** `llms.txt:3` ahora abre con
> *"Emprendedor, founder de Tegu"*, y el `300+` quedó alineado con el sitio.

**Guardia: `ninguna`.** Sigue sin test. El que corresponde es barato: que la primera
línea de `llms.txt` contenga el `jobTitle` de `Meta`. **Tres archivos, un solo hecho**,
y hoy sólo lo mantiene alineado que alguien se acuerde.

---

<a id="a0"></a>

## A0 · La página de entidad sirve un placeholder

**Invariante:** la página que describe a la persona tiene contenido.

**Estado: `DETECTADO` · S1.** `/about` sirve *"We're working on it. The full About page
is coming soon"* (`messages/en.json`, `messages/es.json`) y acumula **157 impresiones,
1 clic, 0,64% de CTR, posición 10,79**.

```bash
curl -s https://www.matiasvallejos.com/about \
  | perl -0777 -pe 's{<script\b[^>]*>.*?</script>}{ }gs; s{<[^>]*>}{ }g; s{\s+}{ }g' \
  | grep -o "working on it"
# → working on it
```

> ⚠️ **El audit del 2026-12-14 clasificó esto como un problema de título** (`B5`),
> porque midió el largo del `<title>` y **no leyó la página**. Medir un proxy y deducir
> la causa es el mismo error que [`D1`](#d1) describe. El título es un síntoma; la
> página vacía es la causa.

> ✅ **Cerrado el 2026-12-16, pendiente de deploy.** Matías reescribió `/about`:
> `AboutIntro`, `WhatIDo` y `AboutTimeline`, **3.123 caracteres de texto visible**
> contra el placeholder anterior. Medido contra un build local.

**Guardia: `ninguna`.** Un `test` que prohíba publicar una ruta del sitemap cuyo cuerpo
tenga menos de N palabras la atajaría, y **el umbral es de Matías**, no del test.

---

# A · Entidad y datos estructurados

Este bloque es el que sostiene el objetivo #1 —ganar el SERP del nombre— y es el único
donde un defecto **publica algo falso sobre una persona real**.

<a id="a1"></a>

## A1 · La `Person` no declara `alternateName`

**Invariante:** toda variante del nombre con impresiones medibles en Search Console
aparece en `Person.alternateName`.

**Cómo se manifiesta.** El schema declara un solo `name` y Google no tiene cómo
aprender que otra cadena nombra a la misma entidad. La variante rankea peor que la
forma canónica y el sitio no sabe por qué.

**Estado: `DETECTADO` · S1.** `src/lib/schema.ts:26-50` emite `name: "Matias
Vallejos"` y ningún `alternateName`. Medido sobre 12 meses:

| Consulta | Impresiones | Posición | Clics |
|---|---|---|---|
| `matias vallejos` | 360 | 3,1 | 22 |
| `matias vallejo` | **70** | 7,31 | 2 |

**Setenta impresiones a cuatro posiciones de distancia** de la forma canónica, por una
`s`.

```bash
curl -s https://www.matiasvallejos.com/ \
  | grep -o '"@type":"Person"[^}]*' | head -c 400
# → ...“name":"Matias Vallejos","url":...   ← sin alternateName
```

> ✅ **Cerrado el 2026-12-16, pendiente de deploy.** `src/lib/schema.ts` declara
> `alternateName: ["Matías Vallejos", "Matias Vallejo"]`, las dos que Matías confirmó
> en [`D-06`](DECISIONES.md#d-06-cierre). Verificado contra un build local.

**Guardia: `trip-wire`** — `seo-watch.mjs` reporta si `alternateName` está ausente;
**no puede validar cuáles son los correctos**, y esa parte seguirá dependiendo de que
lo diga Matías. Qué cadenas
van —con tilde, con segundo nombre— es un dato sobre una persona real que **un agente
no inventa**: lo confirma Matías.

<a id="a2"></a>

## A2 · La home no declara `ProfilePage` ni `mainEntity`

**Invariante:** la URL que representa a la persona declara `ProfilePage` con
`mainEntity` apuntando al `@id` de la `Person`.

**Cómo se manifiesta.** El grafo tiene una `Person` suelta entre otros nodos. Google
la lee como *"esta página menciona a alguien"* y no como *"esta página **es** la
página de esta persona"*, que es la señal de la que sale un Knowledge Panel.

**Estado: `DETECTADO` · S1.** Medido sobre `/` el 2026-12-14: los `@type` servidos son
`Person`, `Organization` (×8), `WebSite`, `ItemList`, `NewsArticle` (×7), `ListItem`
(×7), `Place`, `Country`. **Cero `ProfilePage`, cero `mainEntity`.**
`src/lib/schema.ts:70-76` arma `rootGraph()` con tres nodos y ninguno los relaciona así.

```bash
curl -s https://www.matiasvallejos.com/ | grep -c 'ProfilePage'
# → 0
```

> ✅ **Cerrado el 2026-12-16, pendiente de deploy.** La home emite `ProfilePage` con
> `mainEntity` → `Person`, y **sólo el locale por defecto**: dos URLs reclamando ser
> la página de la persona es la canibalización que [`D-04`](DECISIONES.md#d-04-cierre)
> viene a cerrar. Verificado: `/` lo trae, `/es` y `/about` no.

**Guardia: `trip-wire`** — `scripts/seo-watch.mjs`, verificado el 2026-12-16.

<a id="a3"></a>

## A3 · `jobTitle` y `<title>` dicen cosas distintas de la misma persona

**Invariante:** `Person.jobTitle`, el `<title>` de la home y el posicionamiento
declarado describen el mismo rol.

**Estado: `DETECTADO` · S0.** `src/lib/schema.ts:30` dice `"Entrepreneur & Founder"`;
el `<title>` dice lo mismo; el posicionamiento declarado por Matías es *"Product
Engineer who bridges code and product"*. **`jobTitle` es el renglón que Google
muestra debajo del nombre en un panel**: dos respuestas no es matiz de copy, es la
entidad diciendo dos cosas.

> ✅ **Cerrado el 2026-12-16, pendiente de deploy.** Matías cerró
> [`D-05`](DECISIONES.md#d-05) y los cuatro lugares dicen lo mismo. Verificado contra
> un build local: `jobTitle` y `<title>` dan los dos *"Entrepreneur, founder of Tegu"*.

**Guardia: `ninguna`.** Era, y sigue siendo, **cómo se presenta una persona**: si la
frase cambia, la cambia Matías, no un agente.

<a id="a4"></a>

## A4 · Cero rich results registrados

**Invariante:** si el sitio emite datos estructurados válidos sobre superficies que
Google premia, el informe de apariencia en búsqueda tiene al menos una fila.

**Estado: `DETECTADO` · S2.** `docs/analytics/data/gsc/performance-2026-12-14/Search
appearance.csv` tiene **sólo el encabezado**: ninguna aparición enriquecida en 12
meses, con `BlogPosting`, `BreadcrumbList`, `ItemList` y `NewsArticle` servidos en
producción.

```bash
cat docs/analytics/data/gsc/performance-2026-12-14/"Search appearance.csv"
# Search Appearance,Clicks,Impressions,CTR,Position
# (nada más)
```

⚠️ **Un CSV vacío no prueba que el markup esté mal.** Google no premia a todos los
tipos con una apariencia propia, y un sitio de bajo volumen puede no acumular ninguna.
Es una **señal para investigar**, no un veredicto — y se verifica con la Rich Results
Test de Google antes de tocar nada. Ver [`D1`](#d1).

**Guardia: `ninguna`.**

<a id="a5"></a>

## A5 · `dateModified` es siempre igual a `datePublished`

**Invariante:** `dateModified` refleja la última edición real del archivo.

**Estado: `DETECTADO` · S3.** `src/lib/schema.ts:95-96` emite
`dateModified: post.date` — el mismo valor que `datePublished`, siempre. Un post
editado en diciembre sigue declarando que no se toca desde que salió.

El dato real existe y es gratis: el `mtime` del archivo, o la fecha del último commit
que lo tocó. **No se inventa una fecha**: si no se puede derivar, se omite el campo.

**Guardia: `ninguna`.**

---

# B · Metadata

<a id="b1"></a>

## B1 · `/es` sirve el `<title>` y la `description` en inglés

**Invariante:** cada URL sirve su metadata en el idioma que declara su `<html lang>`.

**Cómo se manifiesta.** `generateMetadata` de la ruta devuelve sólo `alternates`, sin
`title` ni `description`, así que Next hereda los estáticos del layout — que están en
inglés porque el layout es el del idioma por defecto.

> ✅ **Arreglado el 2026-12-16, pendiente de deploy.** `app/[locale]/layout.tsx` pasó
> de `export const metadata` estático a `generateMetadata({ params })`, que lee el
> namespace `Meta` de `messages/<locale>.json`. Verificado contra un build local: `/`
> sirve *"Matias Vallejos — Entrepreneur, founder of Tegu"* y `/es` sirve
> *"Matias Vallejos — Emprendedor, founder de Tegu"*, con su `description` y su
> `og:locale` propios. **Sigue `DETECTADO` hasta que producción lo sirva.**

**Estado: `DETECTADO` · S0.** `app/[locale]/page.tsx:34-41` devuelve únicamente
`alternates: buildAlternates("/", locale)`. Resultado en producción:

```bash
curl -s https://www.matiasvallejos.com/es | grep -o '<title>[^<]*'
# → <title>Matias Vallejos — Entrepreneur &amp; Founder @ Tegu
curl -s https://www.matiasvallejos.com/es | grep -o '<html lang="[^"]*'
# → <html lang="es-AR"
```

**Es S0 y no S2 porque es la mejor página del sitio.** `/es` rankea en **2,39** para
`matias vallejos` —mejor que la home, que está en 3,67— con 135 impresiones y 7 clics.
La URL que más cerca está de ganar el SERP del nombre le muestra a un lector
hispanohablante un título en inglés.

> **Reapareció en `/reflexiones/<slug>`, medido el 2026-12-27.** `/es` ya está limpia en
> producción, pero las seis reflexiones declaraban `title` y no `description`, así que
> servían la bio en inglés de la home, repetida seis veces. Ahora usan su primer párrafo,
> textual. Pendiente de deploy.

**Guardia: `trip-wire`** desde el 2026-12-27: `seo-watch.mjs` falla si dos URLs comparten
`description`.

<a id="b2"></a>

## B2 · `description` por encima del corte

**Invariante:** toda `description` entra en ~155 caracteres.

**Estado: `DETECTADO` · S2.** **18 de las 25 URLs del sitemap.** La peor,
`/hable-con-los-dos-lados`, tiene **311** — el doble del corte, así que Google muestra
la mitad y elige él qué mostrar.

```bash
curl -s https://www.matiasvallejos.com/sitemap.xml | grep -o '<loc>[^<]*' | cut -c6- \
  | while read -r u; do
      d=$(curl -s "$u" | perl -0777 -ne 'print $1 if m{<meta name="description" content="(.*?)"/>}s')
      [ ${#d} -gt 155 ] && printf '%s\t%s\n' "${#d}" "$u"
    done | sort -rn
# → 18 filas, de 311 a 161
```

**Guardia: `trip-wire`** — `scripts/seo-watch.mjs`, verificado el 2026-12-14. Falta además el `test`, que es más barato
todavía: las descripciones salen de `content/blog/*.md` y de `messages/*.json`, los dos
legibles sin servir la página — un test las ataja **antes** del merge, el trip-wire
recién después del deploy.

<a id="b3"></a>

## B3 · `<title>` por encima del corte

**Invariante:** todo `<title>` entra en ~60 caracteres **incluido el sufijo de marca**.

**Estado: `DETECTADO` · S2.** 4 de 25, todas de blog, entre 62 y 72 caracteres. El
sufijo `" · Matias Vallejos"` son 19 caracteres fijos (`app/[locale]/layout.tsx`
`template`), así que **un título de más de 41 caracteres se corta**.

| URL | Largo |
|---|---|
| `/el-problema-no-era-conectar` | 72 |
| `/como-cambiar-de-carrera-cuando-sentis-que-ya-es-tarde` | 71 |
| `/no-le-pidas-respuestas-a-la-ai` | 66 |
| `/building-in-public-open-source` | 62 |

**Guardia: `trip-wire`** — `scripts/seo-watch.mjs`, verificado el 2026-12-14.

<a id="b4"></a>

## B4 · El mismo `<title>` en `/x` y en `/es/x`

**Invariante:** dos URLs indexables no comparten `<title>`.

**Estado: `DETECTADO` · S1.** `/blog` y `/es/blog` sirven los dos `"Blog · Matias
Vallejos"`; `/la-marca-es-producto` y `/es/la-marca-es-producto` sirven los dos `"La
marca es producto · Matias Vallejos"`.

**Esto no es independiente de B1 ni de D-03:** el `<title>` se repite porque el
contenido se repite. **Google ya lo resolvió por su cuenta** y eligió otra canónica
que la declarada en `/es/la-marca-es-producto` y `/es/building-in-public-open-source`
(`coverage-duplicate-canonical-2026-12-14`).

**Guardia: `trip-wire`** — `seo-watch.mjs` detecta el título repetido; **no puede
decidir el fix**. **Bloqueado por [`D-03`](DECISIONES.md#d-03)** — mientras no
se decida si el español es traducción o contenido propio, no hay fix correcto.

<a id="b5"></a>

## B5 · El `<title>` de `/about` no nombra a la persona primero

**Invariante:** la página que describe a la entidad lleva el nombre al principio del
`<title>`.

**Estado: `DETECTADO` · S1.** `/about` sirve `"About · Matias Vallejos"`: 23
caracteres, el nombre al final. Medido: **157 impresiones, 1 clic, 0,64% de CTR,
posición 10,79.** Rankea y falla en el clic — es el caso de libro de "arreglá el
título", no "escribí más contenido".

> ✅ **Cerrado el 2026-12-16, pendiente de deploy.** El `<title>` pasa a
> *"Matias Vallejos — quién soy y cómo trabajo"*, con `absolute` para saltear el
> template del layout, que si no dejaba el nombre dos veces.
>
> ⚠️ **No es el mismo que el de la home a propósito.** [`D-04`](DECISIONES.md#d-04-cierre)
> decidió que la home gana el SERP del nombre; dos títulos idénticos las pondrían a
> competir entre ellas, que es justo lo que esa decisión viene a cerrar.

**Guardia: `trip-wire`** — `seo-watch.mjs` mide el largo y los repetidos, no si el
nombre va primero. Eso sigue sin guardia.

---

# C · Superficies e indexación

<a id="c1"></a>

## C1 · El sitemap no ofrece las URLs `/es` como `<loc>` propio

**Invariante:** toda URL que se quiere indexada aparece como `<loc>` del sitemap.

**Cómo se manifiesta.** `app/sitemap.ts` emite la URL inglesa como `<loc>` y mete la
española sólo dentro de `alternates.languages`. `hreflang` **declara una relación**
entre URLs; no las ofrece para rastreo.

**Estado: `DETECTADO` · S1.** 25 `<loc>`, **cero bajo `/es`**. Y del otro lado:

```bash
cut -d, -f1 docs/analytics/data/gsc/coverage-crawled-not-indexed-2026-12-14/Table.csv \
  | grep -c '/es/'
# → 8   de 11 URLs rastreadas y no indexadas
```

**Ocho de las once URLs que Google rastreó y decidió no indexar son `/es/`.** No es
prueba de causalidad —Google no indexa por muchos motivos— pero es la hipótesis más
barata de testear y la única que el sitemap puede arreglar solo.

**Guardia: `ninguna`.**

<a id="c2"></a>

## C2 · Rutas publicadas que el sitemap no ofrece

**Invariante:** toda ruta que devuelve 200 y no es `noindex` está en el sitemap, o
está en `noindex` a propósito.

**Estado: `DETECTADO` · S1.** `app/sitemap.ts` arma 8 rutas estáticas + los posts +
los proyectos. Quedan afuera, sirviendo 200:

| Ruta | Evidencia |
|---|---|
| `/reflexiones` y `/reflexiones/<slug>` | 200 en producción, `<title>` propio |
| `/notes`, `/notes/<slug>`, `/notes/<slug>/<concepto>` | en `STATIC_ROUTES` está `/notes`, **no las hojas** |
| `/case-study/tegu`, `/case-study/docta-valley`, `/case-study/ai-expense-tracker` | **128 impresiones** sólo la de AI expense tracker |
| `/products` | 33 impresiones, posición 5,94 |

```bash
curl -s https://www.matiasvallejos.com/sitemap.xml | grep -c 'reflexiones'
# → 0
curl -s -o /dev/null -w '%{http_code}\n' https://www.matiasvallejos.com/reflexiones
# → 200
```

**Guardia: `ninguna`.** **Bloqueado parcialmente por [`D-08`](DECISIONES.md#d-08)** —
las hojas de `/notes` entran o no según el umbral, que todavía no está decidido. Los
`case-study/` no dependen de ninguna decisión: entran.

<a id="c3"></a>

## C3 · El sitemap ofrece una URL que está por empezar a redirigir

**Invariante:** ninguna URL del sitemap devuelve 3xx.

**Estado: `DETECTADO` · S2, con fecha de vencimiento.** `/books` está en el sitemap y
hoy devuelve **200** —producción sirve `main`—. La rama de rediseño ya tiene el 301 a
`/reading` (`next.config.mjs` `redirects()`), así que **el día que esa rama se
despliegue, el sitemap va a estar ofreciendo un redirect** salvo que
`app/sitemap.ts` cambie en el mismo deploy.

El 301 está bien puesto: `/books` tiene **100 impresiones y 2 clics** en 12 meses y
sale del sitemap viejo y de enlaces externos. **Borrarla sin 301 habría tirado eso.**

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://www.matiasvallejos.com/books
# → 200  (hoy)
grep -A2 'async redirects' next.config.mjs
```

**Guardia: `trip-wire`** — `scripts/seo-watch.mjs` barre el sitemap entero y falla si
una `<loc>` devuelve 3xx. Verificado el 2026-12-14: hoy da 0.

<a id="c4"></a>

## C4 · Cadena de dos redirecciones desde `http://` + ápex

**Invariante:** cualquier variante de host o esquema llega a la canónica en **un**
salto.

**Estado: `DETECTADO` · S3.**

```bash
curl -s -o /dev/null -w '%{num_redirects} saltos -> %{url_effective}\n' -L http://matiasvallejos.com/
# → 2 saltos -> https://www.matiasvallejos.com/
```

`http://ápex` → `https://ápex` → `https://www`. Las otras tres variantes llegan en uno.
Las tres aparecen en `coverage-page-with-redirect-2026-12-14` — **eso es normal y
esperable**, no un defecto: Google reporta que la URL redirige, que es lo que tiene
que hacer. El defecto es sólo el salto de más.

**Guardia: `ninguna`.** Se arregla en el DNS/host, no en el repo — y
[`D-02`](DECISIONES.md#d-02) puede invertir hacia dónde apunta todo.

<a id="c5"></a>

## C5 · Grupos de `robots.txt` desalineados

**Invariante:** todo grupo nombrado repite cada `Disallow` del grupo `*`.

**Cómo se manifiesta.** Un robot que encuentra su propio nombre en `robots.txt`
**ignora el grupo `*` por completo**. Un grupo nombrado que sólo dice `Allow: /` le
está dando permiso sobre todo lo que `*` tenía prohibido — un permiso que nadie
otorgó.

**Estado: `DETECTADO` · S3.** `public/robots.txt` tiene `Disallow: /api/` en `*` y
**nueve grupos nombrados** —`GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`,
`anthropic-ai`, `PerplexityBot`, `Google-Extended`, `Applebot-Extended`, `Bingbot`—
con `Allow: /` y ningún `Disallow`.

```bash
curl -s https://www.matiasvallejos.com/robots.txt | grep -c 'Disallow'
# → 1    sobre 10 grupos
```

Hoy el daño es chico —`/api/github-stats` es público y barato— pero la clase es la
misma el día que haya un endpoint que no conviene rastrear.

**Guardia: `trip-wire`** — `scripts/seo-watch.mjs`, verificado el 2026-12-14. **Se dispara hoy**, que es lo correcto.

<a id="c6"></a>

## C6 · Recursos no-HTML en el pipeline de indexación

**Invariante:** Google no gasta rastreo en archivos que no son páginas.

**Estado: `DETECTADO` · S3.** Entre las 11 URLs rastreadas y no indexadas hay
`/audio/la-reputacion-no-se-guarda-en-ningun-lado.m4a` y `/manifest.webmanifest`.
Ninguno de los dos puede indexarse nunca: están ahí porque algo los enlaza.

**Guardia: `ninguna`.**

<a id="c7"></a>

## C7 · Video servido fuera de una página de video

**Invariante:** todo `<video>` que Google encuentre o está en una página cuyo
contenido principal es ese video, o no se ofrece para indexación de video.

**Estado: `DETECTADO` · S3.** `images/projects/ai-expense-tracker/demo.mp4` aparece en
**6 URLs** —la home, `/es`, `/projects`, y las tres de `ai-expense-tracker`— y las 6
están reportadas como *"El video no está en una página de reproducción"*
(`video-not-on-watch-page-2026-12-14`).

**No es un defecto del sitio: es un demo embebido haciendo de demo.** Se cierra
declarando que no se busca indexación de video, no "arreglándolo". Queda en el
catálogo para que el próximo que vea el informe no lo trate como un bug.

**Guardia: `ninguna`.**

<a id="c8"></a>

## C8 · Canario de 404

**Invariante:** una URL inexistente devuelve **404**, no 200 con un cuerpo de "no
encontrado". Canonical y `noindex` son sugerencias; el código de estado no.

**Estado: `LIMPIO`.** Medido el 2026-12-14 sobre cuatro prefijos:

```bash
for p in /no-existe-fake-12345 /es/no-existe-fake-12345 \
         /notes/no-existe-fake-12345 /projects/no-existe-fake-12345; do
  curl -s -o /dev/null -w "$p %{http_code}\n" "https://www.matiasvallejos.com$p"
done
# → 404 en los cuatro
```

**Guardia: `trip-wire`** — `scripts/seo-watch.mjs`, verificado el 2026-12-14.

<a id="c9"></a>

## C9 · Un solo `<h1>` por página

**Invariante:** cada página sirve exactamente un `<h1>`.

**Estado: `LIMPIO`.** Las 25 URLs del sitemap, una cada una, medido el 2026-12-14.

**Guardia: `trip-wire`** — `scripts/seo-watch.mjs`, verificado el 2026-12-14.

<a id="c10"></a>

## C10 · Una URL que rankeaba se borró sin 301

**Invariante:** ninguna URL con impresiones medidas devuelve 404. Se redirige o se
sigue sirviendo; **no se borra.**

**Cómo se manifiesta.** Una sección se renombra —`/products` pasa a `/projects`— y la
ruta vieja desaparece con el deploy. Los enlaces externos y el índice de Google siguen
apuntando a la que ya no está.

**Estado: `DETECTADO` · S1.** `/products` y `/es/products` devuelven **404** en
producción, y `/products` acumula **33 impresiones en posición 5,94** en los últimos
12 meses. Es de las mejores posiciones medias de todo el sitio y **va a un 404**.

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://www.matiasvallejos.com/products
# → 404
grep -i 'products' docs/analytics/data/gsc/performance-2026-12-14/Pages.csv
# → https://www.matiasvallejos.com/products,0,33,0%,5.94
grep -A5 'async redirects' next.config.mjs
# → sólo /books y /es/books. Nada para /products
```

**`/writing` sí está bien resuelto** —308 a `/blog`, un salto— y es el precedente a
copiar junto con `/books` → `/reading`. El defecto no es que el sitio renombre
secciones: es que lo hizo tres veces y en una se olvidó del 301.

> ⚠️ **Un 404 no se recupera republicando la URL.** `noindex` es reversible y conserva
> los enlaces internos; un 404 tira la posición y **no vuelve** cuando republicás.
> Por eso esta clase es S1 y no S2 aunque el arreglo sean dos líneas.

**Guardia: `trip-wire`** — pendiente. El chequeo es barato y no existe todavía:
cruzar las URLs con impresiones de `Pages.csv` contra sus códigos de estado en
producción. Toda URL con impresiones que no devuelva 200 o 301 es una fila del
reporte.

<a id="c11"></a>

## C11 · El `hreflang` salía de dos lugares que decían cosas distintas

**Invariante:** el `hreflang` de una URL se declara **en un solo lugar**. Google lee
el header `Link` y el `<link>` del HTML como la misma declaración; si los dos existen
y no coinciden, no hay forma de saber a cuál le va a creer.

**Estado: `ARREGLADO` 2026-12-16 · falta deploy.**

Había dos emisores y ninguno sabía del otro:

| Emisor | Qué declaraba |
|---|---|
| `buildAlternates` → `<link>` en el HTML | `hrefLang="en-US"` / `"es-AR"` / `x-default`, **con el corte por tipo de página de [`D-03`](DECISIONES.md#d-03)** |
| `createMiddleware(routing)` → header `Link` | `hreflang="en"` / `"es"` / `x-default`, **en toda ruta que matchea el matcher** |

Dos problemas, y el segundo es el grave:

1. **Códigos distintos para el mismo par:** `en` contra `en-US`, `es` contra `es-AR`.
2. **El header deshacía D-03.** La decisión sacó el `hreflang` del HTML en blog,
   reflexiones, notas y conceptos —es el mismo texto en español servido en dos URLs,
   y Google ya había desindexado 3 y cambiado la canónica a 2—. El header lo seguía
   declarando igual. La decisión quedaba **aplicada a medias y sin que se notara**:
   el HTML se veía correcto.

```bash
# Antes — el HTML no trae hreflang y el header sí, sobre la misma URL
curl -s -o /dev/null -D - https://www.matiasvallejos.com/la-marca-es-producto | grep -i '^link:'
# → link: <...>; rel="alternate"; hreflang="en", <...>; rel="alternate"; hreflang="es", ...
curl -s https://www.matiasvallejos.com/la-marca-es-producto | grep -ioE '<link rel="alternate"[^>]*>'
# → (vacío)
```

**El arreglo:** `alternateLinks: false` en `defineRouting()` (`src/i18n/routing.ts`).
El `hreflang` sale ahora sólo de `buildAlternates`, que es el único de los dos que
conoce el corte por tipo de página.

**Por qué no se vio antes.** El audit del 2026-12-14 midió **el HTML servido** y nada
más. Un emisor que vive en un header HTTP es invisible para cualquier barrido que
mire el cuerpo de la respuesta — la misma familia de error que
[`D1`](#d1): el comando devolvía lo correcto sobre la mitad equivocada del problema.

**Guardia: `ninguna`.** `seo-watch.mjs` cuenta `hreflang` en el `<head>`; no mira los
headers. Agregar esa columna es barato y todavía no está.

---

---

# D · Método — las trampas de medir esto

No son defectos del sitio: son formas de llegar a una conclusión falsa con confianza.
Están acá porque cuestan lo mismo que un defecto y no las reporta nadie.

<a id="d1"></a>

## D1 · Un resultado vacío no es buena noticia hasta que se prueba el comando

Un comando roto devuelve exactamente lo mismo que una buena noticia: nada.

**Antes de escribir que una clase está limpia porque un comando no devolvió nada,
correr ese mismo comando contra una página donde el dato sí está.** Si también vuelve
vacío, el roto es el comando.

```bash
# control positivo: acá SÍ hay un BreadcrumbList
curl -s https://www.matiasvallejos.com/reflexiones | grep -c BreadcrumbList   # → 1
# si este da 0, no midas nada más hasta arreglar el comando
```

<a id="d2"></a>

## D2 · Los tres CSV de un export no suman lo mismo

`Chart.csv` 1.764 impresiones · `Pages.csv` 2.305 · `Queries.csv` 530. **No se
reconcilian.** Cuál se cita depende de la pregunta, y la respuesta dice de qué archivo
salió. El detalle en
[`../analytics/data/README.md`](../analytics/data/README.md#tres-csv).

<a id="d3"></a>

## D3 · El HTML de Next viene en una sola línea

`grep` devuelve el documento entero, y `sed 's/<script[^>]*>.*<\/script>//g'` borra
todo lo que haya entre el **primer** `<script>` y el **último** — o sea, la página.
Cuantificador perezoso o nada:

```bash
curl -s "$URL" | perl -0777 -pe 's{<script\b[^>]*>.*?</script>}{ }gs; s{<[^>]*>}{ }g; s{\s+}{ }g'
```

<a id="d4"></a>

## D4 · El payload RSC repite todo

Al final del documento, Next reserializa el `<head>` entero y el JSON-LD. **Contar un
nodo sin sacar los `<script>` duplica todo número.** Pasó midiendo este sitio: el
primer barrido de `hreflang` contó las etiquetas y las repeticiones del payload.

<a id="d5"></a>

## D5 · `hrefLang` lleva mayúscula en el HTML servido

React emite el atributo como `hrefLang`, no `hreflang`. Un `grep 'hreflang='`
sensible a mayúsculas devuelve **cero** sobre un sitio que los tiene los tres. Usar
`grep -i`, y validar contra `/` que sí los trae.

<a id="d6"></a>

## D6 · Acá los números son chicos y casi nada es señal

El sitio entero hizo **56 clics en 12 meses**. Una diferencia de dos o tres clics
entre dos meses no significa nada, y **una tabla de porcentajes sobre 5 clics miente
con cara de precisión**. Las reglas que se aplican:

- Nada se declara mejor ni peor con menos de **21 días** desde el cambio.
- Un porcentaje sobre menos de **30 impresiones** se escribe como fracción cruda
  (`2 de 7`), nunca como `28,6%`.
- Las **impresiones** se mueven antes y con más señal que los clics: para leer un
  cambio temprano, se mira impresiones y posición, no clics.

---

# E · Rendimiento

<a id="e1"></a>

## E1 · Core Web Vitals de campo

**Invariante:** lo que entra en Core Web Vitals sale de **usuarios reales** (CrUX, 28
días), no de una corrida de laboratorio.

**Estado: `NO MEDIDO`.** El 2026-12-16 se midió **laboratorio** —ver
[`measure/lighthouse.md`](measure/lighthouse.md)— y eso **no** es esto. La API de
PageSpeed Insights sin key da 429 por cuota compartida; con una key gratis se mide en
minutos.

**No se escribe un número estimado.** Un verde en laboratorio no es un verde en
campo, y acá ni siquiera se sabe si hay suficiente tráfico para que CrUX tenga datos.

**Guardia: `ninguna`.**

<a id="e2"></a>

## E2 · Una sola corrida de Lighthouse no es un dato

**Invariante:** todo número de Lighthouse que se escriba es la **mediana de N ≥ 5**
corridas sobre el mismo build.

**Estado: `ARREGLADO` 2026-12-16.** Medido ese día, dos corridas seguidas sobre el
**mismo build** dieron performance **47** y **90**. La primera compartía CPU con un
`next build` corriendo en paralelo. Sobre la de 47 se empezó a diagnosticar un
problema de hidratación que **no existía**: el TBT real era 120 ms, no 4.030 ms.

```bash
node scripts/lighthouse-watch.mjs --base http://localhost:3123 --runs 5
```

**Guardia: `trip-wire`** — `scripts/lighthouse-watch.mjs` corre N veces y guarda la
mediana. Sale con código 1 si a11y, SEO o best practices bajan de 100, o si TBT o CLS
pasan el corte.

<a id="e3"></a>

## E3 · Las imágenes de Markdown no pasan por el optimizador

**Invariante:** ninguna imagen del sitio se sirve en su tamaño original.

**Estado: `ARREGLADO` 2026-12-16 · falta deploy.**

El resto del sitio usa `next/image`. El cuerpo de un post **no**: sale de Markdown por
`rehype-stringify`, que emite un `<img src>` pelado —sin optimizador, sin `srcset` y
sin `loading`—. Medido sobre `/la-marca-es-producto`:

| | Antes | Después |
|---|---|---|
| Peso de la página | **1.322 KB** | **485 KB** |
| De eso, imágenes | **914 KB** | **124 KB** |
| LCP (simulado, mediana de 5) | **8.486 ms** | **2.278 ms** |
| Performance | **74** | **92** |

Una sola de esas imágenes era un PNG de **355 KB**, y las cinco se bajaban **antes**
de que pintara el primer párrafo, que es el elemento LCP de un post.

**El arreglo:** `src/lib/rehype-images.ts`, enchufado en los tres pipelines de
Markdown (`blog.ts`, `notes.ts`, `reflexiones.ts`). Agrega `loading="lazy"` y manda el
`src` por `/_next/image` con `srcset`.

**2026-12-31:** el plugin también escribe `width` y `height` con la medida real del
archivo. Sin eso el texto saltaba al llegar cada imagen: el CLS del mismo post pasó de
**0.025 a 0**.

**Guardia: `ninguna`.** El corte de peso de página todavía no está en
`lighthouse-watch.mjs`.

---

# F · Límites estructurales — esto no son hallazgos

Cambian lo que está permitido afirmar. **Nunca se reportan como defectos.**

| Límite | Qué implica |
|---|---|
| `Queries.csv` descarta las consultas anonimizadas | Cubre el **23%** de las impresiones. Es la cabeza, nunca "todas las consultas" |
| Search Console tiene **2 a 3 días** de retraso | Un cambio de ayer no se mide hoy, ni con suerte |
| Search Console guarda **16 meses** | Lo que no se baja, en dos años no existe |
| **No hay serie todavía** | El export del 2026-12-14 es el primero. Hasta el segundo, toda lectura dice *"esto está así"* y **ninguna** puede decir *"esto empeoró"* |
| No hay API de GSC configurada | El export es manual. Ver [`D-01`](DECISIONES.md#d-01) |
| ChatGPT y Perplexity no tienen API gratis | El AEO es manual por construcción. Ver [`D-09`](DECISIONES.md#d-09) |
