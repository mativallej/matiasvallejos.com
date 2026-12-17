# SEO y entidad — matiasvallejos.com

Esta es la puerta. Si leés solo este archivo, tenés que terminar sabiendo qué estamos
haciendo, por qué, en qué estado está cada cosa y dónde mirar el detalle.

**Última revisión:** 2026-12-14 · **línea de base:** [`audit/audit-2026-12-14.md`](audit/audit-2026-12-14.md)

---

## 1. Qué estamos tratando de lograr

Que cuando alguien busque **"Matias Vallejos"**, el primer resultado sea este sitio, y
que Google entienda que detrás del nombre hay **una persona concreta** —Córdoba,
Tegu, Docta Valley— y no una cadena de texto que comparte apellido con otras veinte.

Eso es distinto de un plan de SEO común, y la diferencia importa:

> **No competimos por tráfico. Competimos por una entidad.**

Un blog de SEO pelea por consultas. Un sitio personal pelea por que el buscador sepa
**quién sos**, y de eso sale todo lo demás: el panel, la caja de la derecha, que el
recruiter que te googlea encuentre tu sitio antes que tu LinkedIn, que un modelo de
lenguaje te cite con los datos correctos.

El activo que nadie puede copiar no es el contenido: es que **el nombre y la persona
sean la misma cosa para el índice**.

> **Actualización del 2026-12-16.** El objetivo dejó de ser uno y pasó a ser tres:
> **vender advisory** (growth, y producto / marca / autoridad), **alimentar a Tegu** y
> **sostener la entidad**. Y el canal real declarado es **LinkedIn y X**, lo que cambia
> el trabajo del sitio de *adquirir* a **convertir**. El mapa de demanda medido y lo
> que se desprende están en [`POSICIONAMIENTO.md`](POSICIONAMIENTO.md); las decisiones
> que eso abrió, en [`DECISIONES.md`](DECISIONES.md) D-10 a D-12.

Si hay dudas de vocabulario, [`GLOSSARY.md`](GLOSSARY.md).

---

## 2. Dónde estamos hoy

Cuatro frases, las cuatro verificadas el 2026-12-14. El detalle con evidencia
reproducible está en [`audit/audit-2026-12-14.md`](audit/audit-2026-12-14.md).

**1. No ganamos el SERP de nuestro propio nombre.** `matias vallejos` trae 360
impresiones y 22 clics en 12 meses, con posición media **3,1** y **6,11% de CTR**. Un
resultado en posición 3 para el nombre de su dueño debería llevarse una fracción
mucho más grande de esos clics. No es un problema de contenido: es que **otros
resultados ganan el nombre**.

**2. Diez URLs propias se pelean esa misma consulta.** El drilldown de marca muestra
`/`, `/es`, `/blog`, `/books`, `/about` y cinco más compitiendo por `matias
vallejos`. Y la que mejor rankea no es la home: es **`/es`**, en posición 2,39. La
diferencia entre `Pages.csv` (2.305 impresiones) y `Chart.csv` (1.764) son **541
impresiones de páginas propias pisándose**.

