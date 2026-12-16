# Las trampas

Cada una de éstas produjo una conclusión falsa con cara de confianza, o costó tiempo
real. Están ordenadas por lo caro que sale pisarlas.

---

## 1 · Un resultado vacío no es buena noticia hasta que probás el comando

**Un comando roto devuelve exactamente lo mismo que una buena noticia: nada.**

Es la trampa más cara de todas porque el resultado es indistinguible del éxito, y
nadie re-corre un comando que "ya salió bien".

**La regla:** antes de escribir que una clase está limpia porque un comando no
devolvió nada, **corré ese mismo comando contra algo donde el dato sí está.**

```bash
# control positivo: /reflexiones SÍ publica un BreadcrumbList
curl -s https://www.matiasvallejos.com/reflexiones | grep -c BreadcrumbList   # → 1
# si esto da 0, el roto es tu comando. No midas nada más hasta arreglarlo.
```

Hay un control positivo para cada clase. Algunos:

| Para chequear | Control positivo |
|---|---|
| `BreadcrumbList` | `/reflexiones` → 1 |
| `sameAs` | `/` → 6 URLs |
| `hreflang` | `/` → 3 etiquetas |
| `description` | `/about` → no vacía |

## 2 · Los tres CSV de un export no suman lo mismo

Medido sobre `performance-2026-12-14`:

| Archivo | Clics | Impresiones |
|---|---|---|
| `Chart.csv` | 56 | **1.764** |
| `Pages.csv` | 58 | **2.305** |
| `Queries.csv` | 25 | **530** |

**No es un error y no se reconcilian.** Contestan preguntas distintas:

- **`Chart.csv` es el total del sitio**, y es el único que sostiene la serie. Google
  cuenta **una** impresión por consulta aunque aparezcan varias páginas tuyas.
- **`Pages.csv` suma por URL.** Una consulta donde aparecen tres páginas propias
  cuenta tres veces. **La diferencia de 541 impresiones es la medida de la
  canibalización** — no es un bug, es un hallazgo.
- **`Queries.csv` descarta las anonimizadas.** Cubre el 23% de las impresiones.

**Cuál citás depende de la pregunta, y la respuesta dice de cuál salió.** Un total sin
su archivo al lado es un número que nadie puede verificar.

## 3 · El HTML de Next viene en una sola línea

`grep` devuelve el documento entero. Y peor:

```bash
sed 's/<script[^>]*>.*<\/script>//g'   # ☠️ borra la página entera
```

`.*` es codicioso: se come todo entre el **primer** `<script>` y el **último**. Como
el documento tiene scripts al principio y al final, eso es el documento.

```bash
# la forma que anda
curl -s "$URL" | perl -0777 -pe 's{<script\b[^>]*>.*?</script>}{ }gs; s{<[^>]*>}{ }g; s{\s+}{ }g'
```

## 4 · El payload RSC repite todo

Al final del documento, Next reserializa el `<head>` entero —cada `<meta>`, cada
`<link>`, el JSON-LD— dentro de un `<script>`. **Contar un nodo sin sacar los
`<script>` duplica todo número.**

Pasó midiendo este sitio: el primer barrido de `hreflang` contó las tres etiquetas
reales **más** sus repeticiones en el payload.

**Excepción:** cuando lo que querés **es** el JSON-LD, no saques los `<script>` —
tomá sólo los de `type="application/ld+json"`, que son los reales, y nunca el payload.

## 5 · `hrefLang` lleva mayúscula en el HTML servido

React emite el atributo como `hrefLang`, no `hreflang`.

```bash
curl -s https://www.matiasvallejos.com/es | grep -c 'hreflang='     # → 0  ☠️ falso
curl -s https://www.matiasvallejos.com/es | grep -ci 'hreflang='    # → 3  ✓
```

**Un `grep` sensible a mayúsculas devuelve cero sobre un sitio que los tiene los
tres**, y eso se reporta como "el sitio no declara hreflang", que es lo contrario de
la verdad. Usá `-i` y validá con el control positivo de la trampa 1.

## 6 · El repo no es producción

El checkout tiene una rama de rediseño con rutas nuevas (`/notes`, `/reading`,
`/reflexiones`) y un `redirects()` para `/books`. **Producción sirve `main`** y no
tiene nada de eso: `/notes` devuelve **404** y `/books` devuelve **200**.

**Las dos cosas son ciertas al mismo tiempo**, y confundirlas produce hallazgos
inventados en las dos direcciones: "el sitemap ofrece un redirect" (todavía no) y "la
ruta está rota" (todavía no existe).

**Decí siempre contra qué mediste**, y cuando difieran, **la diferencia es el
hallazgo.**

## 7 · Acá los números son chicos y casi nada es señal

El sitio entero hizo **56 clics en 12 meses**. Las reglas que se aplican sin
excepción:

- Nada se declara mejor ni peor con menos de **21 días** desde el cambio.
- Un porcentaje sobre menos de **30 impresiones** se escribe como fracción cruda
  (`2 de 7`), **nunca** como `28,6%`. Un decimal sobre siete datos miente con cara de
  precisión.
- Las **impresiones y la posición** se mueven antes y con más señal que los clics.
  Para leer un cambio temprano se miran esas dos.
- **Una diferencia de tres clics entre dos meses no es nada.**

## 8 · La posición media no quiere decir "siempre ahí"

Posición 3,1 para `matias vallejos` **no** significa "tercero siempre". Es el promedio
de la mejor posición del sitio en cada impresión, y es compatible con ser primero la
mitad de las veces y quinto la otra mitad.

Por eso **el CTR dice más que la posición**: 6,11% en posición 3,1 para la consulta
del propio nombre es bajo, y esa es la lectura — no "estamos terceros".

## 9 · Un informe de cobertura vacío no es un informe limpio

`Search appearance.csv` con sólo el encabezado **no prueba que el markup esté mal**.
Google no premia a todos los tipos con una apariencia propia, y un sitio con 1.764
impresiones puede no acumular ninguna.

**Es señal para investigar, no veredicto.** El paso siguiente es la Rich Results Test
sobre tres URLs, no tocar el markup.

Y al revés: que las cuatro variantes de host aparezcan en "Página con redirección"
**es correcto y esperable**. Google está reportando que redirigen, que es lo que
tienen que hacer. No es un hallazgo.

## 10 · Nunca gastes una corrida para averiguar cómo se llama un campo

Leé los nombres de las claves de una respuesta que ya tenés. Vale para los CSV —`Top
pages`, no `Page`— y para el JSON de `seo-watch.mjs --json`.
