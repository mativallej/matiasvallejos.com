# `docs/analytics/data/`

Exports crudos de las herramientas, fechados y versionados. **No se editan.**

Viven bajo `analytics/` y no bajo `seo/` porque son datos de medición, no de SEO: el
mismo `Pages.csv` sirve para auditar el SERP de marca, para medir si una reflexión
nueva trajo algo y para calcular la línea de base. Centralizarlos evita tener el
mismo export dos veces.

## ⚠️ La ventana es obligatoria — leer antes de exportar

Dos snapshots de la misma fuente **tienen que cubrir la misma cantidad de días**, o
sus totales no se pueden comparar. No es una preferencia: es la condición de que la
serie exista.

| Fuente | Ventana obligatoria | Por qué |
|---|---|---|
| **GSC Performance** | **Últimos 12 meses** | Acá el volumen es bajo —1.764 impresiones en 7 meses—. A 28 días una semana floja mueve el total un 40% y toda lectura es ruido. 12 meses es la ventana más corta en la que una diferencia significa algo |
| **GSC Coverage / Video** | la que trae el drilldown | No se elige: GSC exporta el estado del día |
| **Vercel Analytics** | **30 días** | Es el selector del panel |

> Tegu usa 6 meses porque tiene volumen. **Acá son 12 y el motivo está escrito
> arriba**: la ventana no se copia de otro proyecto, se deriva del volumen propio.
> Si el sitio llega a tener un mes con impresiones de cinco cifras, esta decisión se
> revisa en `docs/seo/DECISIONES.md`, no acá.

**Confirmá la ventana en el export antes de guardarlo.** Es el único paso que no se
puede saltear: un export a 28 días se guarda igual de bien que uno a 12 meses, y el
error no aparece hasta que alguien compara meses después.

```bash
cat docs/analytics/data/gsc/performance-<fecha>/Filters.csv
# Filter,Value
# Search type,Web (text-based)
# Date,Last 12 months      ← si dice otra cosa, el export se rehace
```

Los drilldowns de cobertura **no traen `Filters.csv`**: traen `Metadata.csv`, con el
`Issue` adentro. Es lo que distingue una carpeta de otra, así que el nombre de la
carpeta tiene que repetirlo —si no, tres carpetas de `Chart.csv`/`Table.csv` son
indistinguibles.

## La estructura

Una carpeta por fuente, las fechas adentro: **`<fuente>/<descripción>-YYYY-MM-DD/`**,
todo en minúscula. La fecha es la del **export**, no la del archivado.

| Fuente | Qué es | Ventana |
|---|---|---|
| `gsc/` | Search Console. `performance-*`, `performance-branded-*`, `coverage-<issue>-*`, `video-<issue>-*` | 12 meses / la del drilldown |
| `vercel/` | Vercel Analytics, últimos 30 días | 30 días |

**No se renombran los archivos.** `Pages.csv`, `Chart.csv`, `Table.csv` y
`Filters.csv` están referenciados por nombre en las skills y en los especialistas. Si
bajó un `.zip`, se descomprime y se borra el zip.

## Lo que hay hoy — export del 2026-12-14

| Carpeta | Qué contesta |
|---|---|
| `gsc/performance-2026-12-14/` | El sitio entero: 41 URLs, 52 consultas, 213 días de serie diaria |
| `gsc/performance-branded-2026-12-14/` | **El mismo export filtrado a `matias vallejos`.** Es el único que puede contestar qué página gana el SERP del nombre, y es el objetivo #1 |
| `gsc/coverage-crawled-not-indexed-2026-12-14/` | 11 URLs rastreadas y no indexadas |
| `gsc/coverage-page-with-redirect-2026-12-14/` | 3 URLs: `http://`, `http://www` y el ápex |
| `gsc/coverage-duplicate-canonical-2026-12-14/` | 2 URLs donde Google eligió otra canónica que la declarada |
| `gsc/video-not-on-watch-page-2026-12-14/` | 6 URLs que sirven `demo.mp4` fuera de una página de video |

**El drilldown de marca no es opcional.** El export general dice que el sitio tiene
360 impresiones para el nombre; sólo el filtrado dice que **diez URLs propias se las
reparten**, que es el hallazgo. Cada vez que se baje el general, se baja también el
filtrado por `matias vallejos`.

<a id="tres-csv"></a>

## ⚠️ Los tres CSV de un mismo export no suman lo mismo

Medido sobre `performance-2026-12-14`:

| Archivo | Clics | Impresiones |
|---|---|---|
| `Chart.csv` | 56 | **1.764** |
| `Pages.csv` | 58 | **2.305** |
| `Queries.csv` | 25 | **530** |

No es un error del export y **no se reconcilian**: contestan preguntas distintas.

- **`Chart.csv` es el total del sitio** y es el único que sostiene la serie. Google
  cuenta **una** impresión por consulta aunque aparezcan varias páginas del sitio.
- **`Pages.csv` suma por URL**, así que una consulta donde aparecen tres páginas
  propias cuenta tres veces. **La diferencia de 541 impresiones es la medida de
  cuánto se pisan las URLs entre sí** — no es un bug, es un hallazgo.
- **`Queries.csv` descarta las consultas anonimizadas** (las que poca gente hace).
  Cubre el **23%** de las impresiones: es la cabeza, nunca "todas las consultas".

Cuál se cita depende de la pregunta, y **la respuesta dice de qué archivo salió**.

## Por qué se versionan

Search Console guarda **16 meses** y después borra. Si el dato no se baja y se
guarda, en dos años no existe. El historial es el artefacto: es lo que permite decir
*"esto mejoró"* en vez de *"esto está bien"*.

## Cómo sacar uno nuevo

1. Search Console → **Rendimiento** → **Resultados de búsqueda**.
2. Rango: **últimos 12 meses**.
3. **Exportar** → CSV → descomprimir en `gsc/performance-<fecha>/`.
4. Repetir con el filtro de consulta `matias vallejos` → `gsc/performance-branded-<fecha>/`.
5. **Indexación** → cada issue con filas → **Exportar** → `gsc/coverage-<issue>-<fecha>/`.
6. Verificar la ventana (`Filters.csv`) **antes** de guardar.
7. Archivarlo con la skill `mv-measure-snapshot` ("guardá el export de Search Console").

El export es **manual**: Search Console no tiene API gratuita sin service account, y
mientras no la haya este paso lo hace una persona. Es el eslabón más frágil del loop
y está anotado como tal en `docs/seo/DECISIONES.md` D-01.
