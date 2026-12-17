# Audit de rendimiento — 2026-12-16

**Foto fechada e inmutable.** Si algo cambió, va un audit nuevo.

**Alcance:** Lighthouse móvil (performance, accesibilidad, best practices, SEO) sobre
un build de producción local, tres páginas. **No** mide campo: ver
[`ANTIPATRONES.md#e1`](../ANTIPATRONES.md#e1).

**Método:** mediana de 5 corridas por página, `scripts/lighthouse-watch.mjs`, contra
`npm run build && npm run start` en `localhost:3123`. Chrome 143, Lighthouse 12.8.2.

---

## 1. El resultado, en una tabla

| Página | Perf | A11y | BP | SEO | |
|---|---|---|---|---|---|
| Home | 90 → **90** | 92 → **100** | 100 | 92 → **100** | perf sin cambio |
| Post (`/la-marca-es-producto`) | 74 → **92** | 92 → **100** | 100 | 92 → **100** | **+18** |
| **`/about`** | **66** | **96** | **96** | 100 | **sin diagnosticar** |

> ⚠️ **`/about` entró tarde y no se diagnosticó.** La corrida del script —que mide
> tres páginas, no dos— la agregó al final del día: **1.535 KB, de los cuales 1.346
> son JavaScript**, casi cinco veces la home. Es además la única página que baja de
> 100 en accesibilidad y en best practices, y **no se miró qué audita mal**. La
> sospecha es el `<Lanyard>` de `badge-section.tsx` en `variant="page"` —three.js +
> rapier + drei—, pero es sospecha, no medición. Queda abierto en
> [`NEXT.md §1bis`](../NEXT.md), y es la página que `ESTADO.md §3` marca como la que
> más naturalmente gana el SERP del nombre.

**Lo que se movió y por qué:**

| Cambio | Qué midió | Commit |
|---|---|---|
| `hreflang` desde una sola fuente | SEO 92 → 100 | `47f3e6b` |
| Contraste de los grises apagados | A11y 92 → 100 | `0ee8c15` |
| Imágenes de Markdown por el optimizador | Post: LCP 8.486 → 2.278 ms | este |
| CSS inline + decoraciones diferidas | Main thread −23%, render-blocking 112 → 0 ms | `4a45f58` |

---

## 2. Lo que no se pudo mover, y por qué

**La home se queda en 90, y el techo está cerca de 95.** El score de performance de
Lighthouse sale **sólo** de cinco métricas; cuatro ya están en 1,0. Todo el hueco es
el LCP simulado: **3.581 ms**.

Tres mediciones que acotan el problema:

| Experimento | Peso | LCP simulado |
|---|---|---|
| Como estaba | 678 KB | 3.564 ms |
| −159 KB de **imágenes** (`content-visibility`) | 519 KB | 3.581 ms — **no se movió** |
| −48 KB de **JavaScript** (framer-motion stubbeado) | 471 KB | 3.406 ms — **−175 ms** |

**El LCP simulado sólo reacciona al peso del JavaScript**, a razón de ~3,6 ms por KB.
La home sirve 299 KB de JS. Sacarlo **todo** daría ~2.500 ms y un score de ~95; el
resto es TTFB y el documento.

**Por eso no se reescribieron los 19 componentes que usan framer-motion.** Se midió
primero: la biblioteca entera vale **175 ms y cero puntos**. El experimento está en el
tercer renglón de la tabla de arriba, y es la razón por la que ese refactor no se hizo.

---

## 3. Lo que se revirtió, y por qué

**`content-visibility: auto` en las secciones de abajo del fold.** Sacaba 159 KB de
imágenes y bajaba el main thread un 23%, pero:

- **No movió el score** (3.564 → 3.581 ms, dentro del ruido).
- **Rompió `/#contact` en carga fría.** Con la altura estimada en 600 px por sección,
  el navegador clampea el scroll y el elemento queda **2.731 px** fuera de lugar. El
  hero tiene un CTA que apunta ahí.

```bash
node anchor-check.mjs http://localhost:3123 "/#contact"
# antes de revertir → scrollY=8670, elemento a 2731px del tope  DESALINEADO
# después          → scrollY=11698, elemento a 0px del tope     OK
```

Un defecto de navegación verificado, a cambio de cero puntos, no se paga.

---

## 4. La trampa que se comió la primera hora

Las dos primeras corridas, sobre el **mismo build**, dieron **47** y **90**.

Sobre la de 47 —TBT 4.030 ms, "hidratación catastrófica"— se empezó a diseñar un
refactor de 29 archivos. **No había nada que arreglar:** el TBT real era 120 ms. La
primera corrida compartía CPU con un `next build`.

Está escrito como [`E2`](../ANTIPATRONES.md#e2) y tiene guardia: el script corre N
veces y se queda con la mediana.

---

## 5. Lo que queda abierto

| | Qué | Dónde |
|---|---|---|
| 0 | **`/about`: 1.346 KB de JS, perf 66, a11y 96, BP 96 — sin diagnosticar** | [`NEXT.md §1bis`](../NEXT.md) |
| 1 | **Core Web Vitals de campo sin medir.** Es lo que Google usa; esto es laboratorio. PSI sin key da 429 | [`E1`](../ANTIPATRONES.md#e1) |
| 2 | **299 KB de JS en la home.** Bajarlo de verdad es pasar las secciones a server components. Techo estimado: ~95 | §2 |
| 3 | **36 KB de prefetch de `/blog`** en seis pedidos distintos dentro de la ventana de LCP | — |
| 4 | **68 KB en dos fuentes** (STIX Two Text + JetBrains Mono), las dos en la ventana de LCP | — |
| 5 | `seo-watch.mjs` **no mira headers HTTP**. Es lo que dejó pasar [`C11`](../ANTIPATRONES.md#c11) un audit entero | [`C11`](../ANTIPATRONES.md#c11) |
| 6 | Los grises `#57534E`/`#78716C`/`#3D3935` se subieron a `#8A857F`/`#99938D` para pasar AA. **Los hex exactos son decisión de Matías** | `0ee8c15` |

---

## 6. Cómo reproducir esto

```bash
npm run build && PORT=3123 npm run start &
node scripts/lighthouse-watch.mjs --base http://localhost:3123 --runs 5
```
