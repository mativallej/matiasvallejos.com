---
name: mv-measure-snapshot
description: "Receive a raw Search Console or Vercel export into the matiasvallejos.com repo, validate its mandatory window BEFORE anything else — GSC 12 months, Vercel 30 days — file it under docs/analytics/data/<source>/<type>-<date>/, and refresh the monthly series. Refuses an export taken with the wrong window, because two snapshots of one source with different windows cannot be compared and nothing fails when they are. Stores raw data raw. Triggers on: 'guardá el export', 'bajé el export de Search Console', 'actualizá la serie', 'archivá el snapshot', a new zip appearing in ~/Downloads named matiasvallejos.com-*. It receives and files; it never interprets — reading what a number means is mv-seo-audit."
version: 1.0.0
---

# mv-measure-snapshot

El 2026-12-14 bajaron seis exports de Search Console de este sitio. Era el primer dato
que el proyecto tenía: hasta ese día no se podía decir *"esto empeoró"* porque no
había contra qué.

**Ese es exactamente el valor que esta skill protege.** Un export no vale por lo que
dice: vale por ser **comparable con el siguiente**. Y lo que rompe esa comparación no
es un error ruidoso — es una ventana distinta, que se guarda igual de bien y hace
falsa toda comparación durante meses sin que nada falle.

---

## Lo que no es

- **No interpreta.** Recibe y archiva. Qué *significa* un número es `mv-seo-audit`. El
  dato crudo no opina, exactamente para que siga valiendo cuando cambie el criterio
  para leerlo.
- **No limpia los datos.** Crudo se guarda crudo — ver §2.
- **No captura.** La arranca siempre una persona: no hay API.
- **Nunca toca `src/` ni `app/`.**

---

## 1 · Validá la ventana — **antes** que nada

Es el paso más valioso y el menos obvio.

| Fuente | Ventana obligatoria | Dónde se declara |
|---|---|---|
| **GSC Performance** | **Últimos 12 meses** | `Filters.csv` → `Date,Last 12 months` |
| **GSC Coverage / Video** | la del drilldown | `Metadata.csv` → `Issue` |
| **Vercel** | **30 días** | el selector del panel |

```bash
cat <snapshot>/Filters.csv
# Filter,Value
# Search type,Web (text-based)
# Date,Last 12 months          ← si dice otra cosa, el export se rehace
```

**Si dice cualquier otra cosa, no lo guardes.** Decí qué ventana tiene, cuál necesita,
y pedilo de nuevo. Dos snapshots de la misma fuente con ventanas distintas **no se
pueden comparar por totales**, y **nada falla cuando lo hacés** — la comparación
simplemente es falsa, y se queda falsa.

> **¿Por qué 12 meses y no 6, como en otros proyectos?** Porque acá el volumen es
> bajo: 1.764 impresiones en 213 días. A 28 días una semana floja mueve el total un
> 40% y toda lectura es ruido. **La ventana se deriva del volumen propio, no se copia
> de otro repo**, y el razonamiento está en
> `docs/analytics/data/README.md`. Si el sitio llega a un mes de cinco cifras, esto se
> revisa en `docs/seo/DECISIONES.md`, no acá.

**Los drilldowns de cobertura no traen `Filters.csv`**: traen `Metadata.csv` con el
`Issue` adentro. Ese issue es lo único que distingue una carpeta de otra, así que
**tiene que estar en el nombre de la carpeta** — si no, tres carpetas de
`Chart.csv` + `Table.csv` son indistinguibles.

### El drilldown de marca no es opcional

**Si bajaron el export general y no el filtrado por `matias vallejos`, pedilo.** El
general dice cuántas impresiones trae el nombre; **sólo el filtrado dice qué URL se
las lleva**, que es el objetivo #1 del sitio.

Archivá el general igual, y **decí en voz alta que el objetivo #1 queda sin medir esta
vuelta.**

---

## 2 · Guardá crudo lo crudo

**No se edita, no se renombra, no se recorta.** `Pages.csv`, `Chart.csv`, `Table.csv`
y `Filters.csv` están referenciados por nombre en las skills, en los especialistas y
en los audits.

Si bajó un `.zip`, descomprimilo y **borrá el zip**.

Y lo más importante: **un dato que llega ya procesado no se puede reprocesar cuando
cambia el criterio, y el criterio cambia.** Las notas sobre cómo leerlo viajan con el
snapshot; la corrección **no entra al archivo**.

### La nota que viaja con un snapshot de GSC

Si el export trae algo que la próxima lectura necesita saber, va en un `README.md`
adentro de la carpeta, no en el CSV:

- Qué ventana tiene, si no es la obligatoria y se guardó igual por decisión explícita.
- Si hay dos exports de la misma fuente el mismo día, **cuál se quedó y por qué.**
- Si la propiedad es de dominio o de prefijo de URL.

