# Glosario

Sólo lo que se usa en estos documentos, y sólo donde el término significa algo
distinto de lo que parece.

## Lo propio del sitio

**Entidad.** Lo que Google cree que es "Matias Vallejos": una persona concreta con un
lugar, un trabajo y unos perfiles, o una cadena de texto. Todo el objetivo #1 es mover
el sitio del segundo caso al primero.

**SERP del nombre.** La página de resultados de la consulta `matias vallejos`. Es la
única consulta que importa de verdad y la única donde el competidor no es otro sitio
de SEO: son LinkedIn, X, GitHub y los otros Vallejos.

**Canibalización.** Dos o más URLs propias compitiendo por la misma consulta. Se mide
con el drilldown de marca: hoy son **diez**. El costo es visible en la diferencia
entre `Pages.csv` y `Chart.csv`.

**Guardia.** Qué atrapa un defecto para que no vuelva. `test` (antes del merge) ·
`trip-wire` (`scripts/seo-watch.mjs`) · **`ninguna`** (vuelve y nadie se entera).
Ordena el audit **por encima** de la severidad: un defecto grave con guardia escrita
no puede volver; uno leve sin guardia sí.

**Invariante.** La afirmación verificable que un antipatrón rompe. Si no se puede
escribir como afirmación que un comando confirma o desmiente, no es un antipatrón: es
una opinión, y no entra al catálogo.

**Ventana obligatoria.** La cantidad de días que **tiene** que cubrir un export para
ser comparable con el anterior. Acá son 12 meses, y el motivo está en
[`../analytics/data/README.md`](../analytics/data/README.md). Dos snapshots con
ventanas distintas no fallan: simplemente la comparación es falsa, y sigue siendo
falsa durante meses.

## Lo de Search Console

**Impresión.** El sitio apareció en una página de resultados que alguien vio. **A
nivel sitio se cuenta una por consulta**; a nivel página, una por URL. De ahí que
`Pages.csv` sume más que `Chart.csv`.

**Posición media.** El promedio de la mejor posición del sitio en cada impresión. Una
posición 3,1 **no** quiere decir "siempre tercero": quiere decir que el promedio da
eso, y puede ser primero la mitad de las veces y quinto la otra mitad.

**Consulta anonimizada.** Google oculta las consultas que hace muy poca gente. No
aparecen en `Queries.csv` y no hay forma de verlas. Acá son el **77%** de las
impresiones.

**"Rastreada: actualmente sin indexar".** Google la visitó y decidió no ponerla en el
índice. No es un error del sitio ni una penalización: es una decisión de Google, y las
causas más baratas de descartar son que la página no aporte nada nuevo o que no esté
ofrecida en el sitemap.

**"Duplicada: Google eligió una canónica distinta de la del usuario".** La página
declara que la canónica es ella misma y Google la ignoró porque encontró otra URL con
el mismo contenido. Es el síntoma, no la causa: la causa es que el contenido se
repite.

## Lo de los datos estructurados

**JSON-LD.** El bloque `<script type="application/ld+json">`. Es lo que Google lee
como declaración de hechos, así que lo que diga tiene que ser verdad y tiene que
coincidir con lo visible.

**`@id`.** El identificador que hace que la `Person` de la home y el `author` de un
post sean **el mismo nodo** en vez de dos personas con el mismo nombre. Acá es
`https://www.matiasvallejos.com/#person`, en `src/lib/schema.ts:9`.

**`sameAs`.** Los perfiles externos que confirman la entidad. Es cómo Google ata el
sitio a X, GitHub y LinkedIn. **Nunca se inventa uno**: si el perfil no existe, el
`sameAs` es una afirmación falsa.

**`alternateName`.** Las otras cadenas con las que se nombra a la misma entidad. Es la
respuesta a que `matias vallejo` —sin la s— tenga 70 impresiones propias.

**Rich result / apariencia enriquecida.** Cuando Google muestra algo más que el
título y el fragmento. El informe que lo cuenta está **vacío** en los 12 meses
medidos.

## Lo del repo

**`hreflang`.** La declaración de que dos URLs son **la misma página en dos idiomas**.
Declara una relación; **no ofrece las URLs para rastreo** — eso lo hace el `<loc>` del
sitemap, y es exactamente la confusión que produjo
[`C1`](ANTIPATRONES.md#c1).

**`x-default`.** Qué versión se le sirve a quien no cae en ningún idioma declarado.
Hoy apunta al inglés.

**Canónica.** La URL que el sitio declara como la buena cuando hay varias con el mismo
contenido. Es una **sugerencia**: Google puede ignorarla, y acá lo hizo en dos URLs.
El código de estado HTTP, en cambio, no es una sugerencia — por eso el canario de 404
mide el status y no el cuerpo.

**Canario.** Una URL fija que se chequea en cada corrida. **Fija a propósito**: un
canario elegido de nuevo cada vez no puede detectar que el de la semana pasada
desapareció.
