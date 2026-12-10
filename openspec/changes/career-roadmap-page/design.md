# Design

## Dónde vive el dato y quién lo edita

`src/data/plan.ts`, a mano, igual que `src/data/now.ts`. No hay CMS, no hay fetch, no
hay Supabase. Es una decisión, no una limitación: el contenido lo escribe Matías una vez
por mes y cualquier capa en el medio solo agrega una excusa para no actualizarlo.

Forma propuesta (el detalle fino se cierra al implementar):

```ts
export type ItemKind = "block" | "principle" | "metric"

export interface RoadmapLink {
  label: string
  /** Ruta interna ("/un-equipo-no-se-busca") o URL absoluta. */
  href: string
}

export interface PastMilestone {
  /** "2021", "Mar 2026" — texto, no Date: algunos hitos no tienen mes. */
  when: string
  title: string
  /** Una línea. Si necesita dos, es un artículo, no un hito. */
  note?: string
  /** Dónde está contado en largo. Puede estar vacío: no todo tiene pieza. */
  links?: RoadmapLink[]
}

/** Un par etiqueta/valor. Sirve para las horas, para los bloques y para las métricas. */
export interface PlanRow {
  label: string
  value: string
  note?: string
}

export interface RoadmapData {
  /** ISO date, "2026-12-10". Es lo que renderiza roadmap-freshness. */
  updatedAt: string
  past: PastMilestone[]
  present: {
    title: string
    /** Horas: diarias, semanales, mensuales. */
    hours: PlanRow[]
    /** Bloques de convergencia: deep work, aplicación, reflexión, iteración. */
    blocks: PlanRow[]
    /** Cadencia del loop, en una línea. */
    loop: string
  }
  future: {
    /** El punto al que converge, en UNA oración. */
    destination: string
    /** Los principios rectores: con qué criterio decide qué entra y qué no. */
    principles: string[]
    /** Cómo se mide: dimensión, métrica, frecuencia. */
    metrics: PlanRow[]
  }
}
```

`past` sale de `Mi historia - Matias Vallejos` (el archivo narrativo del vault) y respeta su
canon: código en 2020, 16 años de fútbol de los 8 a los 24, el empleador no se nombra. Va
como "un retail" o "una plataforma de logística".

`present.hours`, `present.blocks`, `present.loop`, `future.principles` y `future.metrics`
salen todos de `Plan de Convergencia 2026 - 2027`, que ya tiene las cinco cosas escritas:
la distribución de horas, la tabla de bloques de convergencia, el loop de 30 días, los seis
principios rectores y la tabla de métricas de progreso.

`future.destination` sale de `Product Engineer Roadmap`, **y es lo único que sale de ahí**:
una oración con el punto. El resto de esa nota —los 4 trimestres, los libros, los cursos—
no se publica.

## Por qué no hay tipo de ítem, ni estado, ni checkbox

El primer borrador de este design tenía `ItemStatus` con cuatro valores
(`done`/`doing`/`todo`/`dropped`), `RoadmapItem` y `RoadmapQuarter`, para publicar el
roadmap de 12 meses con sus casilleros en el estado real. **Se eliminaron el 2026-12-10**,
cuando se decidió que la página publica el método y no el inventario de brechas (el porqué
está en `proposal.md`, sección "Lo que esta página NO publica").

Sin ítems con estado, no hay nada que tildar, y el modelo se simplifica a tres listas de
pares etiqueta/valor. Si alguna vez se revierte la decisión, los tipos viejos están en el
historial de git de este archivo.

**Lo que sigue prohibido:** ningún campo de porcentaje, ninguna barra de progreso, ningún
"80% completado", y ninguna métrica que no salga de una fuente real.

## Por qué una sola página y no tres

Las tres zonas podrían ser `/path`, `/now` y `/plan`. No lo son por una razón concreta:
el valor de la página es la **continuidad visual** entre lo que ya pasó y lo que falta. La
tesis del artículo es que una carrera es una curva de interés compuesto que parece plana
los primeros tres años. Partirla en tres URLs rompe justamente lo único que la página tiene
para decir que un artículo no puede: que es **la misma línea**.

## i18n

El cromo (títulos de zona, labels de estado, el texto de la fecha, el CTA al artículo) va a
`messages/en.json` y `messages/es.json` bajo la key `Plan`. El contenido —hitos, bloques
del plan, ítems de los trimestres— va en español en `src/data/plan.ts` y se renderiza
igual en los dos locales, que es exactamente lo que ya hacen `press.ts`, `books.ts` y
`now.ts`.

Esto deja la versión `en` de la página con cromo en inglés y contenido en español. **Es
consistente con el resto del sitio** (`/press` y `/books` ya funcionan así) y es la
alternativa barata frente a duplicar y desincronizar. Si alguna vez se decide traducir el
contenido, se hace para los cuatro módulos de datos a la vez, no para este solo.

## Freshness: qué hace la página cuando está vieja

Tres tramos, calculados contra `updatedAt` en tiempo de render:

| Antigüedad | Qué muestra |
|---|---|
| ≤ 45 días | "Actualizado el 10 de diciembre de 2026" |
| 46 a 120 días | lo mismo, más "hace N meses que no se actualiza" |
| > 120 días | lo mismo, más un aviso visible de que el contenido puede no reflejar el estado real |

No hay nada que falle el build por esto. El build no es el lugar: una página que no se
pudo deployar porque el roadmap estaba viejo es peor que la página vieja. El mecanismo
correcto es que lo diga en la cara de quien la lee, que es a su vez el incentivo para
actualizarla.

**Cuidado con el render estático.** La página es un Server Component estático, así que
"hoy" se congela en el momento del build. Un deploy cada tanto la reactualiza sola, pero si
el sitio no se deploya en meses el cartel no avanza. Opciones, a decidir al implementar:
(a) `export const revalidate = 86400` en la ruta, que la recalcula cada 24 h y es
suficiente; (b) calcular el tramo en el cliente. **(a) es la correcta**: es una línea y no
mete JS en el cliente por un cartel.

## Lo que este change deja afuera a propósito

- **`/about` sigue siendo un stub.** Escribirlo es otro change, y es el que debería venir
  después de este.
- **No se toca `now.ts` ni el componente `now`.** Hay solapamiento conceptual entre
  `buildLogs` y la zona "dónde estoy", y es real, pero resolverlo implica rediseñar la home.
  Se deja anotado como deuda, no se mezcla acá.
- **No hay RSS, ni changelog, ni diff entre versiones del roadmap.** Suena bien y nadie lo
  va a leer.
- **No hay datos en vivo.** Nada de pullear GitHub para tildar un casillero solo. El estado
  lo pone un humano, que es lo único que hace que el casillero signifique algo.

## Preguntas abiertas

1. **La entrada de navbar.** ¿`/plan` va en el nav principal o se llega solo desde el
   artículo y la home? Si va al nav, hay que ver que entren todas las entradas a 375px.
2. **Cuántos hitos en la zona de pasado.** La propuesta dice 6 a 8. El riesgo de pasarse es
   que la zona 1 se coma la página y el visitante nunca llegue a la parte que importa, que
   es la de adelante.
3. **Cuántos principios y cuántas métricas entran.** La nota del vault tiene 6 principios y
   5 métricas. Los 11 juntos pueden ser demasiado para la última zona de la página, que es
   donde el lector ya viene largo.
