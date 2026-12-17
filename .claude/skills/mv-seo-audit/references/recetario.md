# Recetario

Los comandos que andan, con su salida real del 2026-12-14 como comentario. Si uno da
algo muy distinto, **primero sospechá del comando** (trampa 1).

Todo asume el repo como `cwd` y producción como objetivo.

---

## 1 · El barrido completo — empezá por acá

```bash
node scripts/seo-watch.mjs --json
```

Devuelve el sitemap por prefijo, los canarios, los 404, los grupos de `robots.txt`, el
censo de metadata y el estado del grafo de entidad. **Es la misma medición que
registra el loop semanal**, así que sus números son los que la serie puede comparar.

```bash
node scripts/seo-watch.mjs          # resumen legible + invariantes rotas
node scripts/seo-watch.mjs --append # además escribe las filas en measure/
node scripts/seo-watch.mjs --base http://localhost:3000   # contra un build local
```

Sale con código **1** si se rompió alguna invariante. Al 2026-12-14 rompe dos, las dos
esperadas y anotadas en `docs/seo/measure/weekly-seo-watch.md`.

**Usá `curl` sólo para lo que esto no cubre.**

## 2 · Censo de metadata a mano

```bash
curl -s https://www.matiasvallejos.com/sitemap.xml | grep -o '<loc>[^<]*' | cut -c6- \
  | while read -r u; do
      html=$(curl -s --max-time 20 "$u")
      t=$(printf '%s' "$html" | perl -0777 -ne 'print $1 if m{<title>(.*?)</title>}s')
      d=$(printf '%s' "$html" | perl -0777 -ne 'print $1 if m{<meta name="description" content="(.*?)"/>}s')
      h=$(printf '%s' "$html" | grep -o '<h1' | wc -l | tr -d ' ')
      printf '%s\t%s\t%s\t%s\n' "${#t}" "${#d}" "$h" "$u"
    done
# → 25 filas. 4 con title >60, 18 con description >155, h1=1 en todas.
```

## 3 · Canarios de 404 — el status, no el cuerpo

```bash
for p in /no-existe-fake-12345 /es/no-existe-fake-12345 \
         /notes/no-existe-fake-12345 /projects/no-existe-fake-12345; do
  curl -s -o /dev/null -w "$p %{http_code}\n" "https://www.matiasvallejos.com$p"
done
# → 404 en los cuatro
```

**Un 200 con un cuerpo de "no encontrado" no cuenta.** La canónica y el `noindex` son
sugerencias; el código de estado no.

## 4 · Cadenas de redirección

```bash
for u in http://matiasvallejos.com/ https://matiasvallejos.com/ \
         http://www.matiasvallejos.com/; do
  curl -s -o /dev/null -w "$u → %{num_redirects} saltos → %{url_effective}\n" -L "$u"
done
# → http://matiasvallejos.com/ → 2 saltos        ← la cadena
# → los otros dos → 1 salto
```

## 5 · El grafo de entidad

```bash
# sólo los bloques ld+json, nunca el payload RSC (trampa 4)
curl -s https://www.matiasvallejos.com/ \
  | perl -0777 -ne 'print "$1\n" while m{<script type="application/ld\+json">(.*?)</script>}gs' \
  | python3 -c 'import sys,json; [print(json.dumps(json.loads(l), indent=2)) for l in sys.stdin if l.strip()]' \
  | head -60

# los chequeos puntuales
curl -s https://www.matiasvallejos.com/ | grep -c ProfilePage     # → 0
curl -s https://www.matiasvallejos.com/ | grep -c alternateName   # → 0
curl -s https://www.matiasvallejos.com/ | grep -c '"@id"'         # → >0  ← control positivo
```

**El último es el control positivo del bloque.** Si da 0, tu parser está roto y los
dos de arriba no significan nada.

## 6 · Search Console — los totales, sin reconciliar