**3. La mitad española del sitio es un duplicado con `hreflang` encima.** Los textos
están en español en las dos rutas; `/es` sirve el `<title>` y la `description` **en
inglés**; Google ya eligió otra canónica que la declarada en dos URLs y dejó **8 de
11** páginas `/es/` rastreadas y sin indexar. Esto no es un bug suelto: es una
pregunta sin contestar, [`D-03`](DECISIONES.md#d-03).

**4. Ahora sí se mide, y por eso sabemos qué no sabemos.** Hay exports fechados con
ventana obligatoria, un catálogo de defectos con comando de detección, y una
auditoría reproducible. Lo que esa medición destapó y antes no se veía: **18 de 25
descripciones** pasan el corte de 155 caracteres, el informe de apariencia en búsqueda
está **vacío**, y `/about` rankea en 10,79 con **0,64% de CTR** sobre 157
impresiones — rankea y falla en el clic.

### El orden que se desprende

> **Primero que el nombre tenga dueño. Después, todo lo demás.**

Mientras diez URLs se reparten la consulta del nombre y la mejor de ellas sirve
metadata en el idioma equivocado, cualquier contenido nuevo se suma a la pelea en vez
de ganarla. El trabajo ordenado está en [`ROADMAP.md`](ROADMAP.md).

---

## 3. La invariante que une todo: una entidad, un lugar

> **Toda afirmación sobre la persona —nombre, rol, lugar, perfiles— sale de una sola
> fuente y dice lo mismo en los tres lados donde se publica: el HTML visible, el
> JSON-LD y la metadata.**

Hoy no se cumple y es medible: `Person.jobTitle` dice *"Entrepreneur & Founder"*, el
posicionamiento declarado dice *"Product Engineer"*, y `/es` dice las dos cosas en
inglés. Google lee los tres lugares y arma **una** entidad con lo que encuentre.

**Y su corolario, que es la regla dura de este repo:**

> **Un agente nunca escribe un hecho sobre Matías que no esté ya en el sitio o en
> [`DECISIONES.md`](DECISIONES.md).** Ni un título, ni un premio, ni un empleo, ni el
> nombre legal, ni una cifra.

Inventar una propiedad de `Person` no es un error de SEO: es publicar algo falso sobre
una persona real, en el formato que Google lee como verdad declarada. Si el dato no
está, la respuesta es **"no medido"** o una decisión abierta.

---

## 4. El mapa de estos documentos

```
docs/seo/
├── README.md          ← estás acá
├── ESTADO.md          ← la foto viva: dónde quedó todo hoy. Empezá por acá en cada corrida
├── NEXT.md            ← la lista corta de lo próximo, para no perderlo entre corridas
├── ANTIPATRONES.md    ← las formas en que esto se rompe, con su invariante y su guardia
├── DECISIONES.md      ← D-01 a D-09. Las cierra Matías. Append-only
├── ROADMAP.md         ← qué se está haciendo, en orden, y qué lo bloquea
├── POSICIONAMIENTO.md ← a quién le vende el sitio, qué se puede ganar y qué no
├── AGENT_PROMPT.md    ← el prompt del agente autónomo, para correrlo headless
├── audit/             ← fotos fechadas e inmutables
├── measure/           ← las tablas donde caen los números, corrida a corrida
└── GLOSSARY.md
```

Dos trip-wires, y miden cosas distintas:

```
scripts/seo-watch.mjs         ← sitemap, canarios, robots, metadata, grafo de entidad
scripts/lighthouse-watch.mjs  ← Lighthouse móvil, mediana de N corridas
```

El crudo no vive acá: está en
[`../analytics/data/`](../analytics/data/README.md), una carpeta por fuente, **con
ventana obligatoria**.

### Los tres documentos vivos, y en qué se diferencian

Se confunden seguido porque los tres hablan de problemas:

| | Qué es | Cuándo se escribe |
|---|---|---|
| [`DECISIONES.md`](DECISIONES.md) | Preguntas abiertas que **tiene que contestar Matías**. Append-only | Cuando aparece una pregunta que el código no puede resolver solo |
| [`ANTIPATRONES.md`](ANTIPATRONES.md) | **Estado presente**: cómo esto se rompe, si lo tenemos hoy, y qué guardia lo ataja | Cuando se descubre una clase de defecto |
| [`audit/`](audit/README.md) | **Una foto fechada.** Inmutable: un audit nuevo es un archivo nuevo | Cuando se corre el audit |

---

## 5. Cómo se trabaja acá

**El que mide no aplica.** Es la única regla de arquitectura y vale más que cualquier
otra:

| Skill | Qué hace | Cómo corre |
|---|---|---|
| [`mv-seo-audit`](../../.claude/skills/mv-seo-audit/SKILL.md) | **Mide, clasifica y reporta.** Read-only por construcción: sus especialistas se spawnean con el tipo `Explore`, que no tiene `Write` ni `Edit` | Puede correr agendada |
| [`mv-measure-snapshot`](../../.claude/skills/mv-measure-snapshot/SKILL.md) | Recibe un export, **valida la ventana antes que nada**, lo archiva y rota | La arranca una persona |
| [`mv-seo-fix`](../../.claude/skills/mv-seo-fix/SKILL.md) | **Aplica** los hallazgos mecánicos: titles, descriptions, sitemap, schema, enlaces internos | **Nunca agendada.** Siempre a pedido |

Una skill que mide y aplica en la misma corrida no tiene cómo reportar que su propio
cambio empeoró algo. Por eso están separadas, y por eso `audit` no tiene permiso de
escritura más que sobre su propio reporte.

**Para correr el loop entero sin supervisión** está
[`AGENT_PROMPT.md`](AGENT_PROMPT.md).

---

## 6. El principio que atraviesa todo: tener URL ≠ estar indexado

Google no penaliza tener muchas páginas: penaliza tener muchas que no contestan nada.
Y el castigo **no queda contenido en esas URLs** — la evaluación es a nivel dominio.

> **Publicar e indexar son dos decisiones distintas.** Casi todo se publica. Sólo
> entra al índice lo que aporta algo que ninguna otra página del sitio ya aporta.

Medido el 2026-12-14:

| Superficie | En el sitemap | Sirviendo 200 | Decisión |
|---|---|---|---|
| Home, about, listados | ✓ | ✓ | — |
| Posts del blog (15) | ✓ | ✓ | — |
| Proyectos (3) | ✓ | ✓ | — |
| **`/es/*`** | **✗ — ninguna** | ✓ | [`D-03`](DECISIONES.md#d-03) |
| **`/reflexiones`, `/reflexiones/<slug>`** | **✗** | ✓ | [`D-08`](DECISIONES.md#d-08) |
| **`/notes/<slug>`, `/notes/<slug>/<concepto>`** | **✗** | ✓ | [`D-08`](DECISIONES.md#d-08) |
| **`/case-study/*`** | **✗** | ✓ — 128 impresiones | entra, no depende de nada |

**Y el corolario cuando algo no llega al umbral:** `noindex` antes que borrar.
`noindex` es reversible y conserva los enlaces internos; un 404 tira la posición y no
vuelve cuando republicás. El precedente a copiar ya está en el repo:
`next.config.mjs` redirige `/books` → `/reading` con un 301 en vez de borrar la URL,
y eso salva **100 impresiones y 2 clics** que habrían ido a un 404.

---

## 7. Qué dicen los números, en una tabla

12 meses, export del 2026-12-14. **Es la primera foto: no hay con qué compararla.**

| | Valor | De dónde |
|---|---|---|
| Clics del sitio | **56** | `Chart.csv` |
| Impresiones del sitio | **1.764** | `Chart.csv` |
| Días con datos | 213 (2026-05-14 → 2026-12-12) | `Chart.csv` |
| Clics de marca | **24 de 25** (96%) | `Queries.csv` |
| Impresiones de marca | **431 de 530** (81%) | `Queries.csv` |
| Posición para `matias vallejos` | **3,1** | `performance-branded-*` |
| URLs propias compitiendo por el nombre | **10** | `performance-branded-*/Pages.csv` |
| Argentina | 44 clics · 708 impresiones | `Countries.csv` |
| **Estados Unidos** | **0 clics** · 360 impresiones · posición 8,11 | `Countries.csv` |
| Apariciones enriquecidas | **ninguna** | `Search appearance.csv` |

**Lo que estas cifras no dicen.** `Queries.csv` descarta las consultas anonimizadas y
cubre el **23%** de las impresiones: la cola larga no se ve y nunca se va a ver. Y con
56 clics en un año, **una diferencia de tres clics no es una señal** — ver
[`D6`](ANTIPATRONES.md#d6).

---

## 8. Las reglas que no se negocian

- **Números reales o nada.** Ninguna cifra se publica si no sale de una fuente
  verificable. Si no hay dato, se escribe **"no medido"**: no se pone 0, no se estima,
  no se redondea. Aplica al HTML visible **y al JSON-LD**, porque Google lee los dos.
- **Un agente nunca inventa un hecho sobre Matías.** Ver §3.
- **No se edita el texto de una reflexión ni de un post.** Metadata, schema, `alt` y
  enlaces internos alrededor del contenido: sí. El contenido: no.
- **No se borra una URL sin 301.** Precedente: `next.config.mjs`, `/books` → `/reading`.
- **Toda afirmación numérica lleva su fuente al lado** — `archivo:línea`, o URL más
  método y fecha.
- **Un audit es inmutable.** Si algo cambió, se escribe un audit nuevo.
- **Las filas viejas de `measure/` no se editan.** Si un número estuvo mal, va una
  fila nueva con la corrección. Una serie editada hacia atrás no se distingue de una
  que siempre fue así.
- **El que mide no aplica**, y el que aplica no corre agendado.
- **Antes de creerle a un comando que devolvió vacío, correrlo donde el dato existe.**
  Un comando roto devuelve lo mismo que una buena noticia. Ver
  [`D1`](ANTIPATRONES.md#d1).

---

## 9. De dónde viene esta estructura

La arquitectura —orquestador + especialistas read-only, catálogo de antipatrones con
invariante y guardia, decisiones append-only que cierra un humano, ventana obligatoria
en los exports— está copiada de `tegu-landing`, donde se ganó midiendo.

**El contenido no.** Ninguna cifra, umbral ni hallazgo de este árbol viene de Tegu:
todo lo de acá se midió sobre `matiasvallejos.com` el 2026-12-14. Los dos proyectos
comparten el método y no comparten un solo número, y eso es a propósito — un umbral
que sirve para un marketplace con 94 artículos no significa nada en un sitio personal
con 56 clics al año.
