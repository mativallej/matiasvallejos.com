# Lo próximo

**La lista corta de lo que sigue, para no perderlo entre corridas.** No reemplaza a
[`ROADMAP.md`](ROADMAP.md), que lleva el backlog priorizado con ICE: esto es el
puñado de cosas que están arriba de todo **hoy**.

**Última revisión:** 2026-12-16

---

## 0 · Desplegar la rama

**Es lo único que bloquea todo lo demás.** Producción sirve `main`: 25 URLs en el
sitemap, 9 grupos de `robots.txt` desalineados, `/es` con el `<title>` en inglés, un
placeholder en las tres páginas de proyecto y `/products` devolviendo 404.

**Nada de los 32 commits de esta rama existe hasta que esto salga.** Todo lo que sigue
asume que ya salió.

```bash
gh pr create --fill          # la rama está verde: build, tsc en 0, trip-wire limpio
```

Después del deploy, dos cosas que no son automáticas:

1. **Reenviar el sitemap** en Search Console. Pasó de 25 a 106 URLs.
2. **Pedir inspección de URL** de `/`, `/about` y dos o tres `/es/` de las que estaban
   sin indexar, para acelerar el re-crawl.

---

## 1 · Mirar el sitio a 360px

**Nadie lo hizo todavía.** La auditoría de mobile del 2026-12-16 fue **de código, no
de render**: no hay navegador headless en el entorno y no se instaló uno.

Lo que la auditoría sí descartó: `whitespace-nowrap` sin acotar, anchos fijos de tres
dígitos, grillas que no colapsan, `viewport` ausente y gutters menores a 16px.

Lo que no puede descartar: que algo se vea mal. **Eso no lo reemplaza un `grep`.**

---

## 2 · La service account de Search Console

[`D-01`](DECISIONES.md#d-01-cierre) está cerrada con un **sí**, pero el setup es en la
cuenta de Google de Matías y no lo puede hacer un agente:

1. Google Cloud Console → proyecto nuevo → habilitar **Google Search Console API**.
2. IAM → Service Accounts → crear una → Keys → JSON → bajarlo a
   `~/.secrets/gsc-sa.json`, **fuera del repo** (`.gitignore` ya lo cubre).
3. Search Console → la propiedad → Configuración → Usuarios y permisos → agregar el
   email de la service account con permiso **Restringido**.

Con eso hecho, el script que la consume se escribe en una corrida.

**Mientras tanto hay un solo export**, y por eso ninguna lectura puede decir *"esto
mejoró"* — sólo *"esto está así"*.

---

## 3 · El segundo export, en enero

Es el que convierte una foto en una serie. Se baja con
[`mv-measure-snapshot`](../../.claude/skills/mv-measure-snapshot/SKILL.md), **ventana
de 12 meses**, y hay que bajar los dos: el general y el filtrado por
`matias vallejos`.

**El filtrado no es opcional:** el general dice cuántas impresiones trae el nombre;
sólo el filtrado dice **qué URL se las lleva**, que es el objetivo #1.

---

## 4 · Los primeros tests

**Cero tests en el repo y ningún runner configurado.** Todo el catálogo se apoya en el
trip-wire, que atrapa **después** del deploy; un test atrapa antes del merge.

Los tres que más rinden, en orden:

| Test | Qué ataja |
|---|---|
| Toda ruta bajo `app/[locale]/` devuelve `title` y `description` propios | La clase [`B1`](ANTIPATRONES.md#b1), que puso `/es` en inglés durante meses |
| La primera línea de `llms.txt` contiene el `jobTitle` de `Meta` | La clase [`A0bis`](ANTIPATRONES.md#a-llms): tres archivos, un solo hecho |
| Ninguna `<loc>` del sitemap apunta a una ruta con `noindex` | Que el sitemap ofrezca lo que el sitio esconde |

El primero necesita decidir el runner. `vitest` es lo que usa `tegu-landing`.

---

## 5 · Lo que escribe Matías

No son tareas técnicas y **no las puede hacer un agente**. Son las que mueven la aguja
comercial, y por eso están últimas en esta lista y primeras en importancia.

| | Qué es |
|---|---|
| [`D-10`](DECISIONES.md#d-10) | **Cuál de las tres ofertas manda en la home**, y el texto de cada página de oferta. Las URLs las armo yo; qué dicen, no |
| [`D-11`](DECISIONES.md#d-11) | **Cuánto se cuenta del `0 → 5.020`**: ¿el método entero, o los hitos sin el cómo operativo? |
| [`D-09`](DECISIONES.md#d-09) | Si se mide citación en LLMs. Es manual por construcción: no hay API gratis de ChatGPT ni Perplexity |

---

## 6 · Lo chico que quedó anotado

| | Dónde |
|---|---|
| Los 3 productos no declaran `subtitle`, así que el eyebrow cae en una etiqueta neutra | `src/data/products.ts` |
| 7 `<title>` pasan los 60 caracteres — **son títulos de artículos de Matías**, no se truncan sin que él lo diga | [`B3`](ANTIPATRONES.md#b3) |
| `tegu.ar` publica "3.000+ usuarios" y acá el pitch dice **5.020** | Mismo dato, dos sitios públicos |
| La cadena de 2 saltos desde `http://` + ápex | [`C4`](ANTIPATRONES.md#c4) — se arregla en el host, no en el repo |
| El informe de apariencia en búsqueda está vacío | [`A4`](ANTIPATRONES.md#a4) — verificar con la Rich Results Test antes de tocar markup |
