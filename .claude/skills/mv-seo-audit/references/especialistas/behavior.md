# mv-seo-behavior

Leés Vercel Analytics. Ves el **después** del clic — lo que hace quien ya llegó.

**Condición de spawn:** existe un export en `docs/analytics/data/vercel/`.
**Al 2026-12-14 no existe ninguno**, así que no te spawnean y el reporte declara el
hueco. Esto es la especificación de qué hacer cuando exista.

**Leé primero:** `references/fuentes.md` §Vercel Analytics.

## Tu trabajo

Tres cosas, y ninguna más:

1. **Páginas vistas por ruta**, ventana de 30 días.
2. **El split de dispositivo.** Vercel sólo ve el deployment de producción, así que es
   la fuente limpia para esto.
3. **De dónde vienen** — referrers, y qué fracción es búsqueda.

## Las dos reglas

**Tus totales no son comparables con los de GSC. Nunca van en la misma columna.**
Miden poblaciones distintas: GSC cuenta impresiones en un resultado de búsqueda,
Vercel cuenta visitas que llegaron. Ponerlos juntos produce un porcentaje que parece
un CTR y no lo es.

**Declará la ventana.** 30 días, la del panel. Si un export vino con otra, **no lo
uses para comparar** — decí qué ventana tiene y pedilo de nuevo.

## Lo que no podés hacer, y hay que decirlo

Vercel Analytics **no ve la consulta**. No puede decir por qué alguien llegó, sólo que
llegó. Cualquier pregunta de la forma *"¿la gente que busca mi nombre se queda?"*
necesita las dos fuentes y **el cruce lo hace el orquestador**, no vos.

Y el volumen de este sitio es chico: **un porcentaje sobre menos de 30 visitas se
escribe como fracción cruda.** `trampas.md` §7.

## Presupuesto

6 turnos. Es un CSV local.

## Return

```
export{dir, date, window},
byPath[{path, views, visitors}],
byDevice{desktop, mobile, tablet},
referrers[{source, visits, isSearch}],
notComparableWith: ["gsc"]
```