🔐 **No hay PII en estos exports** —son URLs y consultas agregadas— pero si alguna vez
un export trae una consulta con un nombre propio o un mail, **se va antes de
commitear**.

---

## 3 · Dónde va

```
docs/analytics/data/<fuente>/<tipo>-<descripción>-YYYY-MM-DD/
```

Todo en minúscula. Fuentes: `gsc/`, `vercel/`.

| Tipo | Carpeta |
|---|---|
| Rendimiento, sin filtrar | `gsc/performance-<fecha>/` |
| Rendimiento, filtrado al nombre | `gsc/performance-branded-<fecha>/` |
| Indexación, un issue | `gsc/coverage-<issue-en-kebab>-<fecha>/` |
| Video, un issue | `gsc/video-<issue-en-kebab>-<fecha>/` |
| Vercel | `vercel/analytics-last-30-days-<fecha>/` |

**La fecha es la del export, no la del archivado.**

---

## 4 · Actualizá la serie

La serie mensual vive en `docs/seo/measure/monthly-seo.md` y **se recalcula de
`Chart.csv`**, nunca a mano:

```bash
python3 - <<'PY'
import csv
from collections import defaultdict
r = list(csv.DictReader(open('docs/analytics/data/gsc/performance-<fecha>/Chart.csv',
                             encoding='utf-8-sig')))     # ← utf-8-sig, por el BOM
m = defaultdict(lambda: [0, 0, 0.0, 0])
for x in r:
    k = x['Date'][:7]
    c, i = int(x['Clicks'] or 0), int(x['Impressions'] or 0)
    m[k][0] += c; m[k][1] += i
    if x['Position']:                      # hay días sin posición
        m[k][2] += float(x['Position']) * i; m[k][3] += i
for k in sorted(m):
    c, i, pw, pi = m[k]
    print(f"| {k} | {c} | {i} | {c/i*100:.2f}% | {pw/pi:.2f} |" if i else f"| {k} | 0 | 0 | — | — |")
PY
```

**La posición se pondera por impresiones**, nunca es promedio de promedios.

**Un snapshot más nuevo pisa al viejo donde se superponen, y eso es correcto**: Google
reprocesa los días recientes durante casi una semana.

⚠️ **Marcá los meses parciales.** El primero y el último de un export casi siempre lo
son, y **un mes parcial nunca se compara contra meses enteros.**

⚠️ **Si la serie recalculada sale distinta de la commiteada, reportá la diferencia
antes de escribir.** El reprocesamiento de Google explica movimientos chicos en los
días recientes; **un mes entero cambiando, no.**

---

## 5 · La regla de la serie, que no es de esta skill pero la rompe esta skill

> ⛔ **No se editan las filas viejas de `docs/seo/measure/`.** Si un número estuvo mal,
> va una fila nueva con la corrección y una nota.

Una serie editada hacia atrás **no se puede distinguir de una que siempre fue así**.
El historial de git es el artefacto.

La única excepción es la tabla derivada de `Chart.csv` en `monthly-seo.md`, que **es
derivada y se regenera entera**. La tabla de marca y las del watch semanal, no.

---

## 6 · Rotación

`docs/analytics/data/` guarda **todos** los snapshots de GSC, no sólo el más nuevo.
Son unos pocos KB cada uno y **son la única copia que va a existir**: Search Console
guarda 16 meses y después borra.

Esto es distinto de proyectos grandes, que rotan porque el crudo pesa. **Acá no pesa y
el histórico es el activo.** Si algún día pesa, se archiva — no se borra.

---

## Errores, decididos de antemano

| Escenario | Acción |
|---|---|
| `Filters.csv` dice una ventana distinta de 12 meses | **No lo guardes.** Decí cuál tiene, pedilo de nuevo |
| No hay `Filters.csv` | La ventana no se puede verificar, que es lo mismo que no tenerla. **Salvo en los drilldowns de cobertura**, que no lo traen por diseño |
| Vino el general y no el de marca | **Pedilo.** Archivá el general igual y declará que el objetivo #1 queda sin medir |
| Dos exports de la misma fuente el mismo día | Quedate con uno, **decí cuál y por qué**, en el `README.md` de la carpeta |
| Ya existe una carpeta con esa fecha | **No sobrescribas. Preguntá** |
| La serie recalculada difiere de la commiteada | **Reportá la diferencia antes de escribir** |
| El export cubre un período ya cubierto | Guardalo. **La superposición es lo que hace continua a la serie** |
| El export trae un dato personal | Sacalo antes de commitear, y anotá que se sacó |
| El zip tiene un nombre con `(1)`, `(2)` | Son drilldowns distintos. **Abrí `Metadata.csv` para saber cuál es cuál** — el número del nombre no dice nada |

## Qué escribe

`docs/analytics/data/` (el snapshot) y `docs/seo/measure/monthly-seo.md` (la tabla
derivada).

**Nunca `src/`, nunca `app/`, nunca un audit.**
