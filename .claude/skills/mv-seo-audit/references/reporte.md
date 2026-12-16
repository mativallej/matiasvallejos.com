# El reporte

Estructura fija, para que dos auditorías con meses de diferencia se puedan comparar
sin traducir una a la otra. El archivo va a `docs/seo/audit/audit-<YYYY-MM-DD>.md`,
**en minúscula**.

**Un audit es inmutable.** Uno nuevo es un archivo nuevo, nunca una edición del
viejo. El estado presente de cada defecto vive en `docs/seo/ANTIPATRONES.md`, que es
el único de los dos que se edita.

---

## Severidad, no un puntaje de salud

Un solo número de 0 a 100 esconde que un hallazgo de entidad y uno de higiene no son
comparables. Cuatro severidades, cada una con su plazo:

| | Qué es | Plazo |
|---|---|---|
| **S0** | **Entidad y credibilidad** — donde publicar **más** empeora las cosas | Ahora |
| **S1** | Una oportunidad medible perdida | Esta semana |
| **S2** | Higiene barata y cierta | Este mes |
| **S3** | Un techo, no un piso | Backlog |

**S0 acá tiene un significado específico.** No es "grave": es *el sitio está diciendo
algo incoherente o falso sobre la persona*. Dos `jobTitle` distintos es S0. Dieciocho
descripciones largas, no.

## Y cada hallazgo lleva su guardia

La severidad dice cuánto cuesta **ahora**. La guardia dice **si puede volver**.

| `Guardia` | Qué significa |
|---|---|
| `test` | Lo atrapa antes del merge. **No puede volver** |
| `trip-wire` | Lo atrapa `scripts/seo-watch.mjs`. Puede volver, por una semana como mucho |
| **`ninguna`** | No lo atrapa nada. Vuelve y nadie se entera hasta el próximo audit |

**La regla de orden, y pisa a la severidad:** un hallazgo **grave con guardia escrita
va debajo de uno leve sin guardia**. El primero está acotado — se vuelve a encontrar
por construcción. El segundo depende de que alguien se acuerde, y eso es exactamente
lo que no pasa.

Ordenar sólo por severidad pone los problemas ya resueltos arriba de la página.
**Escribí el criterio debajo de la tabla** para que el orden no se lea como un error.

Un hallazgo con la columna `Guardia` vacía es un hallazgo incompleto. Cuando un
especialista no la trajo, el valor es **`ninguna`** — nunca en blanco.

## Y cada hallazgo dice si está bloqueado

Columna propia. **Un hallazgo bloqueado por una decisión abierta se reporta igual**,
con la decisión nombrada y linkeada. Lo que no se hace es resolverlo.

Esto es lo que separa esta skill de una que "arregla SEO": hay hallazgos cuyo fix
correcto **no se puede saber** sin una respuesta de Matías, y reportarlos como
pendientes técnicos es mentir sobre quién tiene la pelota.

---

## El esqueleto

````markdown
# Auditoría de SEO y entidad — matiasvallejos.com

**Fecha:** YYYY-MM-DD
**Medido contra:** `https://www.matiasvallejos.com` en vivo (sirve `<rama>`) · el repo en `<rama>`
**Ejes:** entidad · superficies · búsqueda · antipatrones · corpus · comportamiento
**Fuentes disponibles:** GSC (export `performance-YYYY-MM-DD`, N días) ✓/✗ · marca ✓/✗ ·
producción ✓ · repo ✓ · catálogo `ANTIPATRONES.md` ✓/✗ · Vercel ✓/✗ · AEO ✓/✗
**Método:** <cómo>. Cada hallazgo trae el comando que lo reproduce.

> Este documento es inmutable. Es una foto del <fecha>.

> ⚠️ <si no hay serie: decilo acá, en el encabezado, no enterrado en §5>

## 1. El hallazgo, en una frase

<Una sola frase. Con su número adentro. Si no entra en una frase, todavía no lo entendiste.>

## 2. Tabla de severidad

Orden: **primero lo que no tiene guardia.**

| # | Sev | Hallazgo | Clase | Guardia | Bloqueado por |
|---|---|---|---|---|---|

## S0 · <título>
### <n>. <hallazgo>
<evidencia, y después el comando que lo reproduce en un bloque, con su salida real como comentario>

## S1 · … ## S2 · … ## S3 · …

## 3. Lo que está bien
## 4. El corpus real, medido
## 5. Lo que no se midió, y por qué
## 6. Anexo — re-correr todo
````

---

## Las dos secciones que no son opcionales

**"Lo que está bien"** — un reporte que sólo trae malas noticias deja de leerse. Y es
además el único lugar donde queda registrado un fix que entró: si ningún audit lo
dice, la serie parece que nunca mejoró nada.

Acá tiene una segunda función: **es el inventario de lo que no hay que romper.** Los
`@id` estables del schema, el canario de 404 en verde, los `sameAs` reales. Un
"arreglo" que los pise es una regresión, y nadie la va a ver venir si nunca se
escribió que estaban bien.

**"Lo que no se midió, y por qué"** — sin esto, una ausencia de datos se lee como
datos. Separá las dos razones, porque tienen arreglos distintos:

- **Sin acceso** — *"Search Console no tiene API gratis, así que el export tiene 12
  días."* Alguien puede arreglarlo.
- **Estructuralmente imposible** — *"Google anonimiza el 77% de las consultas: esa
  cola no se va a ver nunca."* Nadie puede arreglarlo, y **cambia lo que está
  permitido afirmar.**

---

## Las reglas que el reporte mismo obedece

- **Un número que no se midió no aparece.** "No medido" es una salida válida. Es la
  misma regla del sitio — *números reales o nada*.
- **Ningún hecho sobre Matías que no esté en el sitio o en `DECISIONES.md`.** Si un
  hallazgo necesita uno, el hallazgo es "falta esa decisión", no el dato inventado.
- **Cada hallazgo trae el comando que lo reproduce**, en un bloque, con su salida real
  como comentario. Un hallazgo que nadie puede re-correr es una opinión.
- **Decí de qué archivo salió cada total.** `Chart.csv`, `Pages.csv` y `Queries.csv`
  no suman lo mismo y los tres son correctos.
- **Cada hallazgo declara su guardia**, y `ninguna` es un valor, no un blanco.
- **Compará contra `docs/seo/measure/`**, no contra nada. Un número sin predecesor es
  una lectura, no una medición — y si no hay predecesor, **decilo en el encabezado**.
- **Nada se declara mejor ni peor con menos de 21 días.** Ver `trampas.md` §7.
- **Un porcentaje sobre menos de 30 impresiones se escribe como fracción cruda.**
- **Español, voseo rioplatense. Formato numérico AR** — "6,11%", "1.764 impresiones",
  "posición 3,1". Sin emoji.
