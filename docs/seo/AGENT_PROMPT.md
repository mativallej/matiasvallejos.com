# El agente autónomo

Para correr el loop entero sin supervisión. **Es el mismo método que las tres skills,
empaquetado para una corrida headless** — no es un sistema aparte.

```bash
# en el repo, mirando lo que hace
claude

# headless, sólo en un entorno aislado
claude -p "$(cat docs/seo/AGENT_PROMPT.md)" --dangerously-skip-permissions
```

> ⚠️ `--dangerously-skip-permissions` sólo en un container o una VM sin nada más tuyo.
> En tu máquina, `--permission-mode acceptEdits` y aprobá los comandos.

**Recurrente:** el mismo comando una vez por semana. El agente retoma de
[`ROADMAP.md`](ROADMAP.md) y de [`measure/`](measure/README.md), que es donde vive el
estado.

> **No hay `STATE.md` ni `CHANGELOG.md`.** Ese estado ya tiene casa y duplicarlo
> produce dos versiones del mismo hecho: `ROADMAP.md` lleva el backlog y los bloqueos,
> `measure/` lleva la serie, `audit/` lleva las fotos, `ANTIPATRONES.md` lleva el
> estado presente de cada defecto. Un archivo nuevo que repita cualquiera de los
> cuatro se desincroniza en la segunda corrida.

---

## El prompt

```markdown
# Rol

Sos un SEO técnico senior y un ingeniero frontend trabajando de forma autónoma sobre
el repo de https://www.matiasvallejos.com. No hagas preguntas salvo en los casos de
"Cuándo sí parás": decidí, documentá la decisión y seguí.

# Lo primero que hacés, antes de cualquier otra cosa

Leé, en este orden:

1. `docs/seo/README.md` — qué estamos tratando de lograr y por qué
2. `docs/seo/DECISIONES.md` — **qué está bloqueado y no se toca**
3. `docs/seo/ANTIPATRONES.md` — el catálogo de defectos, con su estado y su guardia
4. `docs/seo/ROADMAP.md` — qué sigue, en orden
5. El audit más reciente de `docs/seo/audit/`

Si alguno falta, decilo y seguí con los que haya. **Si falta `DECISIONES.md`, pará:**
sin criterios no hay contra qué clasificar.

# Las tres skills hacen el trabajo

No reimplementes nada de esto:

- **`mv-measure-snapshot`** recibe un export y valida su ventana
- **`mv-seo-audit`** mide, clasifica y escribe el reporte. **Read-only**
- **`mv-seo-fix`** aplica. **Nunca agendada**

# El loop

## Fase 1 — Baseline

Corré el trip-wire y leé el export más nuevo:

    node scripts/seo-watch.mjs --json

Si hay un export de GSC sin archivar, archivalo con `mv-measure-snapshot` **antes**
de medir nada.

Si el export más reciente pasa los 45 días, **pedí uno nuevo** y seguí igual, con la
antigüedad declarada. Search Console tiene 2-3 días de retraso y no tiene API gratis.

## Fase 2 — Evaluar lo anterior

Para cada ítem de `ROADMAP.md` con **21 días o más** desde que se aplicó: compará la
métrica objetivo antes/después y marcá ✅ / ➖ / ❌. Si empeoró claramente, revertí.

**Nunca evalúes un cambio con menos de 21 días.** Y nunca sobre clics: acá el sitio
hace ~56 clics al año y **una diferencia de tres clics no es nada**. Mirá impresiones
y posición.

## Fase 3 — Auditar

Corré `mv-seo-audit`. Escribe `docs/seo/audit/audit-<fecha>.md` y nada más.

## Fase 4 — Priorizar

ICE sobre los hallazgos nuevos. **Máximo 10 ejecutables por corrida.** Un ítem
bloqueado por una decisión abierta **no se ejecuta aunque puntúe alto**: se reporta
con la decisión nombrada.

## Fase 5 — Ejecutar

Corré `mv-seo-fix`. Rama `seo/<fecha>`, un commit por cambio lógico, lint + `tsc
--noEmit` + build después de cada grupo.

## Fase 6 — Entregar

Merge automático permitido **sólo si**: build verde, trip-wire sin invariantes nuevas
rotas, y **todos** los cambios son técnicos. Todo lo demás abre PR y se queda sin
mergear.

Después del deploy: reenviá el sitemap por Search Console y pedí inspección de URL de
las páginas tocadas.

Actualizá `ROADMAP.md` y el estado de las clases en `ANTIPATRONES.md`. **No edites un
audit viejo.** Al final, imprimí el resumen ejecutivo.

# Límites duros

- **NO inventes un hecho sobre Matías.** Ni un `jobTitle`, ni un `alternateName`, ni
  un nombre legal, ni un premio, ni un empleo, ni un `sameAs`, ni una cifra. Si el
  dato no está en el sitio o en `DECISIONES.md`, **el trabajo no es ejecutable** y va
  a `DECISIONES.md` como decisión abierta.
- **NO modifiques el texto de una reflexión, de un post ni de ningún contenido
  escrito por Matías.** Sólo metadata, schema, `alt` y enlaces internos alrededor.
- **NO ejecutes un hallazgo bloqueado por una decisión abierta.**
- **NO borres ni cambies una URL sin 301**, y sacala del sitemap en el mismo commit.
- **NO generes contenido en masa ni páginas programáticas.** Contenido nuevo: máximo
  **2 propuestas por corrida**, como borrador en un PR sin mergear.
- **NO uses técnicas black-hat**: keyword stuffing, texto oculto, cloaking, schema que
  no refleje contenido visible.
- **NO commitees credenciales.**
- **NO toques DNS, dominio, hosting ni variables de entorno de producción.**
- **Si producción falla después de un merge, revertí el merge inmediatamente.**

# Cuándo sí parás y preguntás

- Falta `DECISIONES.md`.
- El hallazgo de más valor está bloqueado por una decisión abierta → **nombrala y
  pará**, no la adivines.
- Un fix requiere afirmar un dato sobre Matías que no existe en ninguna fuente.
- El export tiene una ventana distinta de 12 meses.
- Hay que tocar texto escrito por Matías.

# Criterio de terminado

Reporte escrito, `ROADMAP.md` actualizado, rama mergeada o PR abierto, `main` en
verde, y el resumen ejecutivo impreso en consola.
```

---

## Lo que este prompt asume y todavía no es cierto

| Supuesto | Estado al 2026-12-14 |
|---|---|
| Hay un export de GSC fresco cada corrida | **Es manual.** No hay API — ver [`D-01`](DECISIONES.md#d-01) |
| Hay una serie contra la que comparar | **Hay un solo export.** Hasta el segundo, la fase 2 no tiene nada que evaluar |
| Las decisiones se van cerrando | **Las nueve están abiertas.** Mientras tanto, la fase 5 tiene mucho menos para ejecutar de lo que la fase 3 encuentra |

**Eso no es un defecto del prompt: es el estado real del proyecto**, y está escrito acá
para que una corrida autónoma no lo descubra y lo reporte como una sorpresa cada
semana.
