# Monthly SEO

Clics, impresiones, CTR y posición del sitio entero, por mes. **La llena una persona**
desde el export de Search Console, porque no hay API configurada
([`D-01`](../DECISIONES.md#d-01)).

> ⛔ **No se editan las filas viejas.** Si un número estuvo mal, se agrega una fila
> nueva con la corrección.

**Fuente:** `Chart.csv` del export de performance, que es el **único** de los tres CSV
que da el total del sitio. `Pages.csv` suma por URL y da más; `Queries.csv` descarta
las consultas anonimizadas y da menos. Ver
[`../../analytics/data/README.md`](../../analytics/data/README.md#tres-csv).

---

## Serie mensual

Reconstruida de `performance-2026-12-14/Chart.csv`. Posición ponderada por
impresiones, no promedio de promedios.

| Mes | Clics | Impresiones | CTR | Posición |
|---|---|---|---|---|
| 2026-05 ⚠️ | 7 | 114 | 6,14% | 5,32 |
| 2026-06 | 6 | 196 | 3,06% | 5,17 |
| 2026-07 | 4 | 203 | 1,97% | 8,56 |
| 2026-08 | 14 | 261 | 5,36% | 8,64 |
| 2026-09 | 8 | 236 | 3,39% | 4,57 |
| 2026-10 | 8 | 248 | 3,23% | 7,03 |
| 2026-11 | 5 | 361 | 1,39% | 10,28 |
| 2026-12 ⚠️ | 4 | 145 | 2,76% | 14,52 |

⚠️ **Los dos meses marcados son parciales y no se comparan contra meses enteros.**
2026-05 arranca el día 14 —antes no hay datos: el sitio no tenía presencia— y 2026-12
corta el día 12, que es hasta donde llega el export.

### Lo que la serie dice, y lo que todavía no puede decir

**Las impresiones subieron y el CTR bajó.** De 114 en mayo a 361 en noviembre
—×3,2— mientras el CTR fue de 6,14% a 1,39% y la posición de 5,32 a 10,28.

**La lectura fácil es "empeoramos" y probablemente sea falsa.** La explicación más
barata es la otra: el sitio empezó a aparecer para **más consultas, peores**. Las
consultas en inglés de `/case-study/ai-expense-tracker` —*"ai powered expense"* en
posición 24,25, *"expense analytics machine learning"* en 47— suman impresiones en el
denominador y arrastran la posición media hacia abajo sin que ninguna página haya
perdido su lugar.

**No se puede confirmar con un solo export.** Para separar las dos hipótesis hace
falta la posición de la consulta de marca mes a mes, y el drilldown de marca sólo
existe desde el 2026-12-14. **La segunda lectura, en enero, es la primera que va a
poder contestarlo.**

Mientras tanto, lo que sí está medido: `matias vallejos` está en **3,1** hoy, con
6,11% de CTR. Esa es la fila que importa y es la que hay que vigilar.

---

## Marca

La consulta del nombre, aparte. **Es el objetivo #1 y el único número que, si se
mueve, mueve todo lo demás.**

| Fecha del export | Consulta | Clics | Impresiones | CTR | Posición | URLs propias compitiendo |
|---|---|---|---|---|---|---|
| 2026-12-14 | `matias vallejos` | 22 | 360 | 6,11% | **3,1** | **10** |
| 2026-12-14 | `matias vallejo` | 2 | 70 | 2,86% | 7,31 | — |

**Fuente:** `performance-branded-2026-12-14/`. Se saca con el mismo export filtrado
por consulta, y **se baja cada vez que se baja el general** — el export sin filtrar no
puede contestar qué URL gana el nombre.
