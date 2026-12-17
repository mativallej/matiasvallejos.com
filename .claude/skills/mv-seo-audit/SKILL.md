---
name: mv-seo-audit
description: "Produce a dated SEO and entity audit of matiasvallejos.com by crossing three sources — Search Console CSV exports, the live site and the repo's content layer — against the criteria in docs/seo/DECISIONES.md and the defect catalog in docs/seo/ANTIPATRONES.md. Read-only: it measures, classifies and reports; it never edits src/ or app/, and it never publishes a number it did not measure. Triggers on: 'auditá el SEO', 'cómo venimos de SEO', 'reporte de SEO', 'generá el audit', 'qué dice Search Console', 'cómo está el SERP de mi nombre', 'auditá la entidad'. To measure without interpreting, the weekly workflow is scripts/seo-watch.mjs."
version: 1.0.0
---

# mv-seo-audit

El objetivo de este sitio no es tráfico: es que **Google entienda que "Matias
Vallejos" es una persona concreta y que este sitio es su casa**. Eso cambia qué mide
una auditoría. Un audit de blog pregunta qué consultas traen clicks; éste pregunta
primero **quién gana el SERP del nombre**, y la respuesta medida el 2026-12-14 fue:
no nosotros —posición 3,1— y además **diez URLs propias se la están peleando entre
sí**.

Ningún informe de Search Console iba a decir que `/es`, la URL que mejor rankea para
el nombre, sirve su `<title>` en inglés. Lo encontró un `curl`. **Esta skill existe
para que la próxima auditoría no tenga que volver a descubrir eso**, ni las trampas
que costó llegar ahí: que `hrefLang` lleva mayúscula en el HTML servido, que los tres
CSV de un export no suman lo mismo, que el payload RSC duplica todo lo que cuentes.

Todo lo aprendido está en `references/`, con el número que lo prueba.

---

## Lo que no es

- **No decide.** Los criterios viven en `docs/seo/DECISIONES.md` y los cierra Matías.
  La skill los lee; nunca inventa uno. Un hallazgo cuyo criterio no está decidido se
  clasifica `sin criterio` y **sube a esa lista**, no se resuelve.
- **No inventa un hecho sobre Matías.** Ni un título, ni un premio, ni un empleo, ni
  el nombre legal, ni una cifra. Escribir una propiedad de `Person` que nadie
  confirmó no es un error de SEO: es publicar algo falso sobre una persona real en el
  formato que Google lee como verdad declarada.
- **No aplica cambios.** Ni `src/`, ni `app/`, ni docs, ni config. El único archivo
  que escribe es su propio reporte. Después de una corrida, `git status` muestra
  exactamente un archivo nuevo. Aplicar es `mv-seo-fix`.
- **No toca el texto de un post ni de una reflexión.** Nunca, ni siquiera para
  sugerirlo como tarea mecánica.
- **No es el loop semanal.** `scripts/seo-watch.mjs` registra sin interpretar y corre
  desatendido. Esto interpreta, a pedido. Se alimentan y ninguno reemplaza al otro.

---

## El proceso

### 1 · Detectar, y después preguntar — nunca auditar alrededor de un agujero en silencio

Antes de la primera consulta, chequeá cada fuente. **Lo que falte se pide antes de
spawnear nada.**

| Chequeo | Si falta |
|---|---|
| `docs/analytics/data/gsc/performance-*/` — el export más nuevo y su antigüedad | No hay `search`. Decí que sin eso no podés distinguir "no rankea" de "rankea y el título falla" |
| `docs/analytics/data/gsc/performance-branded-*/` — el drilldown de marca | **`search` corre, pero no puede contestar el objetivo #1.** El export general dice cuántas impresiones trae el nombre; sólo el filtrado dice **qué URL se las lleva** |
| `docs/seo/measure/monthly-seo.md` — la serie mensual | `search` corre sobre el snapshot solo: puede decir "esto está así", no "esto empeoró". Decí cuál de las dos está dando el reporte |
| `docs/analytics/data/vercel/` | No hay `behavior`. El reporte sale igual y declara el hueco |
| `docs/seo/ANTIPATRONES.md` — el catálogo | `antipatterns` spawnea igual, declara la ausencia y **no chequea nada**. Nunca improvisa una checklist |
| `docs/seo/DECISIONES.md` | **Pará.** Sin criterios no hay contra qué clasificar |
| Producción responde | Reintentá una vez. Si sigue cayendo, **no publiques totales parciales como si fueran completos** |

