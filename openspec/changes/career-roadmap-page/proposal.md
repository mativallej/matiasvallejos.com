# Proposal

## Why

El artículo *"Cambié de carrera en 3 años con una hoja escrita a mano"* cierra apuntando
a una página que todavía no existe:

> El roadmap completo de eso, los 12 meses, los libros, los cursos, las métricas por
> trimestre y en qué estoy ahora mismo, lo estoy publicando como página propia acá en el
> sitio.

Hoy ese link no tiene a dónde ir:

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://www.matiasvallejos.com/plan     # → 404
curl -s -o /dev/null -w "%{http_code}\n" https://www.matiasvallejos.com/es/plan  # → 404
```

El artículo es la pieza más larga del sitio y su promesa central es la verificabilidad:
cuenta un plan escrito a mano que corrió de 2021 a 2024, **admite que las 11 horas diarias
que decía la hoja eran aspiracionales**, y dice que el plan que corre ahora está a la mitad.
Un artículo que dice "te muestro el plan abierto" y después no lo muestra se cae solo.

**Y hay una segunda razón, más de fondo.** El sitio hoy tiene tres superficies que hablan
del pasado y ninguna que hable del futuro:

| Ruta | Qué muestra | Dirección |
|---|---|---|
| `/` (componente `now`) | `buildLogs`: lo shipeado mes a mes, de marzo a agosto 2026 | hacia atrás |
| `/press` | la prensa que salió | hacia atrás |
| `/projects`, `/case-study/*` | lo construido | hacia atrás |
| `/books` | lo leído, con veredicto | hacia atrás |
| `/about` | **stub WIP** (`messages.AboutWIP`), no dice nada | — |

Todo el sitio es evidencia de lo hecho. No hay una sola superficie donde esté escrito a
dónde va. Eso es exactamente lo que el artículo vende como método: converger es moverte
sabiendo cuál es el punto. El sitio predica el plan y no publica el suyo.

## What Changes

- **Aparece `/plan`** (y `/es/plan`), una página con **una sola línea de tiempo en
  tres zonas**:
  1. **De dónde vengo** — 6 a 8 hitos comprimidos, de 2008 a 2024. Cada uno **linkea a la
     pieza que ya lo cuenta** (un artículo del blog, un case study, `/press`). Esta zona
     no narra: indexa. La narración ya existe y está escrita mejor en los artículos.
  2. **Dónde estoy** — el plan de convergencia vigente (2026-2027): las horas semanales,
     los bloques, el loop de revisión de 30 días. Con su fecha de actualización.
  3. **A dónde voy** — el destino en una oración (product engineer: construir productos
     end to end, no ejecutar tickets), los **principios rectores** con los que decide qué
     entra y qué no, y las **métricas de seguimiento** con las que se mide.
     **Lo que NO va**: los 4 trimestres del roadmap de Product Engineer, los libros, los
     cursos y todo casillero sin tildar. Ver "Lo que esta página NO publica".
- **El dato vive en `src/data/plan.ts`**, un módulo TS editado a mano, igual que
  `now.ts`, `books.ts` y `press.ts`. En español, una sola copia, los dos locales.
- **La página declara cuándo se actualizó** y lo dice aunque esté vieja.
- **El artículo y la página se linkean en los dos sentidos.**
- **`/plan` entra en `app/sitemap.ts`.**

## Lo que esta página NO publica

Decisión del **2026-12-10**, tomada por Matías después de ver el borrador del spec.

El primer borrador proponía publicar el roadmap de Product Engineer entero, con los 4
trimestres y los casilleros en su estado real: 4 de 8 libros prioritarios sin leer, los 6
de behavioral economics sin empezar, los cursos sin arrancar. **Eso queda afuera**, por
tres razones concretas:

1. **Está buscando trabajo.** Vende contract y fractional. Una lista pública de pendientes
   que él escribe como honestidad, un cliente la lee como inventario de brechas. No es lo
   mismo publicar un gap cuando ya tenés el contrato que cuando lo estás negociando.
2. **El roadmap de origen nombra a tres personas** como benchmark de a quién quiere
   parecerse. La regla de la casa es que el OK de terceros es por pieza, nunca abierto.
3. **Hay costo del lado de Tegu.** "El CEO de Tegu está aprendiendo producto" es verdad y
   es sano puertas adentro, pero en una página indexada es una frase citable fuera de
   contexto.

**Lo que sí se publica, y es lo que vale:** el método. Las horas, los bloques, el loop de
30 días, los principios y las métricas. Eso muestra cómo trabaja, que es lo que el artículo
enseña, y no revela una sola debilidad. Y se mantiene la parte honesta que no cuesta nada:
que el plan está en curso y puede no salir.

**No cambia:** `/about` sigue siendo el stub que es hoy. El componente `now` de la home
sigue igual. Ninguna ruta existente cambia de comportamiento.

## La ruta es `/plan`, no `/plan`

Decisión del **2026-12-10**, tomada por Matías después de ver la página implementada.

La página se había construido en `/plan` porque así la nombra el artículo. Pero el
contenido que terminó publicando es, casi todo, el **Plan de Convergencia 2026-2027**: las
horas, los bloques, el loop de 30 días, los principios y las métricas. De la nota
`Product Engineer Roadmap` sale **una sola oración**, el destino, y nada más — eso lo fijó
la decisión de "Lo que esta página NO publica".

Una ruta que se llama `/plan` y no publica el roadmap es una promesa que la página no
cumple. El título tiene que decir lo que la página muestra, así que pasa a `/plan`.

**Lo que cambió con el rename:** la ruta (`app/[locale]/plan/`), el módulo de datos
(`src/data/plan.ts`), el helper (`src/lib/plan.ts`), los dos componentes
(`plan-timeline.tsx`, `plan-updated-at.tsx`), la key de mensajes (`Plan`), la entrada de
navbar, el breadcrumb y `STATIC_ROUTES`.

**Lo que NO cambió:** el slug de este change (`career-roadmap-page`) ni los de las dos
capabilities (`career-roadmap`, `roadmap-freshness`). Son identificadores del trabajo, no
de la ruta, y renombrarlos ahora solo agrega ruido. Si se prefiere alinearlos, es un `git mv`.

**Consecuencia para el artículo:** el borrador del vault tiene el marcador
`[LINK: matiasvallejos.com/plan]`. Al publicarlo tiene que apuntar a
`matiasvallejos.com/plan`, o queda un 404. Está anotado en la tarea 3.2.

## Por qué `/plan` y no `/about/my-path`

La pregunta abierta era si hacía falta además una página de historia, tipo
`/about/my-path`, que imprima el camino entero. **La recomendación es que no, todavía no**,
por tres razones:

1. **`/about` es un stub.** Colgar la pieza más personal del sitio abajo de una página que
   hoy dice "work in progress" la entierra. Si algún día `/about` se escribe en serio,
   `/plan` se linkea desde ahí; al revés no funciona.
2. **La historia ya está contada, y mejor.** Hay 14 artículos en `content/blog/`, dos de
   ellos íntegramente autobiográficos. Una página que vuelva a narrar el mismo arco compite
   con los artículos y le resta al que acaba de salir. Por eso la zona 1 **indexa y linkea**
   en vez de narrar: es el índice de la historia, no una versión nueva.
3. **Una tercera línea de tiempo es una de más.** Entre `buildLogs` (pasado reciente, mes a
   mes), una zona de pasado largo y una de futuro, el sitio ya tendría tres cronologías
   superpuestas que hay que mantener sincronizadas a mano. Tres superficies con fecha es
   justo el número que garantiza que una quede vieja.

Si después de publicar `/plan` falta la narración larga, la decisión correcta es
**escribir `/about` de verdad** y que `/plan` sea su continuación hacia adelante. Eso es
otro change.

## Capabilities

### New Capabilities

- `career-roadmap` — la ruta `/plan` en los dos locales, sus tres zonas, y el módulo de
  datos que la alimenta.
- `roadmap-freshness` — que la página declare su fecha de actualización y no mienta cuando
  está vieja.

### Modified Capabilities

*(ninguna — no hay specs previos en este repo; este change inaugura `openspec/`)*

## Impact

| Archivo | Qué pasa |
|---|---|
| `src/data/plan.ts` | **nuevo** — tipos + el contenido de las tres zonas |
| `app/[locale]/plan/page.tsx` | **nuevo** — la ruta, con metadata, alternates y breadcrumbs |
| `src/components/plan-timeline.tsx` | **nuevo** — la línea de tiempo de tres zonas |
| `src/components/plan-updated-at.tsx` | **nuevo** — la fecha de actualización (o se resuelve inline, ver design) |
| `messages/en.json`, `messages/es.json` | cromo de la página: títulos de zona, labels de estado, CTA |
| `app/sitemap.ts` | `/plan` entra en `STATIC_ROUTES` |
| `src/components/navbar.tsx` | entrada de nav a `/plan` |
| `content/blog/<slug-del-articulo>.md` | el `[LINK: ...]` del borrador pasa a ser el link real |

**Qué ve alguien que llega desde el artículo:** el plan vigente con sus horas y su loop,
los principios y las métricas con las que Matías se mide, el destino en una oración, la
fecha de la última actualización, y links a las piezas que cuentan cada hito del pasado.
No ve porcentajes de avance, ni barras de progreso, ni una lista de lo que le falta
aprender.

**El costo recurrente, dicho de frente:** esta página hay que tocarla. El contrato que
propone el change es **una revisión por mes**, atada al loop de 30 días que el propio plan
de convergencia ya define. Si ese loop no se corre, la página se pone vieja y el requirement
de `roadmap-freshness` la obliga a decirlo en la cara. Eso es intencional: es preferible una
página que admite que hace 3 meses no se toca, a una que simula estar viva.
