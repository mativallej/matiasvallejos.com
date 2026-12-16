# Audit

Las fotos del estado de SEO y entidad, con evidencia reproducible. **Un audit es
inmutable**: se lee con su fecha puesta y no se corrige después. Si algo cambió, se
escribe un audit nuevo — no se edita el viejo.

## Qué hay

| Archivo | Qué cubre | Estado |
|---|---|---|
| [`audit-2026-12-14.md`](audit-2026-12-14.md) | **La línea de base.** La primera foto completa del sitio, con el primer export de Search Console que existe | Inmutable · línea de base |

## La convención de nombres

**Todo en minúscula.**

- **`audit-[tema-]YYYY-MM-DD.md`** — un reporte, fechado e inmutable. Sin `tema` es el
  audit del sitio.
- **`kebab-minúscula-YYYY-MM-DD.md`** — la evidencia de una corrida, cuando es
  demasiado larga para ir adentro del reporte.

Las MAYÚSCULAS quedan para los documentos de autoridad de `docs/seo/`: `README`,
`DECISIONES`, `ANTIPATRONES`, `ROADMAP`, `GLOSSARY`.

## De dónde sale un audit nuevo

De la skill [`mv-seo-audit`](../../../.claude/skills/mv-seo-audit/SKILL.md), no de una
sesión a mano. Cruza tres fuentes —Search Console, producción y el repo— contra los
criterios de [`../DECISIONES.md`](../DECISIONES.md) y el catálogo de
[`../ANTIPATRONES.md`](../ANTIPATRONES.md).

**El audit del 2026-12-14 es su línea de base**: se escribió midiendo, y la skill se
calibró para reproducirlo. Lo que no pueda reproducir se declara, no se repite de
memoria — un número cuyo método se perdió no se puede volver a afirmar.

## Qué va acá y qué no

**Acá hay reportes y su evidencia, nada más.** Lo que se corre repetido y vale por
compararse consigo mismo —las series— vive en [`../measure/`](../measure/README.md).

Un audit **no** es el lugar del estado presente de un defecto: eso es
[`../ANTIPATRONES.md`](../ANTIPATRONES.md), que es el único de los dos que se edita.

## Cuándo se archiva uno

**Un audit inmutable sigue vivo hasta que una foto más nueva lo supera.** No se
corrige nunca, pero tampoco se jubila solo: recién cuando existe un audit posterior
que cubre lo mismo, el viejo se va a `docs/archive/`.

**El del 2026-12-14 no se archiva aunque aparezca uno nuevo**, porque es la línea de
base con la que la skill fue calibrada y el único punto de comparación que va a existir
hasta el segundo export.