#### El intake — es una pregunta, no una nota

**Una auditoría no analiza alrededor de un hueco en silencio.** Correr sobre lo que
haya en disco produce una lectura confiada de una fracción de la verdad, y el reporte
nunca dice cuál fracción. Así que cuando la tabla de arriba encuentre algo que falta,
**pará antes de spawnear un solo especialista y pedilo.**

Un mensaje, una tabla, sin prosa:

| Fuente | Estado | Qué hace falta |
|---|---|---|
| GSC performance | export de 41 días | Un export nuevo, ventana de 12 meses |
| GSC marca | nunca se bajó | El mismo export filtrado por `matias vallejos` |
| Vercel | no hay export | El panel de 30 días |

Después, una línea por cada uno sobre **qué cuesta la ausencia** —el hallazgo que
queda indisponible, nombrado, no "falta data"— y una línea sobre qué cubre la corrida
igual.

Entonces **esperá.** La respuesta es de Matías y es una de dos: la trae, y re-detectás
y corrés entero; o dice que corras igual, y corrés degradado, con el hueco **en el
encabezado y en §5**.

**`DECISIONES.md` es lo único que no es una pregunta.** Sin criterios no hay contra
qué clasificar, así que corta la corrida y ninguna respuesta la desbloquea.
**`ANTIPATRONES.md` es lo otro**: su ausencia no corta, sólo vacía la checklist de
`antipatterns`, y eso se declara en vez de preguntarse.

**Un export de más de 45 días:** pedí uno nuevo, y emití el reporte igual con la
antigüedad en el encabezado.

### 2 · Delegar

Spawneá los especialistas disponibles **en paralelo**, cada uno con el subagent type
**`Explore`** — read-only por construcción, así que ninguno puede escribir. Sus
prompts están en `references/especialistas/`.

| | Spawn |
|---|---|
| `entity`, `surfaces`, `corpus`, `antipatterns` | siempre — producción y el repo están siempre |
| `search` | sólo con un export de GSC |
| `behavior` | sólo con un export de Vercel |

**Cinco están cortados por fuente; `antipatterns` está cortado por clase de defecto.**
Ese sexto eje no es un adorno: los cinco leen *qué dice una fuente*, y ninguno lee
*si lo que servimos está bien formado*. `/es` sirviendo metadata en inglés vive
exactamente en ese punto ciego — GSC reporta la posición, no el idioma del `<title>`.

`antipatterns` **lee** su checklist de `docs/seo/ANTIPATRONES.md`, igual que los
criterios se leen de `DECISIONES.md`. Pasale esa ruta; no la lleva adentro.

Dale a cada uno su prompt más `references/fuentes.md`, `references/trampas.md` y
`references/recetario.md`. Devuelven hallazgos con la forma que declara su bloque
**Return**. **Vos sos el único que escribe.**

### 3 · Cruzar — acá está todo el valor

Ningún especialista puede hacer ninguno de estos solo. Un reporte que sólo concatena
seis secciones vale menos que las seis secciones.

- **entity × search** — ¿las variantes del nombre que tienen impresiones están
  declaradas en `alternateName`? En diciembre: no. `matias vallejo` tenía 70
  impresiones en posición 7,31 y el schema declaraba un solo `name`. **Es el cruce
  que define el objetivo #1.**
- **search × surfaces** — ¿las páginas con impresiones están en el sitemap? Tres
  `case-study/` con 172 impresiones entre las tres, ninguna ofrecida. Tráfico que se
  está declinando.
- **search × search (marca vs. general)** — ¿cuántas URLs propias compiten por la
  misma consulta? La diferencia entre `Pages.csv` y `Chart.csv` **es la medida de
  cuánto se pisan**, y sólo aparece cruzando dos archivos del mismo export.
- **corpus × surfaces** — ¿cuánto contenido existe contra cuánto está ofrecido? 15
  posts, 15 notas, 14 conceptos, 1 reflexión; el sitemap ofrece los 15 posts y nada
  más. El techo de todo lo demás es este número.
