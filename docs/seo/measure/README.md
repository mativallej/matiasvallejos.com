# Measure

Los instrumentos que se corren **de forma repetida** para ver si algo se mueve.

No son audits: un audit es una foto con fecha y se lee una vez
([`../audit/`](../audit/README.md)); esto es una serie y **vale por ser comparable
consigo misma**.

**Están separados por quién los llena**, que es lo que define su cadencia:

| | Archivo | Qué mide | Cadencia | Quién |
|---|---|---|---|---|
| 🤖 | [`weekly-seo-watch.md`](weekly-seo-watch.md) | Superficies, metadata y entidad: todo lo que sale de producción y es público | Semanal | `scripts/seo-watch.mjs` |
| ✍️ | [`monthly-seo.md`](monthly-seo.md) | Clics, impresiones, CTR y posición | Mensual | Una persona, desde el export de GSC |

## Por qué el bot llena una y la persona la otra

El corte es exacto y no es una preferencia: **el bot corre sin credenciales a
propósito.** Todo lo que mide —el sitemap, los canarios, `robots.txt`, los títulos
servidos, el grafo JSON-LD— es público, así que anda en cualquier checkout y no puede
filtrar nada.

**Search Console necesita un service account, que es justo lo que ese diseño
excluye.** No es una tabla atrasada: es una tabla que ningún proceso automático puede
llenar hoy. Si eso cambia es [`../DECISIONES.md`](../DECISIONES.md#d-01).

## La regla que hace comparables a las dos

> ⛔ **No se editan las filas viejas, y la ventana no se cambia.**

Si un número estuvo mal, va una **fila nueva** con la corrección y una nota que la
explique. Una serie editada hacia atrás no se puede distinguir de una que siempre fue
así. **El historial de git es el artefacto**: `git log docs/seo/measure/` ya es la
serie.

⚠️ **Los encabezados `##` no se tocan.** El script busca cada tabla por el texto exacto
de su sección: renombrar uno rompe la escritura **sin fallar la corrida**.

## La regla que hace legible a cualquiera de las dos

**Acá los números son chicos.** 56 clics en 12 meses. Antes de leer una fila contra la
anterior:

- Nada se declara mejor ni peor con menos de **21 días** desde el cambio.
- Un porcentaje sobre menos de **30 impresiones** se escribe como fracción cruda
  (`2 de 7`), nunca como `28,6%`.
- Las **impresiones y la posición** se mueven antes y con más señal que los clics.

## Dónde está el crudo

En [`../../analytics/data/`](../../analytics/data/README.md), una carpeta por fuente.
**La ventana es obligatoria**: GSC 12 meses.
