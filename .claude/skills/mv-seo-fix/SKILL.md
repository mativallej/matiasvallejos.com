---
name: mv-seo-fix
description: "Apply the mechanical findings of an SEO audit to matiasvallejos.com — titles, descriptions, sitemap entries, redirects, JSON-LD fields, internal links, robots groups — on a branch, one commit per logical change, with lint + typecheck + build after each group and the trip-wire re-run before opening the PR. It never touches the text of a post or a reflexión, never invents a fact about Matías, and never executes a finding blocked by an open decision in docs/seo/DECISIONES.md. Triggers on: 'arreglá los hallazgos', 'aplicá el audit', 'arreglá las descriptions', 'sumá X al sitemap', 'poné el 301'. Runs on request only — never scheduled."
version: 1.0.0
---

# mv-seo-fix

La mitad que escribe. `mv-seo-audit` mide y clasifica; esto aplica.

> **La regla que separa las dos, y vale más que cualquier otra: el que mide no
> aplica.** Una skill que mide y aplica en la misma corrida no tiene cómo reportar que
> su propio cambio empeoró algo. Por eso `audit` es read-only y puede correr agendada,
> y **esto corre a pedido y nunca en un timer.**

---

## Lo que no hace

- **No toca el texto de un post ni de una reflexión.** Nunca, por ningún motivo, ni
  "mejorándolo". Metadata, schema, `alt` y enlaces internos **alrededor** del
  contenido: sí. El contenido: no.
- **No inventa un hecho sobre Matías.** Ni un `jobTitle`, ni un `alternateName`, ni un
  nombre legal, ni una fecha, ni un `sameAs`, ni una cifra. Si el dato no está en el
  sitio o en `docs/seo/DECISIONES.md`, **el trabajo no es ejecutable**.
- **No ejecuta un hallazgo bloqueado por una decisión abierta.** Ver §1.
- **No borra una URL.** Ver §3.
- **No mide si funcionó.** Eso es el próximo `audit`, a los 21 días.

---

## 1 · Leé el bloqueo antes de leer el hallazgo

`docs/seo/ROADMAP.md` tiene dos tablas, y **la primera no es trabajo**: es la lista de
lo que está bloqueado por una decisión de `docs/seo/DECISIONES.md`.

**Un ítem bloqueado no se ejecuta aunque sea técnicamente obvio.** Al 2026-12-14 las
nueve decisiones están abiertas, y eso saca de la mesa los hallazgos de más impacto:

| No ejecutable | Por qué |
|---|---|
| Arreglar los títulos duplicados entre `/x` y `/es/x` | **D-03** — hasta que no se decida si el español es traducción o contenido propio, **no hay fix correcto**, sólo pintura sobre el síntoma |
| Escribir `alternateName` | **D-06** — qué cadenas van es un dato sobre una persona real |
| Elegir el `jobTitle` | **D-05** — es cómo se presenta una persona |
| Poner `ProfilePage` en una URL | **D-04** — depende de cuál tiene que ganar el SERP del nombre |
| Sumar las hojas de `/notes` al sitemap | **D-08** — falta el umbral |

**Si un ítem bloqueado es claramente el de más valor, decilo y pará.** La salida
correcta es un mensaje que nombra la decisión, no un cambio que la adivina.

---

## 2 · Cómo se trabaja

```bash
git checkout -b seo/<YYYY-MM-DD>
```

**Un commit por cambio lógico**, con la hipótesis adentro del mensaje:

```
seo(sitemap): sumar los tres case-study — hipótesis: 172 impresiones sin ofrecer
seo(metadata): descriptions bajo 155 en los 18 posts que pasaban el corte
seo(redirects): 301 de /products a /projects — 33 impresiones iban a un 404
```

**Agrupá los cambios del mismo tipo en un commit.** No por prolijidad: porque a los 21
días hay que poder leer si **ese tipo** de cambio movió algo, y dieciocho commits de
una description cada uno hacen esa lectura imposible.

Después de cada grupo:

```bash
npm run lint
npx tsc --noEmit        # next.config.mjs tiene ignoreBuildErrors: true — el build NO tipa
npm run build
```

**Si algo falla, arreglalo o revertí ese grupo. Nunca dejes la rama rota.**

---

## 3 · Las reglas duras de este repo

