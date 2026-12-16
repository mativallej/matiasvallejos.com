# Weekly SEO watch

**Las tres tablas que escribe el bot, y nada más.** Una fila por corrida, appendeada
automáticamente por [`scripts/seo-watch.mjs`](../../../scripts/seo-watch.mjs).

```bash
node scripts/seo-watch.mjs --append
```

> ⛔ **No se editan las filas viejas.** Si un número estuvo mal, se agrega una fila
> nueva con la corrección. **El historial de git es el artefacto:**
> `git log docs/seo/measure/weekly-seo-watch.md` ya es la serie.

> ⚠️ **Los encabezados `##` no se tocan.** `appendRow()` busca la tabla por el texto
> exacto de su sección. Renombrar uno rompe la escritura **sin fallar la corrida**.

**El script corre sin credenciales a propósito**: todo lo que mide es público. Search
Console no la toca nadie acá y el script lo imprime en cada corrida —es la tabla
mensual de [`monthly-seo.md`](monthly-seo.md), y la llena una persona.

---

## Superficies

| Fecha | URLs sitemap | `/es` | posts | proyectos | 3xx en sitemap | Canarios OK | 404 OK | robots desalineados |
|---|---|---|---|---|---|---|---|---|
| 2026-12-14 | 25 | 0 | 15 | 4 | 0 | 7/8 | 4/4 | 9 |

## Metadata

| Fecha | URLs revisadas | title >60 | desc >155 | sin desc | titles repetidos | peor title | peor desc |
|---|---|---|---|---|---|---|---|
| 2026-12-14 | 25 | 4 | 18 | 0 | 0 | 72 | 311 |

## Entidad

| Fecha | `Person` | `ProfilePage` | `mainEntity` | `alternateName` | `sameAs` | `WebSite` |
|---|---|---|---|---|---|---|
| 2026-12-14 | si | **no** | **no** | **no** | 6 | si |

---

## Notas de corrida

**2026-12-14 — primera corrida.** Dos invariantes rotas, las dos esperadas:

- `[C-canary] /notes devolvió 404`. La ruta existe en el repo (`app/[locale]/notes/`)
  y está en `STATIC_ROUTES` de `app/sitemap.ts`, pero **producción sirve `main`** y el
  rediseño todavía no se desplegó. **El canario está haciendo exactamente lo que
  tiene que hacer**: avisa que el sitemap del repo promete una URL que producción no
  sirve. Se cierra solo cuando el rediseño salga. Si sigue roto 21 días después del
  deploy, ahí sí es un hallazgo.
- `[C5] 9 grupos de robots.txt no repiten el Disallow de *`. Es
  [`C5`](../ANTIPATRONES.md#c5), detectado y
  pendiente.

**Lo que esta corrida no mide y conviene no leer como cero:** `/es` no aparece en la
columna de superficies porque el sitemap no ofrece ninguna URL `/es` como `<loc>`
([`C1`](../ANTIPATRONES.md#c1)). El
`0` de esa columna es un hallazgo, no una ausencia de datos.
