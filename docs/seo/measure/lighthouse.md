# Lighthouse

**La serie de laboratorio.** Una fila por página y por corrida, appendeada por
[`scripts/lighthouse-watch.mjs`](../../../scripts/lighthouse-watch.mjs).

```bash
npm run build && PORT=3123 npm run start &
node scripts/lighthouse-watch.mjs --base http://localhost:3123 --runs 5 --append
```

> ⛔ **No se editan las filas viejas.** Si un número estuvo mal, va una fila nueva con
> la corrección. **El historial de git es el artefacto.**

> ⚠️ **Los encabezados `##` no se tocan.** El script busca la tabla por el texto exacto
> de su sección.

---

## Lo que esta tabla no dice

Tres advertencias, y las tres salen de medir este sitio el 2026-12-16.

**1. Una corrida sola no es un dato.** Dos corridas seguidas sobre el **mismo build**
dieron performance **47** y **90**. La diferencia no era el sitio: la primera
compartía CPU con un `next build`. Por eso el script corre N veces y guarda la
mediana, y por eso `--runs 1` no sirve para nada.

**2. `LCP` y `LCP obs.` son dos cosas distintas, y la que importa depende de qué
preguntés.** La primera es la que puntúa Lighthouse: sale del modelo de red de
Lantern, que simula una conexión móvil lenta. La segunda es la que de verdad pasó en
el navegador. En la home del 2026-12-16 eran **3.581 ms** y **123 ms**. Las dos son
ciertas: la página pinta en 123 ms en esta máquina, y tardaría ~3,5 s en un teléfono
con mala señal.

**3. Esto es laboratorio, y Google rankea con campo.** Lo que entra en Core Web
Vitals es **CrUX** —usuarios reales, 28 días— no este número. Un verde acá no es un
verde allá, y al revés. El campo sigue **sin medir**:
[`ESTADO.md`](../ESTADO.md).

---

## Lighthouse móvil

Mediana de N corridas contra un build de producción local. `LCP` es el simulado (el
que puntúa); `LCP obs.` es el observado.

| Fecha | Página | Perf | A11y | BP | SEO | LCP | LCP obs. | TBT | CLS | KB | KB JS |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-16 | home | 88 | 100 | 100 | 100 | 3655 | 252 | 165 | 0.004 | 659 | 287 |
| 2026-12-16 | post | 89 | 100 | 100 | 100 | 3605 | 160 | 102 | 0.000 | 485 | 224 |
| 2026-12-16 | about | 66 | 96 | 96 | 100 | 3674 | 433 | 690 | 0.000 | 1535 | 1346 |
| 2026-12-31 | home | 87 | 100 | 100 | 100 | 3942 | 131 | 91 | 0.000 | 661 | 306 |
| 2026-12-31 | post | 92 | 100 | 100 | 100 | 3318 | 80 | 27 | 0.000 | 587 | 273 |
| 2026-12-31 | about | 93 | 100 | 100 | 100 | 3248 | 89 | 52 | 0.000 | 544 | 285 |
| 2026-12-31 | home | 88 | 100 | 100 | 100 | 3959 | 130 | 76 | 0.000 | 645 | 298 |
| 2026-12-31 | post | 92 | 100 | 100 | 100 | 3317 | 63 | 15 | 0.000 | 572 | 266 |
| 2026-12-31 | about | 93 | 100 | 100 | 100 | 3179 | 81 | 17 | 0.000 | 528 | 277 |

