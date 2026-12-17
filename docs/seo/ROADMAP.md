# Roadmap

Qué se está haciendo, en orden, y qué lo bloquea. **Es el único documento de esta
carpeta que se reescribe entero**: el estado presente de los defectos vive en
[`ANTIPATRONES.md`](ANTIPATRONES.md) y las fotos en [`audit/`](audit/README.md).

**Última revisión:** 2026-12-14 · desde [`audit/audit-2026-12-14.md`](audit/audit-2026-12-14.md)

## Cómo se prioriza

ICE —impacto × confianza × facilidad, 1 a 10 cada uno— y **como máximo 10 ítems
ejecutables por corrida**, agrupados por tipo para que el efecto se pueda medir. Un
ítem bloqueado por una decisión **no se ejecuta aunque puntúe alto**: se ejecuta la
decisión.

> ⚠️ **Nada se declara ✅ ni ❌ antes de los 21 días.** Search Console tiene 2-3 días
> de retraso, el re-crawl tarda, y acá el volumen es tan bajo que una semana floja
> borra cualquier efecto. Ver [`D6`](ANTIPATRONES.md#d6).

---

## Antes que el SEO — el canal de ventas (2026-12-16)

**Esto no es trabajo de SEO y por eso es el que se posterga.** El canal real es
LinkedIn y X: el sitio no adquiere, convierte. Un sitio sin superficie de conversión
no mejora porque rankee mejor. Detalle en [`POSICIONAMIENTO.md`](POSICIONAMIENTO.md).

| # | Trabajo | Bloqueado por | Por qué primero |
|---|---|---|---|
| A | **Una URL por oferta** | [`D-10`](DECISIONES.md#d-10) sólo para la home | El pitch existe en la home y **no tiene URL**: no se puede linkear desde LinkedIn, no puede rankear, no lo puede citar un modelo, no se puede medir |
| B | **`0 → 5.020` como página propia** | [`D-11`](DECISIONES.md#d-11) | Es la prueba, el contenido rankeable y lo citable por un LLM, **todo en una página**. Hoy está enterrada en el scroll de la home |
| C | **Decidir si las empresas tradicionales entran** | [`D-12`](DECISIONES.md#d-12) | Define el posicionamiento entero. Todo lo demás se escribe distinto según la respuesta |
| D | **Prensa, en paralelo** | — | Un competidor directo de Tegu (**Clickie**) está en La Nación con respaldo de Guillermo Rauch. **La prensa compone y no se puede apurar después** |

⚠️ **A y B los escribe Matías, no un agente.** Un agente estructura y publica; la voz
y la experiencia son suyas. Ver la regla de §3 del [`README`](README.md).

---

## Bloqueado por una decisión — esto es lo que más cuesta

Nada de esto se toca hasta que Matías cierre la decisión. **Son los ítems de mayor
impacto del roadmap**, y por eso [`DECISIONES.md`](DECISIONES.md) es lo primero.

| Trabajo | Bloqueado por | Qué desbloquea |
|---|---|---|
| `hreflang-o-separacion` | [`D-03`](DECISIONES.md#d-03) | 8 URLs sin indexar, 2 canónicas ignoradas, los títulos duplicados entre idiomas |
| `person-entity` | [`D-05`](DECISIONES.md#d-05), [`D-06`](DECISIONES.md#d-06) | `alternateName`, `jobTitle`, `ProfilePage` — el objetivo #1 entero |
| `serp-del-nombre` | [`D-04`](DECISIONES.md#d-04) | Las 10 URLs que se pelean el nombre |
| `umbral-de-indexacion` | [`D-08`](DECISIONES.md#d-08) | Las hojas de `/notes` en el sitemap |
| `canonical-host` | [`D-02`](DECISIONES.md#d-02) | La cadena de 2 saltos, y si `www` se queda |
| `ingles-para-us` | [`D-07`](DECISIONES.md#d-07) | Las 360 impresiones de US con 0 clics |
| `aeo-panel` | [`D-09`](DECISIONES.md#d-09) | La medición de citación en LLMs |

---

## Ejecutable ya — no depende de ninguna decisión

En orden de ICE. Todo esto es metadata, sitemap y schema: **nada toca el texto de un
post ni de una reflexión.**

| # | Trabajo | Antipatrón | ICE | Qué cambia |
|---|---|---|---|---|
| 0 | **301 de `/products` a `/projects`** | [`C10`](ANTIPATRONES.md#c10) | 9·10·10 | Dos líneas en `redirects()`. **33 impresiones en posición 5,94 yendo a un 404**, y un 404 no se recupera republicando |
| 1 | **`/es` sirve su metadata en español** | [`B1`](ANTIPATRONES.md#b1) | 10·9·9 | `generateMetadata` de `app/[locale]/page.tsx` devuelve `title` y `description` por idioma. **Es la mejor URL del sitio y muestra inglés** |
| 2 | **Los `case-study/` al sitemap** | [`C2`](ANTIPATRONES.md#c2) | 8·9·9 | 3 URLs con 172 impresiones que el sitemap no ofrece |
| 3 | **18 descripciones bajo 155** | [`B2`](ANTIPATRONES.md#b2) | 7·9·8 | Google deja de elegir él qué mostrar |
| 4 | **`/about` lidera con el nombre** | [`B5`](ANTIPATRONES.md#b5) | 8·7·9 | 157 impresiones a 0,64% de CTR. Rankea y falla en el clic |
| 5 | **`/reflexiones` al sitemap** | [`C2`](ANTIPATRONES.md#c2) | 7·8·9 | Está en producción y Google no la tiene ofrecida |
| 6 | **4 títulos bajo 60** | [`B3`](ANTIPATRONES.md#b3) | 5·9·9 | El sufijo de marca son 19 caracteres fijos |
| 7 | **`dateModified` real** | [`A5`](ANTIPATRONES.md#a5) | 5·8·7 | Del `mtime` o del último commit. **Si no se puede derivar, se omite el campo** |
| 8 | **`robots.txt`: repetir `Disallow` en los grupos nombrados** | [`C5`](ANTIPATRONES.md#c5) | 4·9·10 | 9 grupos con un permiso que nadie otorgó |
| 9 | ~~**`scripts/seo-watch.mjs`**~~ **hecho 2026-12-14** | — | 8·8·6 | Convirtió **9** clases `ninguna` en `trip-wire`. Corre con `node scripts/seo-watch.mjs --append` |
| 10 | **Medir Core Web Vitals** | [`E1`](ANTIPATRONES.md#e1) | 6·9·7 | Hoy es `NO MEDIDO`, y una corrida de Lighthouse son diez minutos |

**El #0 es el único que pierde valor cada día que pasa**, porque la posición de una URL muerta se va diluyendo. **El #9 era el que cambiaba la pendiente, y ya está:** los otros se arreglan una vez; el trip-wire es
lo que hace que no haya que arreglarlos de nuevo en marzo. Lo que falta ahora son los
`test`, que atajan **antes** del merge en vez de después del deploy.

---

## Pendiente de deploy

| Trabajo | Estado |
|---|---|
| `/books` → `/reading` con 301 | **Hecho en la rama de rediseño, sin desplegar.** Producción sirve `main` y `/books` devuelve 200. Cuando se despliegue, `app/sitemap.ts` tiene que dejar de ofrecer `/books` **en el mismo deploy**, o el sitemap va a ofrecer un redirect ([`C3`](ANTIPATRONES.md#c3)) |

---

## Cerrado

Nada todavía — el 2026-12-14 es la línea de base. **Cuando algo se cierre, va acá con
su fecha y el número que lo prueba**, no sólo con el commit. Un cambio sin métrica
posterior no está cerrado: está hecho.
