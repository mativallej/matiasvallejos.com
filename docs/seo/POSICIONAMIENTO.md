# Posicionamiento — el sitio como canal

**Fecha:** 2026-12-16 · **Insumo:** las respuestas de Matías del 2026-12-16 + demanda
medida sobre SERP reales.

Este documento traduce un objetivo de negocio a un objetivo medible. **No cierra
ninguna decisión**: las que las respuestas de Matías cerraron están en
[`DECISIONES.md`](DECISIONES.md), y las que abrieron, también.

---

## 1. Lo que cambió

Hasta el 2026-12-14 el objetivo declarado era uno: **ganar el SERP del nombre**. Ahora
son tres, y los tres tienen dueño comercial:

| | Qué es |
|---|---|
| **Vender advisory** | Growth, y producto / marca / autoridad |
| **Funnel de Tegu** | El sitio personal alimenta a la empresa |
| **Emprendedor destacado** | La entidad, la prensa, el panel |

**Y el canal real es LinkedIn y X.** Eso no es un detalle: **cambia el trabajo del
sitio de adquirir a convertir.**

```
LinkedIn / X  →  alguien se interesa  →  te googlea o clickea  →  cae en el sitio
                                                                        │
                                                   ¿lo convence?  ──────┤
                                                   ¿puede actuar? ──────┘
```

El SEO no trae a esa persona. **El SEO hace tres cosas en este funnel, y las tres
importan:**

1. **Que ganes tu nombre**, para que el que te escuchó y te googlea te encuentre a vos
   y no a otro Vallejos. Hoy estás en **posición 3,1**.
2. **Que poseas frases que compongan**, las pocas que nadie más puede reclamar.
3. **Que te citen los modelos.** `robots.txt` ya deja entrar a GPTBot, ClaudeBot y
   PerplexityBot — media mitad del activo ya está hecha.

---

## 2. La demanda, medida — qué se puede ganar y qué no

**Medido el 2026-12-16 sobre SERP reales, no sobre volúmenes estimados.** Un volumen
estimado por una herramienta no dice contra quién competís; el SERP sí.

### ❌ `emprendedores argentinos` — descartar

La primera página es **prensa y listicles**: La Nación, Forbes Argentina,
serargentino, emprender-facil, negociosyempresa, emprending, inspiracionemprendedor.

**Dos razones para descartarla, y la segunda es la que importa:**

1. Un sitio personal no le gana a La Nación en su propio formato.
2. **La intención está mal.** El que busca "emprendedores argentinos" quiere leer
   historias inspiradoras. **No contrata a nadie.** Rankear ahí sería tráfico que no
   compra.

> ⚠️ **Hallazgo lateral, y es sobre Tegu, no sobre vos.** En esa misma búsqueda
> aparece **Clickie** —"conecta usuarios con plomeros, gasistas y electricistas en
> minutos"— con cobertura de La Nación y respaldo de Guillermo Rauch. Y **Zolvers**.
> Un competidor directo de Tegu está ganando el juego de prensa y entidad en el espacio
> exacto. Eso es un insumo para el objetivo "emprendedor destacado", y es urgente de
> otra manera: **la prensa compone y no se puede comprar después.**

### ❌ `growth`, `crecimiento`, `experto en growth` — descartar

Content farms de SaaS. Mismo problema de intención: el que busca "growth" quiere una
definición, no un advisor.

### ✅ `de 0 a 5.000 usuarios`, `primeros usuarios de un marketplace` — **acá está la apertura**

La primera página de `cómo conseguir los primeros usuarios de un marketplace Argentina`
es: `tiendli`, `roicos`, `march-code`, `stunning.so`, `ingeniomarket`,
`dptiendaonline`. **Blogs de agencia y páginas de herramientas no-code. Ninguno tiene
un caso real atrás.**

Y en `"de 0 a 5000 usuarios" marketplace`, **tu post
`/quien-me-manda-a-hacer-un-marketplace` ya aparece en la primera página**, entre
calculadoras de `momen.app` y posts genéricos de Medium.

> **Ese es el hallazgo del documento.** No hace falta ganar una categoría: hace falta
> ocupar una frase específica que sólo vos podés reclamar, porque **tenés el número y
> la cicatriz**. Nadie más en ese SERP puede escribir "lo hice, sin equipo de growth,
> sin inversión, desde Córdoba".

### ✅ Tu nombre **con contexto** — ya lo ganás

`Matias Vallejos Tegu founder` devuelve, en orden: tu X, tu GitHub, el repo,
Docta Valley, `/about`, `/`, `/press`, `/case-study/tegu`, `/un-equipo-no-se-busca`.

