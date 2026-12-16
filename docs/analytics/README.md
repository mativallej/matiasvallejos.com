# Analytics

Mide **comportamiento**: qué hace quien ya llegó. El SEO
([`../seo/`](../seo/README.md)) mide **adquisición**: si llega.

Están separados porque se miden con instrumentos distintos y no se pueden poner en la
misma columna. Search Console ve lo que pasa **antes** del clic —impresiones,
posición, qué consulta—. Vercel Analytics ve lo de **después** y no sabe nada del
resultado de búsqueda.

| Carpeta | Qué es |
|---|---|
| [`data/`](data/README.md) | **Los exports crudos de todas las fuentes, incluida GSC.** Fechados, con ventana obligatoria, no se editan |

> **Los exports de Search Console viven acá, no en `../seo/`.** Son datos de
> medición: el mismo `Pages.csv` alimenta una auditoría de SEO, una lectura de
> entidad y la línea de base. Tenerlos una sola vez es lo que evita que dos análisis
> citen números distintos del mismo día.

## Lo que todavía no se mide

| | Estado | Qué costaría |
|---|---|---|
| **Vercel Analytics** | `@vercel/analytics` está instalado y emitiendo; **ningún export bajó al repo** | Bajar el panel a 30 días y guardarlo en `data/vercel/` |
| **Core Web Vitals de campo** | no medido | CrUX vía PageSpeed Insights, o el panel Speed de Vercel |
| **Citación en LLMs (AEO)** | no medido | Es manual por construcción: no hay API gratis de ChatGPT ni Perplexity. Ver `docs/seo/DECISIONES.md` D-05 |

**"No medido" es una respuesta válida y es la que va escrita.** Un cero inventado no
se distingue de un cero medido, y el que lo lea el mes que viene no tiene cómo saber
cuál era.