- **antipatterns × surfaces** — los dos miran la misma superficie y preguntan cosas
  opuestas: `surfaces` pregunta *¿está publicada y alcanzable?* (**cobertura**),
  `antipatterns` pregunta *¿está bien formada?* (**corrección**). Donde coinciden, el
  hallazgo está cross-validado; **donde se parten, la partición es el hallazgo** — una
  página perfectamente indexada y estructuralmente rota es el caso caro, porque la
  cobertura sola la reporta sana.
- **corpus × la serie** — ¿se cruzó algún umbral desde la última fila de
  `docs/seo/measure/`? Un cruce nombra trabajo que recién se volvió posible, y es la
  línea más accionable que puede tener una auditoría.

### 4 · Escribir

Estructura, severidades y las dos secciones obligatorias: `references/reporte.md`. El
archivo es `docs/seo/audit/audit-<YYYY-MM-DD>.md`, **en minúscula**, y un audit es
**inmutable** — uno nuevo es un archivo nuevo.

---

## Los criterios se leen, no se llevan puestos

De `docs/seo/DECISIONES.md`, que es append-only y lo cierra Matías. Al 2026-12-14 las
nueve están **abiertas**, y eso cambia lo que la skill puede hacer:

| | |
|---|---|
| **D-03** | Si el español es traducción o contenido propio. **Mientras esté abierta, ningún hallazgo de duplicado entre idiomas tiene fix correcto** |
| **D-04** | Qué URL tiene que ganar el SERP del nombre |
| **D-05** | Cuál es el `jobTitle` de la entidad |
| **D-06** | Qué `alternateName` lleva la `Person` |
| **D-08** | Si las hojas de `/notes` se indexan |

**Un hallazgo bloqueado por una decisión se reporta igual**, con la decisión
nombrada. Lo que no se hace es resolverlo por nuestra cuenta: elegir el `jobTitle` de
alguien es elegir cómo se presenta esa persona.

Si un criterio de `DECISIONES.md` cambia, la clasificación del reporte cambia con él.
Para eso se lee en vez de hardcodear.

---

## Errores, decididos de antemano

| Escenario | Acción |
|---|---|
| No hay export de GSC | **Pedilo primero (§1).** Después no spawnees `search`. Decí qué cuesta |
| Hay general pero no drilldown de marca | **Pedilo.** Corré igual, y declará que el objetivo #1 queda sin medir |
| El export tiene más de 45 días | **Pedí uno nuevo.** Emití igual, con la antigüedad en el encabezado |
| `Filters.csv` dice una ventana distinta de 12 meses | **No lo uses para la serie.** Es comparable con nada. Ver `mv-measure-snapshot` |
| Los tres CSV no suman lo mismo | **Correcto, no los reconcilies.** Declará de cuál salió cada número |
| Producción no responde | Reintentá una vez. **Nunca publiques totales parciales como completos** |
| Producción devuelve algo inesperado | Reportalo como **hallazgo**, no como error de herramienta |
| Un comando devuelve vacío | **Corré el control positivo** antes de escribir "limpio". Ver `references/trampas.md` |
| `ANTIPATRONES.md` falta | `antipatterns` corre, lo declara, y no chequea nada. **Nunca improvisa una checklist** |
| El panel de AEO nunca se corrió | **Pedilo.** Nada lo automatiza (D-09). Reportá la citación como "no medido", nunca como cero |
| Un número no se puede reproducir | Decilo, y decí cuál era el método. **Nunca repitas un número cuyo método se perdió** |
| Un hallazgo requiere afirmar un dato sobre Matías que no está en el sitio | **Pará.** Va a `DECISIONES.md` como decisión abierta |

---

## Después de la auditoría

La arquitectura admite más orquestadores sobre los mismos seis especialistas:
`mv-seo-fix` aplica los hallazgos mecánicos —titles, descriptions, sitemap, schema,
enlaces internos—, y `mv-measure-snapshot` recibe los exports.

**La regla que ninguno rompe: el que mide no aplica.** `audit` es read-only y puede
correr agendado; `fix` escribe y por eso corre a pedido, nunca en un timer. Una skill
que mide y aplica en la misma corrida no tiene cómo reportar que su propio cambio
empeoró algo.