**Con contexto, el SERP es tuyo entero.** El problema es el **nombre desnudo**, donde
competís contra los otros Vallejos y contra tus propios perfiles. Eso es
[`D-04`](DECISIONES.md#d-04) y [`D-06`](DECISIONES.md#d-06).

---

## 3. El cuello de botella no es el ranking

**Corrijo algo que dije antes de mirar bien:** sí hay oferta. La home dice, en inglés:

> *"I took Tegu from 0 to 5,020 users. No growth team, no funding, from Córdoba. What
> are you working on?"*

Con un CTA de `let's talk`. **El pitch existe y es bueno** — es específico, trae el
número y nombra la restricción, que es lo que lo hace creíble.

**Lo que no existe es su URL.**

| Consecuencia | Por qué duele |
|---|---|
| No se puede linkear desde LinkedIn ni X | **Y ese es tu canal real.** Cada post que quiera cerrar tiene que mandar a la home entera |
| No puede rankear | Una línea dentro de la home no compite por ninguna consulta |
| No la puede citar un modelo | Un LLM cita páginas, no párrafos de una home |
| No se puede medir | No hay URL que mirar en Search Console |

**Ese es el trabajo #1, y no es de SEO: es de arquitectura de información.** Una
página por oferta, con su URL, su caso y su forma de actuar.

Y la línea de tiempo de la home —`0 → 100 → 600 → 843 → 2.110 → 3.000 → 5.020`— es el
mejor activo del sitio y hoy está **enterrada en el scroll de la home**, sin URL
propia, sin poder citarse.

---

## 4. Lo que choca y hay que resolver

**Tres compradores que no comparten nada.** Dijiste: founders LatAm o USA early stage,
founders seed+, y empresas tradicionales que quieran digitalizarse.

| | Idioma | Qué busca | Qué lo convence |
|---|---|---|---|
| Founder early stage LatAm | español | cómo conseguir los primeros usuarios | que lo hayas hecho sin plata |
| Founder early stage USA | inglés | lo mismo, otro vocabulario | lo mismo |
| Founder seed+ | español | métricas, retención, liquidez | que hables de números, no de motivación |
| **Empresa tradicional** | **español** | **"quiero digitalizarme"** | **que seas confiable, no que seas rápido** |

**Los tres primeros son el mismo relato en dos idiomas. El cuarto es otro negocio.**
Una empresa tradicional de Córdoba y un founder early stage de San Francisco no
comparten consulta, ni idioma, ni prueba, ni precio. Meter a los cuatro en la misma
home es lo que hace que no convierta ninguno.

**Eso no lo decido yo** — está abierto como [`D-12`](DECISIONES.md#d-12).

---

## 5. El orden que se desprende

> **Oferta con URL → prueba citable → nombre → frases largas.**
> Y la prensa corre en paralelo, porque es la única que no se puede apurar después.

| | Trabajo | Por qué en este lugar |
|---|---|---|
| **1** | Una URL por oferta | Sin esto, LinkedIn y X —tu canal real— no tienen a dónde mandar |
| **2** | `0 → 5.020` como página propia, con el cómo | Es la prueba, el contenido rankeable y lo que un LLM puede citar. **Las tres cosas, una sola página** |
| **3** | El SERP del nombre | Para que el que te escuchó y te googlea cierre |
| **4** | Las frases largas en los dos idiomas | Compone solo, y es lo único que trae gente que no te conocía |

**El SEO entra en el 3 y el 4.** El 1 y el 2 son de producto y de escritura, y son los
que mueven la aguja comercial. Decirlo al revés sería venderte trabajo que no es el
que necesitás.

---

## 6. Lo que no se midió

| | Por qué |
|---|---|
| Volumen de búsqueda de las frases largas | No hay herramienta de keywords conectada. **Se midió el SERP, que dice contra quién competís; no el volumen, que diría cuánta gente busca** |
| Si las 120 impresiones no-marca de `/case-study/tegu`, `/projects/docta-valley`, `/la-marca-es-producto` y `/building-in-public-open-source` son de este espacio | **Google anonimiza el 77% de las consultas.** No se va a saber nunca de cuáles vienen |
| Cuánto de tu tráfico real viene de LinkedIn y X | `@vercel/analytics` emite y **ningún export bajó al repo** |
| Si Clickie o Zolvers te superan en consultas de Tegu | Haría falta el drilldown de marca de `tegu.ar`, que vive en el otro repo |

---

## 7. Lo que el Brain cambia — 2026-12-16

Matías abrió su vault de Obsidian (`brain-mativallej`, 1.601 notas). Lo que sigue
sale de ahí. **Nada del contenido privado de ese vault se copia a este repo** — ver
§8.

### 7.1 · La marca ya está definida, y no dice "canal de ventas"

`Personal Brand/Brand Identity/Foundations/Personal Brand.md` fija el posicionamiento
y **contradice en parte el encuadre de este documento**:

| | Lo que dice el Brain |
|---|---|
| **Posicionamiento** | *"Builder-founder argentino que shipea antes de teorizar"* |
| **Métrica de éxito** | **respeto y confianza → oportunidades.** No followers, no views |
| **Lo que NO es** | coach motivacional · thought leader genérico de AI · influencer de productividad · *"expert in everything"* |
| **Audiencia** | founders técnicos · autodidactas · quien recién empieza en IT · builders argentinos/LATAM |

**Dos choques que hay que resolver, no esconder:**

**1. "Vender sin vender".** El Brain es explícito: *"la marca personal es el canal de
distribución de Tegu, pero nunca lo pitchea… el momento que lo pitcheás, lo perdés"*,
y *"cerrar con propósito, no con CTA"*.

**Eso tensiona la propuesta de "una URL por oferta" de §3.** La resolución que propongo
—y es una hipótesis, no una decisión— es que **la regla es de canal, no de sitio**: en
LinkedIn y X no se pitchea porque ahí la gente no pidió nada; **en una URL que alguien
abrió a propósito, sí**, porque ya levantó la mano. Si Matías no compra esa distinción,
entonces las URLs de oferta no son páginas de venta sino páginas de caso, y el CTA se
cae. **Es su llamada, no mía.**

**2. La audiencia declarada en el Brain no incluye empresas tradicionales.** Dice
founders técnicos, autodidactas, gente que empieza en IT y builders LATAM. La respuesta
del 2026-12-16 sí las incluía. Ver [`D-12`](DECISIONES.md#d-12), que ahora tiene
evidencia.

### 7.2 · La prueba profesional existe y no está en el sitio

`Material/Outline de mi historia.md` tiene once capítulos. El **Cap. 6 — "La identidad
nueva"** está marcado como *"el capítulo más desaprovechado de todos"* y es,
textualmente, *"el único que le habla a su audiencia real —devs y autodidactas— con
escenas propias en vez de tesis"*.

Contiene exactamente lo que una página de advisory necesita como prueba, y **nada de
eso está publicado en el sitio**: las horas de aprendizaje registradas, el CV que no
contestaron y que después usaron de ejemplo, el template que bajó el setup de cada
proyecto de 15 días a medio día, la arquitectura de ~3.000 envíos diarios con 0,7% de
error que aguantó el Hot Sale.

> **El relato de fútbol está quemado y el profesional está sin estrenar.** El Brain lo
> dice con números propios: el beat de los 16 años salió diez veces entre julio y
> noviembre; el Cap. 6 tiene cinco premisas y **cero piezas**.

**Esto cambia el orden de §5:** el paso 2 no es sólo contar el `0 → 5.020`. Es contar
el Cap. 6, que es el que convierte a un comprador de advisory — porque prueba criterio
técnico, no sólo tracción de un marketplace.

⚠️ **Lo escribe Matías.** Un agente no escribe esto: es su voz, su experiencia y su
material. Lo máximo que puede hacer es estructurarlo después.

### 7.3 · Una regla del Brain que el sitio ya cumple sin saberlo

*"El orden no es negociable en un solo punto: la filosofía va después de la historia.
Medido dos veces — el manifiesto solo midió 943 y 989 views con 0 follows; la misma
idea después de la escena, 37.502 y 103 follows."*

**Eso aplica igual a una página.** Una página de oferta que abre con filosofía y cierra
con el caso está al revés. Abre con la escena o el número; el significado va después.
Coincide, además, con la nota de AEO del propio vault —*answer-first*, la respuesta en
la primera oración— que es lo que hace a un pasaje citable por un modelo.

### 7.4 · La cronología canónica y el sitio no coinciden

El Brain fijó la cronología el 2026-11-06 y la declara cerrada: **2018** empieza la
carrera, **2020** la primera línea de código, **noviembre de 2021** la ruleta en C#.

`content/blog/un-equipo-no-se-busca.md:83` dice *"desde 2018, en paralelo, mientras
jugaba, ya programaba"*. `content/blog/todo-es-imposible-hasta-que-salis-y-jugas.md:49`
dice 2020 y está bien.

**Dos posts propios se contradicen, y el Brain ya tenía anotada cuál corregir.**

⛔ **No lo toqué.** La regla de este repo es que un agente no edita el texto de un
post. Queda reportado.

---

## 8. El límite de privacidad — leído, no copiado

El vault tiene material marcado explícitamente como privado. **Lo leí porque Matías me
lo indicó. No va a este repo, que es público en GitHub**, y por eso en §7 no hay ni una
cita de ese material: sólo las conclusiones que afectan al sitio.

La regla que se agrega al sistema, y es más amplia que la que ya estaba:

> **Un agente no publica un hecho sobre Matías que no esté confirmado — y tampoco
> publica un hecho sobre un tercero, aunque Matías lo haya escrito en su vault.**
> Consentimiento propio y consentimiento ajeno son dos permisos distintos, y el
> segundo no lo puede dar él solo.

**Y eso incluye a estos documentos.** Una pregunta abierta sobre si un tercero
consintió algo no se escribe en un repo público que ese tercero puede leer: se le
plantea a Matías y la resuelve él. Si de ahí sale un cambio en el sitio, el cambio se
escribe; la duda, no.
