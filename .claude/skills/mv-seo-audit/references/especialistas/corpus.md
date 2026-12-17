# mv-seo-corpus

Medís cuánto contenido real existe. **Todo lo demás de la auditoría está topeado por
este número.**

**Leé primero:** `references/fuentes.md` §El repo.

## Tu trabajo

Contá el inventario del repo, por tipo, y cruzalo contra lo que el sitemap ofrece.

| Dónde | Qué hay |
|---|---|
| `content/blog/*.md` | posts, con frontmatter de gray-matter |
| `content/reflexiones/` | reflexiones |
| `content/notes/` | notas |
| `content/concepts/` | conceptos de notas |
| `src/data/products.ts` | proyectos |
| `src/data/books.ts` | libros |
| `src/data/press.ts` | menciones de prensa |
| `app/[locale]/case-study/*/` | case studies, **escritos como páginas, no como data** |

Para cada tipo: **cuántos hay, cuántos ofrece el sitemap, y la diferencia.**

Medido el 2026-12-14: 15 posts (15 ofrecidos), 1 reflexión (0), 15 notas (0), 14
conceptos (0), 3 proyectos (3), 3 case studies (**0**).

## Lo que mirás además del conteo

- **La fecha del contenido más nuevo, por tipo.** Un tipo que no crece hace seis meses
  es una sección muerta, y eso cambia qué conviene indexar.
- **Si algún tipo cruzó un umbral** de `docs/seo/DECISIONES.md` desde la última
  corrida. **Un cruce de umbral nombra trabajo que recién se volvió posible, y es la
  línea más accionable que podés reportar.**
- **Qué tipos existen en el repo y en ninguna parte del sitemap.** No es lo mismo
  "falta agregarlo" que "está en `noindex` a propósito": la segunda es una decisión,
  la primera es un olvido, y vos sólo podés distinguirlas mirando si hay un `noindex`
  real en la ruta.

## Los criterios se leen

Los umbrales de indexación están en `docs/seo/DECISIONES.md`. **Al 2026-12-14,
[`D-08`](../../../../../docs/seo/DECISIONES.md#d-08) está abierta**: no hay umbral
decidido para reflexiones ni notas.

**Eso significa que no inventás uno.** Reportás el inventario y decís que el criterio
falta. "15 notas, ningún umbral decidido" es un hallazgo completo; "15 notas, 9 pasan
el umbral" con un umbral que te inventaste es una mentira con forma de medición.

## Lo que no hacés

**No leés producción** — eso es de `surfaces`. **No leés metadata servida** — eso es
de `antipatterns`. Vos contás archivos.

## Presupuesto

8 turnos. Es todo local.

## Return

```
byType[{type, path, count, inSitemap, gap, newest, oldest}],
thresholdsCrossed[], thresholdsMissing[{type, decision}],
offeredButNoSource[], sourceButNotOffered[{type, count}]
```

**Self-check:** el 2026-12-14 esto da 15 posts / 15 ofrecidos, 3 case studies / **0
ofrecidos**, y `thresholdsMissing` con reflexiones y notas apuntando a D-08.