```bash
python3 - <<'PY'
import csv
rd = lambda p: list(csv.DictReader(open(p, encoding='utf-8-sig')))   # ← utf-8-sig, por el BOM
d = 'docs/analytics/data/gsc/performance-2026-12-14/'
for f in ('Chart.csv', 'Pages.csv', 'Queries.csv'):
    r = rd(d + f)
    print(f, sum(int(x['Clicks']) for x in r), sum(int(x['Impressions']) for x in r))
PY
# → Chart.csv 56 1764 / Pages.csv 58 2305 / Queries.csv 25 530
```

**Los tres son correctos.** Ver `trampas.md` §2.

## 7 · El SERP del nombre

```bash
column -s, -t docs/analytics/data/gsc/performance-branded-2026-12-14/Pages.csv
# → 10 URLs propias. / en 3,67 · /es en 2,39 · /blog en 8,20 …
```

```bash
# las variantes del nombre que tienen impresiones propias
grep -iE '^(matias|matías|vallejo)' docs/analytics/data/gsc/performance-2026-12-14/Queries.csv
# → matias vallejos,22,360,6.11%,3.1
# → matias vallejo,2,70,2.86%,7.31
```

## 8 · La serie mensual desde `Chart.csv`

```bash
python3 - <<'PY'
import csv
from collections import defaultdict
r = list(csv.DictReader(open('docs/analytics/data/gsc/performance-2026-12-14/Chart.csv',
                             encoding='utf-8-sig')))
m = defaultdict(lambda: [0, 0, 0.0, 0])
for x in r:
    k = x['Date'][:7]
    c, i = int(x['Clicks'] or 0), int(x['Impressions'] or 0)
    m[k][0] += c; m[k][1] += i
    if x['Position']:                      # hay días sin posición: saltearlos
        m[k][2] += float(x['Position']) * i; m[k][3] += i
for k in sorted(m):
    c, i, pw, pi = m[k]
    print(k, c, i, f"{c/i*100:.2f}%" if i else "—", f"{pw/pi:.2f}" if pi else "—")
PY
# → 2026-05 7 114 6.14% 5.32  …  2026-11 5 361 1.39% 10.28
```

**La posición se pondera por impresiones**, nunca es un promedio de promedios. Y los
días con `Position` vacío existen: si no los salteás, el script explota.

**El primer y el último mes son parciales** y no se comparan contra meses enteros.

## 9 · Cobertura: qué no indexó Google, por idioma

```bash
cut -d, -f1 docs/analytics/data/gsc/coverage-crawled-not-indexed-2026-12-14/Table.csv \
  | grep -c '/es/'
# → 8   de 11
column -s, -t docs/analytics/data/gsc/coverage-duplicate-canonical-2026-12-14/Table.csv
# → las 2 URLs donde Google eligió otra canónica
```

## 10 · Lo que el sitio sirve y el sitemap no ofrece

```bash
curl -s https://www.matiasvallejos.com/sitemap.xml | grep -o '<loc>[^<]*' | cut -c6- \
  | sed 's|https://www.matiasvallejos.com||' | sort > /tmp/ofrecidas.txt

for p in /reflexiones /notes /reading /case-study/tegu /case-study/docta-valley \
         /case-study/ai-expense-tracker /press /plan /products; do
  s=$(curl -s -o /dev/null -w '%{http_code}' "https://www.matiasvallejos.com$p")
  grep -qx "$p" /tmp/ofrecidas.txt && o=ofrecida || o="**NO ofrecida**"
  printf '%s\t%s\t%s\n' "$p" "$s" "$o"
done
# → /reflexiones 200 **NO ofrecida** · /case-study/* 200 **NO ofrecida** · /notes 404 …
```

## 11 · El build local, cuando hay que medir una rama

```bash
npm run build && npm run start &
sleep 5
node scripts/seo-watch.mjs --base http://localhost:3000
```

`next.config.mjs` tiene `typescript.ignoreBuildErrors: true`, así que **el build verde
no garantiza que tipe**. Para eso, `npx tsc --noEmit`.