**Una URL no se borra: se redirige.** `noindex` es reversible y conserva los enlaces
internos; un 404 tira la posición y **no vuelve cuando republicás**. El precedente a
copiar está en `next.config.mjs`:

```js
async redirects() {
  return [
    { source: "/books", destination: "/reading", permanent: true },
    { source: "/es/books", destination: "/es/reading", permanent: true },
  ]
}
```

**Y las dos mitades van juntas.** Un 301 nuevo y la salida de esa URL de
`app/sitemap.ts` **van en el mismo commit**: el sitemap no puede ofrecer una `<loc>`
que redirige.

**Números reales o nada.** Ninguna cifra entra al HTML ni al JSON-LD si no sale de una
fuente verificable. Si no hay dato, **se omite el campo** — no se pone 0, no se
estima. Aplica al markup igual que al texto visible, porque Google lee los dos.

**Si un campo no se puede derivar, no se escribe.** `dateModified` sale del `mtime` o
del último commit que tocó el archivo; si ninguno sirve, **el campo se omite**, no se
inventa una fecha.

**Toda ruta bajo `app/[locale]/` devuelve `title` y `description` propios** desde su
`generateMetadata`. Una que devuelve sólo `alternates` hereda el estático del layout,
que está en inglés — es el defecto `B1` y es cómo se produjo.

---

## 4 · Validá antes de abrir el PR

```bash
node scripts/seo-watch.mjs            # el trip-wire, contra producción
node scripts/seo-watch.mjs --base http://localhost:3000   # contra el build local
```

**Compará contra la línea de base.** Si el trip-wire rompe una invariante que antes
pasaba, **el cambio es el sospechoso**, no el script.

Validá el JSON-LD **servido**, no la función que lo genera:

```bash
curl -s http://localhost:3000/ \
  | perl -0777 -ne 'print "$1\n" while m{<script type="application/ld\+json">(.*?)</script>}gs' \
  | python3 -c 'import sys,json; [json.loads(l) for l in sys.stdin if l.strip()]; print("JSON válido")'
```

Y que no haya propiedades inventadas: **cada campo tiene que existir en schema.org y
corresponder a algo visible o verificable.**

---

## 5 · Qué se puede mergear solo y qué no

**Merge directo permitido sólo si las cuatro:**

1. `lint`, `tsc --noEmit` y `build` en verde.
2. El trip-wire sin invariantes nuevas rotas.
3. **Todos los cambios son técnicos**: titles, descriptions, sitemap, robots,
   redirects, schema, hreflang, `alt`, enlaces internos, performance.
4. **Ninguno toca texto visible escrito por Matías.**

**Todo lo demás abre PR y se queda sin mergear:** contenido nuevo, cambios de copy
visible, cambios de URL, cualquier cosa que toque una decisión abierta.

---

## 6 · Después

Escribí en `docs/seo/ROADMAP.md` qué se hizo, con la fecha y la hipótesis. **Un ítem
no pasa a "Cerrado" por estar hecho**: pasa cuando hay un número posterior que lo
confirma, y eso son 21 días como mínimo.

**Actualizá el estado de la clase en `docs/seo/ANTIPATRONES.md`** — es el único
documento de los tres que se edita. `DETECTADO` → `LIMPIO` sólo con la medición al
lado, y **sólo cuando producción lo sirve**: un fix mergeado y no desplegado sigue
`DETECTADO`.

**No edites el audit.** Es inmutable: si algo cambió, lo dice el próximo.

---

## Errores, decididos de antemano

| Escenario | Acción |
|---|---|
| El hallazgo está bloqueado por una decisión | **No lo ejecutes.** Nombrá la decisión y pará |
| El hallazgo pide afirmar un dato sobre Matías que no está | **Pará.** Va a `DECISIONES.md` como decisión abierta |
| El fix requiere tocar el texto de un post | **No.** Reportalo como propuesta, en el PR, sin aplicar |
| `tsc --noEmit` falla y el build pasa | **Es un error.** El build ignora tipos a propósito (`next.config.mjs`) |
| El trip-wire rompe algo que antes pasaba | **Revertí ese grupo.** El cambio es el sospechoso |
| Hay que borrar una URL | **301, siempre**, y sacarla del sitemap en el mismo commit |
| Un campo no se puede derivar de ninguna fuente | **Omitilo.** No inventes el valor |
| Producción falla después del merge | **Revertí el merge inmediatamente** |
