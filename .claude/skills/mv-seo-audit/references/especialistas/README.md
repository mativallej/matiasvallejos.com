# Los seis especialistas

Cinco están cortados por **fuente** —una por Search Console, una por producción, una
por el repo, una por el cruce entre ellas y una por Vercel—. El sexto está cortado por
**clase de defecto**, y eso es deliberado: una partición por fuente tiene un punto
ciego que ninguna fuente llena, que es **si lo que servimos está bien formado**.

El caso que lo prueba acá: `/es` sirve su `<title>` en inglés. GSC reporta la posición
de esa URL —2,39, la mejor del sitio— y no el idioma de su metadata. Ninguno de los
cinco primeros lo iba a encontrar.

El orquestador los spawnea; devuelven hallazgos y **ninguno escribe nada**.

## Cómo se spawnean

El diseño pedía una definición de agente por especialista, con `tools:` y `maxTurns:`.
**El CLI de skills instala skills, no agentes.** Así que cada especialista es un
archivo de prompt acá, y el orquestador lo spawnea con el subagent type **`Explore`**,
que es read-only por construcción: no tiene `Write` ni `Edit`. El techo de turnos que
el diseño asignaba por agente sobrevive como una línea de presupuesto en cada prompt.

**La garantía que el diseño quería —*el que mide no aplica*— la impone el tipo de
agente, no un campo en un archivo.** Eso es más fuerte: un prompt se puede ignorar,
una herramienta que no existe no se puede usar.

| Especialista | Fuente | Spawn | Presupuesto |
|---|---|---|---|
| `entity` | el grafo JSON-LD ↔ el HTML ↔ la metadata ↔ GSC | **siempre** | 12 turnos |
| `surfaces` | producción + el repo | siempre | 12 turnos |
| `corpus` | el repo: `content/` y `src/data/` | siempre | 8 turnos |
| `antipatterns` | producción + el repo, por clase de defecto | siempre | 15 turnos |
| `search` | `docs/analytics/data/gsc/performance-*/` | sólo con un export | 15 turnos |
| `behavior` | `docs/analytics/data/vercel/` | sólo con un export | 6 turnos |

**`entity` es el que no se saltea nunca**, porque es el único cortado por el objetivo
#1 en vez de por una herramienta.

Cada prompt termina con un bloque **Return**. Esa forma es un contrato: los cruces del
orquestador están escritos contra ella, así que un especialista que devuelve otra cosa
rompe el cruce **en silencio**.

## Lo que ninguno hace

- **Ninguno escribe un hecho sobre Matías.** Si un hallazgo necesita afirmar su rol,
  su nombre legal o un dato biográfico, el hallazgo es *"falta esa decisión"*, con el
  número de `DECISIONES.md`, y nunca el dato.
- **Ninguno lleva su checklist adentro.** `antipatterns` lee las clases de
  `docs/seo/ANTIPATRONES.md`; todos leen los criterios de `docs/seo/DECISIONES.md`.
  Una checklist duplicada en dos archivos se desincroniza, y la copia que vive dentro
  de un prompt es la que nadie actualiza.
- **Ninguno reporta un vacío sin su control positivo.** Ver `trampas.md` §1.
