# Las fuentes, y qué no puede decir cada una

Leé esto antes de gastar una sola consulta. La mayor parte del costo de una auditoría
es redescubrir lo que está escrito acá.

---

## El reparto

| | Ventana | Acceso | Qué ve |
|---|---|---|---|
| **Search Console** | 16 meses, después borra | **Sin API.** Export CSV manual | El **antes** del clic |
| **Producción** (`https://www.matiasvallejos.com`) | el presente | público, `curl` | Lo que se sirve de verdad |
| **El repo** | el presente + git | local | Por qué se sirve así |
| **Vercel Analytics** | 30 días | export manual del panel | El **después** del clic |

**GSC ve el antes del clic.** `/about` con 157 impresiones y 0,64% de CTR parece
muerta en cualquier herramienta de analytics, y en realidad rankea en posición 10,79:
Google la muestra y nadie la clickea. **Eso es un problema de título, y sólo GSC lo
ve.**

**Producción ve lo que se sirve.** Es la única fuente que puede decir que `/es`
devuelve un `<title>` en inglés — GSC reporta la posición, no el idioma. El repo dice
*por qué* (`generateMetadata` devuelve sólo `alternates`), pero no dice *que pasa*:
una ruta puede estar arreglada en una rama y producción servir otra cosa.

**El repo ve el techo.** Cuánto contenido real existe para publicar es el límite de
todo lo demás.

Una auditoría que lee una sola de las cuatro llega a una conclusión confiada y
equivocada.

---

## Search Console

**No hay acceso programático configurado** (ver `docs/seo/DECISIONES.md` D-01). La
skill lee CSV exportados a mano desde
`docs/analytics/data/gsc/<tipo>-<fecha>/`.

**El nombre de la carpeta lleva el tipo**, porque GSC exporta cada informe por
separado y no son intercambiables:

| Carpeta | Qué tiene |
|---|---|
| `performance-<fecha>` | `Pages.csv` · `Queries.csv` · `Countries.csv` · `Devices.csv` · `Chart.csv` · `Search appearance.csv` · `Filters.csv` |
| `performance-branded-<fecha>` | **la misma forma, filtrada a `matias vallejos`** |
| `coverage-<issue>-<fecha>` | `Chart.csv` · `Table.csv` · `Metadata.csv` |
| `video-<issue>-<fecha>` | la misma forma que coverage |

**`Pages.csv` existe en dos de ellas** y contestan preguntas distintas. Un glob de
`gsc/*/Pages.csv` elige una por accidente alfabético. **Nombrá siempre el tipo:**
`gsc/performance-*/Pages.csv`.

**El drilldown de marca no es opcional.** Es el único archivo que puede contestar el
objetivo #1. El general dice que el nombre trae 360 impresiones; sólo el filtrado dice
que **diez URLs propias se las reparten** y que la mejor es `/es` en 2,39.

### Tres cosas que muerden siempre

1. **Los archivos traen BOM.** Leelos con `encoding='utf-8-sig'` o la primera columna
   vuelve como `﻿Top pages` y toda búsqueda falla.
2. **La columna es `Top pages`, no `Page`.** Y `Top queries`, no `Query`.
3. **Los tres CSV de un export no suman lo mismo.** No es un error y **no se
   reconcilian** — ver `trampas.md` §2.

### Los límites que no se arreglan

- **`Queries.csv` descarta las consultas anonimizadas.** Acá cubre **530 de 1.764**
  impresiones: el **23%**. Es la cabeza de la distribución, **nunca "todas las
  consultas"**, y decirlo es obligatorio cada vez que se cita.
- **2 a 3 días de retraso.** Un cambio de ayer no se mide hoy.
- **16 meses y borra.** Lo que no se baja, en dos años no existe.

### La frescura es problema de la skill, no del lector

Declará la antigüedad del export en el encabezado del reporte. Arriba de 45 días,
pedí uno nuevo antes de sacar conclusiones — **pero emití el reporte igual.**

---

## Producción

Pública, gratis, sin límite de consultas. El techo es tu contexto, no una cuota.

**Preferí `node scripts/seo-watch.mjs --json` a hacer `curl` a mano** para todo lo que
ya cubre: es la misma medición que registra el loop semanal, así que sus números son
los que la serie puede comparar. Usá `curl` para lo que no cubre.

Lo que sirve producción y no se puede derivar del repo:

| | Por qué |
|---|---|
| El `<title>` real de cada URL | `generateMetadata` compone en runtime; el repo muestra la plantilla, no el resultado |
| El grafo JSON-LD completo | Se arma de varias funciones y del layout |
| Códigos de estado y cadenas de redirect | El `next.config.mjs` declara la intención; el host ejecuta |
| **Qué rama está desplegada** | El repo tiene la rama de rediseño; producción sirve `main`. **Es la diferencia que hace que `/notes` dé 404** |

---

## El repo

`content/blog/*.md` (frontmatter con gray-matter), `content/reflexiones/`,
`content/notes/`, `content/concepts/`, y los módulos TS de `src/data/`. Las piezas de
SEO:

| Archivo | Qué define |
|---|---|
| `src/lib/seo.ts` | `SITE_URL`, `buildAlternates()` (canónica + hreflang), `buildBreadcrumbs()` |
| `src/lib/schema.ts` | `Person`, `Organization`, `WebSite` y los `@id` estables. **El archivo de la entidad** |
| `app/sitemap.ts` | Qué se ofrece. **No lo que se sirve** |
| `public/robots.txt` | Los grupos y el `Disallow` |
| `app/[locale]/layout.tsx` | El `title.template`, la metadata por defecto |
| `next.config.mjs` | Los `redirects()` |

**El repo nunca es evidencia de que algo esté en producción.** Una ruta arreglada en
una rama se mide contra la rama; el reporte mide contra producción, y cuando difieren
**la diferencia es el hallazgo**.

---

## Vercel Analytics

`@vercel/analytics` está instalado y emitiendo. **Ningún export bajó al repo todavía**,
así que `behavior` no se spawnea y el reporte lo declara.

Cuando exista, va en `docs/analytics/data/vercel/analytics-last-30-days-<fecha>/`, con
ventana **30 días**, y sus totales **no son comparables** con los de GSC: miden
poblaciones distintas —uno cuenta impresiones en un resultado de búsqueda, el otro
visitas— y no van nunca en la misma columna.
