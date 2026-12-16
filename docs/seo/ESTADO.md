# Estado actual

**La foto viva del sistema.** Se reescribe cada corrida; no es inmutable como un
[`audit/`](audit/README.md) ni una serie como [`measure/`](measure/README.md). Es lo
que hay que leer primero para saber **dónde quedó todo** y qué sigue.

**Última actualización:** 2026-12-16 (segunda del día)

> **Qué es cada cosa, para no buscar dos veces.** [`README`](README.md) es la puerta ·
> [`POSICIONAMIENTO`](POSICIONAMIENTO.md) es a quién le vende el sitio ·
> [`DECISIONES`](DECISIONES.md) son las preguntas que contesta Matías ·
> [`ANTIPATRONES`](ANTIPATRONES.md) es el estado presente de cada defecto ·
> [`ROADMAP`](ROADMAP.md) es qué sigue · [`audit/`](audit/README.md) son fotos
> fechadas · [`measure/`](measure/README.md) son las series.

---

## 1. El sistema, montado

| Pieza | Estado |
|---|---|
| Skills (`mv-seo-audit`, `mv-measure-snapshot`, `mv-seo-fix`) | ✅ clonadas de `tegu-landing` y adaptadas |
| Catálogo de antipatrones | ✅ 28 clases con invariante, comando y guardia |
| Trip-wire `scripts/seo-watch.mjs` | ✅ corre, 9 clases pasaron de `ninguna` a `trip-wire` |
| Exports de GSC archivados | ✅ 6 carpetas, ventana de 12 meses verificada |
| Línea de base | ✅ [`audit/audit-2026-12-14.md`](audit/audit-2026-12-14.md) |
| **Serie histórica** | ⬜ **un solo export.** Hasta el segundo, nada puede decir "mejoró" |
| Vercel Analytics | ⬜ emite, ningún export bajó |
| Core Web Vitals | ⬜ no medido |
| GSC por API | ⬜ manual — [`D-01`](DECISIONES.md#d-01) |

## 2. Indexación — la pregunta directa

**No, no está todo indexado, y el problema tiene un patrón claro: es el lado `/es/`.**

### Las URLs con problema confirmado por Search Console

| Estado | Cuántas | Dónde |
|---|---|---|
| 🔴 **Rastreada y no indexada** | **11** | **8 son `/es/`** |
| 🟠 **Google eligió otra canónica** | 2 | **las 2 son `/es/`** |
| 🔵 Página con redirección | 3 | `http://`, `http://www`, el ápex — **esto es correcto y esperable** |

### Los 15 posts del blog, uno por uno

| Post | `/` | `/es/` |
|---|---|---|
| `building-in-public-open-source` | 🟢 26 impr | 🟠 canónica ajena |
| `carta-de-mi-yo-del-futuro` | 🟢 7 impr | 🟢 9 impr |
| `como-cambiar-de-carrera-cuando-sentis-que-ya-es-tarde` | ⬜ sin señal | ⬜ sin señal |
| `como-medis-determina-hacia-donde-vas` | 🟢 17 impr | ⬜ sin señal |
| `dejar-de-necesitar` | 🟢 4 impr | 🟢 6 impr |
| `el-coraje-de-vivir-tu-propio-camino` | 🟢 5 impr | 🔴 no indexada |
| `el-problema-no-era-conectar` | 🟢 4 impr | ⬜ sin señal |
| `hable-con-los-dos-lados` | 🟢 1 impr | ⬜ sin señal |
| `la-marca-es-producto` | 🟢 28 impr | 🟠 canónica ajena |
| `la-reputacion-no-se-guarda-en-ningun-lado` | ⬜ sin señal | 🟢 1 impr |
| `no-le-pidas-respuestas-a-la-ai` | 🟢 22 impr | 🔴 no indexada |
| `para-recibir-primero-tenes-que-dar` | 🟢 59 impr | 🔴 no indexada |
| `quien-me-manda-a-hacer-un-marketplace` | 🟢 6 impr | ⬜ sin señal |
| `todo-es-imposible-hasta-que-salis-y-jugas` | ⬜ sin señal | 🟢 10 impr |
| `un-equipo-no-se-busca` | 🟢 3 impr | ⬜ sin señal |

🟢 tiene impresiones, o sea **está indexada** · 🟠 Google eligió otra canónica ·
🔴 Search Console la reporta rastreada y no indexada · ⬜ sin señal

> ⚠️ **⬜ no quiere decir "no indexada".** Quiere decir que no tiene impresiones y que
> Search Console no la reporta con problema. Una página puede estar perfectamente
> indexada y no aparecer nunca para ninguna consulta. **Confirmarlo requiere
> inspección de URL una por una**, que es manual mientras no haya API
> ([`D-01`](DECISIONES.md#d-01)). No lo afirmo sin medirlo.

**Lo que sí se puede afirmar, y es el hallazgo:**

- **Los 15 posts en inglés están sanos.** Ninguno tiene problema reportado. 12 de 15
  tienen impresiones.
- **5 de los 15 en español tienen problema confirmado** — 3 no indexadas, 2 con
  canónica ajena. **Un tercio del blog en español.**
- **Cero problemas del lado inglés. Los cinco están del lado `/es/`.**

**La causa más barata de descartar, y la única que el repo puede atacar solo:** el
sitemap **no ofrece ninguna URL `/es/`** como `<loc>` propio
([`C1`](ANTIPATRONES.md#c1)). `hreflang` declara que dos URLs son la misma página en
dos idiomas; **no las ofrece para rastreo**.

**La causa de fondo es otra y es una decisión:** los posts están escritos en español y
se sirven iguales en las dos rutas. Para Google eso no es un par de idiomas, es el
mismo texto en dos URLs — y lo está resolviendo por su cuenta. Es
[`D-03`](DECISIONES.md#d-03), y **hasta que se cierre no hay fix correcto**, sólo
pintura sobre el síntoma.

### Notas, lectura y conceptos — nada de eso está indexado

**Y la razón de fondo no es SEO: no está desplegado.**

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://www.matiasvallejos.com/notes    # → 404
curl -s -o /dev/null -w '%{http_code}\n' https://www.matiasvallejos.com/reading  # → 404
```

| Tipo | Cuántos | Producción | Sitemap |
|---|---|---|---|
| Posts | 15 | ✅ 200 | ✅ los 15 |
| **Notas** (hub por libro) | 14 | **404** | ❌ |
| **Conceptos** | **166** | **404** | ❌ |
| Reflexiones | 1 | ✅ 200 | ❌ |
| Case studies | 3 | ✅ 200, 172 impresiones | ❌ |

**Dos cosas distintas, y hay que hacer las dos:**

1. **Desplegar.** Mientras producción sirva `main`, no hay nada que indexar.
2. **Ofrecerlas en el sitemap**, que hoy sólo lleva las 8 rutas estáticas, los 15
   posts y los 3 proyectos.

**Los 166 conceptos necesitan además una decisión** —[`D-08`](DECISIONES.md#d-08),
medida el 2026-12-16—: 120 de los 166 tienen menos de 150 palabras y el más corto
tiene 3. Meterlos todos multiplica el sitio por ocho de una vez.

### Lo que el sitio sirve y el sitemap no ofrece

| Ruta | Estado |
|---|---|
| `/case-study/tegu`, `/case-study/docta-valley`, `/case-study/ai-expense-tracker` | 200, **172 impresiones entre las tres**, fuera del sitemap |
| `/reflexiones` y sus hojas | 200, fuera del sitemap |
| `/notes/*` | fuera del sitemap y **sin desplegar** |
| **`/products`** | **404 con 33 impresiones en posición 5,94** |

Google encontró **41 URLs con impresiones** contra **25 ofrecidas**: llegó a 16 por su
cuenta y a 11 de ellas decidió no indexarlas.

## 3. La página de entidad está vacía

`/about` sirve un placeholder —*"We're working on it"*— y acumula **157 impresiones,
1 clic, posición 10,79**.

> **Corrijo algo que escribí el 2026-12-14.** El audit lo clasificó como un problema de
> título porque midió el largo del `<title>` y **no leyó la página**. El título no es
> el problema: **la página está vacía.** Medir un proxy y deducir la causa es el mismo
> error que [`D1`](ANTIPATRONES.md#d1) describe para los comandos que devuelven vacío.

Es la página que más naturalmente gana el SERP del nombre, y hoy no dice nada.

## 3bis. Cómo te describen los modelos — ✅ arreglado, falta deploy

**El 2026-12-16 los cuatro lugares quedaron alineados** con el posicionamiento que
Matías declaró: **emprendedor, founder de Tegu**, y la identidad larga en
`Person.description`. Verificado contra un build local, en los dos idiomas.

| Dónde | Ahora dice |
|---|---|
| `public/llms.txt:3` | Emprendedor, founder de Tegu |
| `Person.jobTitle` | `Meta.jobTitle` por idioma |
| `Person.description` | la identidad larga, **ahora en el HTML servido** |
| `<title>` | `Matias Vallejos — Emprendedor, founder de Tegu` / `Entrepreneur, founder of Tegu` |

**Sigue `DETECTADO` hasta que producción lo sirva.** Hoy producción sirve `main`.

<details><summary>Cómo estaba antes</summary>

**`public/llms.txt:3` decía "Product Engineer & Co-Founder".** Es el archivo que piden
ChatGPT, Claude y Perplexity antes que nada, y de ahí sale textual la frase con la que
te describen. Matías declaró ese posicionamiento viejo el 2026-12-16: es **builder,
emprendedor, creador y escritor** ([`D-05`](DECISIONES.md#d-05)).

Hoy hay **cuatro lugares con cuatro respuestas**, y el único que está bien es el que
menos pesa para una máquina:

| Dónde | Qué dice | Quién lo lee |
|---|---|---|
| `public/llms.txt:3` | Product Engineer & Co-Founder | **los modelos** |
| `src/lib/schema.ts:27` | Entrepreneur & Founder | Google |
| `app/[locale]/layout.tsx:28` | Entrepreneur & Founder @ Tegu | el SERP |
| El hero | **lo correcto** | la persona que ya llegó |

Ver [`A0bis`](ANTIPATRONES.md#a-llms).

</details>

## 4. Las decisiones — 9 abiertas, 2 cerradas

| | |
|---|---|
| ✅ Cerradas | [`D-07`](DECISIONES.md#d-07) — US es comprador real · [`D-05`](DECISIONES.md#d-05) — **builder, emprendedor, creador, escritor** |
| 🔸 Acotada | [`D-03`](DECISIONES.md#d-03) — el corte entre idiomas no es por idioma, es por tipo de página |
| 🔴 **Las que más bloquean** | [`D-03`](DECISIONES.md#d-03) (el blog `/es/`) · [`D-12`](DECISIONES.md#d-12) (el posicionamiento) |
| ⬜ El resto | D-01, D-02, D-04, D-06, D-08, D-09, D-10, D-11 |

**Mientras D-03 siga abierta, un tercio del blog en español queda como está.**

## 5. Qué sigue

Lo ejecutable sin esperar a nadie, en orden — detalle en [`ROADMAP.md`](ROADMAP.md):

1. **301 de `/products` → `/projects`.** Dos líneas. 33 impresiones en posición 5,94
   yendo a un 404, y un 404 no se recupera republicando.
2. **Los tres `case-study/` al sitemap.** 172 impresiones sin ofrecer.
3. ~~`/es` con su metadata en español~~ — **hecho el 2026-12-16**, falta deploy.
4. **Las 18 descripciones bajo 155.**
5. **Desplegar la rama.** Es lo que habilita notas y lectura: hoy son 404.

Y lo que no es de SEO pero manda: **`/about` escrita**, y **una URL por oferta** — hoy
el pitch existe en la home y no se puede linkear desde LinkedIn, que es el canal real.

## 6. Cómo se actualiza esto

```bash
node scripts/seo-watch.mjs --append   # el trip-wire, y la fila de la semana
```

Después de cada corrida del audit o de un export nuevo, **se reescribe este archivo**.
Las series no: ésas se appendean y no se editan hacia atrás.
