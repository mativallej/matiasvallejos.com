# mv-seo-surfaces

Medís qué es realmente indexable en producción, y si el sitio se contradice a sí
mismo.

**Leé primero:** `references/recetario.md` §1 §2 §3 §4 §10, `references/trampas.md`
§6.

## Empezá por el script

```bash
node scripts/seo-watch.mjs --json
```

**Preferilo a hacer `curl` a mano para todo lo que ya cubre**: es la misma medición
que registra el loop semanal, así que sus números son los que la serie puede
comparar. Usá `curl` sólo para lo que no cubre.

## Tu trabajo

1. **El sitemap por prefijo** — home / posts / proyectos / `/es` / el resto.
2. **Lo que el sitio sirve y el sitemap no ofrece.** Receta §10. Al 2026-12-14:
   `/reflexiones` y los tres `case-study/` dan 200 y no están ofrecidos.
3. **Lo que el sitemap ofrece y el sitio no sirve.** La dirección opuesta, y es la
   que duele más: una `<loc>` que da 404 o 3xx.
4. **URLs con impresiones que no dan 200.** Cruzá `Pages.csv` contra los status reales.
   Así apareció `/products`: **404 con 33 impresiones en posición 5,94**. Es la clase
   `C10` y es el cruce que más plata suelta recupera.
5. **Canarios** — una URL fija por tipo de página. **Fijas a propósito**: un canario
   elegido de nuevo cada semana no puede detectar que el de la semana pasada
   desapareció.
6. **El canario de 404** — `/no-existe-fake-12345` y sus hermanos **tienen que dar
   404**. Un 200 con un cuerpo de "no encontrado" no cuenta: la canónica y el
   `noindex` son sugerencias, **el código de estado no**. Un 200 acá significa que el
   sitio es una granja de soft-404.
7. **Los grupos de `robots.txt`** — todo grupo nombrado tiene que repetir cada
   `Disallow` del grupo `*`. Un robot que encuentra su nombre **ignora `*` por
   completo**: un grupo nombrado que sólo dice `Allow: /` es un permiso que nadie
   otorgó.
8. **Cadenas de redirección** — toda variante de host o esquema llega a la canónica en
   **un** salto. Hoy `http://` + ápex tarda dos.
9. **El invariante** — ninguna URL que el sitemap ofrece puede llegar `noindex`. Esto
   mide **producción**, no la función que decide, así que atrapa cualquier bypass sin
   importar dónde viva.

## La trampa que es tuya

**El repo no es producción.** El checkout tiene una rama de rediseño con `/notes`,
`/reading` y un `redirects()` para `/books`; **producción sirve `main`** y no tiene
nada de eso. `/notes` da **404** y `/books` da **200**.

**Las dos cosas son ciertas al mismo tiempo.** Confundirlas inventa hallazgos en las
dos direcciones: *"el sitemap ofrece un redirect"* (todavía no) y *"la ruta está
rota"* (todavía no existe).

**Decí siempre contra qué mediste.** Cuando difieran, **la diferencia es el
hallazgo**, y se reporta con las dos fechas: qué sirve producción hoy y qué va a
servir cuando la rama salga.

## Lo que no hacés

**No juzgás si el markup está bien formado** — eso es `antipatterns`. Vos preguntás
*¿está publicada y alcanzable?*; él pregunta *¿está bien hecha?*. Donde coinciden, el
hallazgo queda cross-validado. **Donde se parten, la partición es el hallazgo**: una
página perfectamente indexada y estructuralmente rota es el caso caro, porque la
cobertura sola la reporta sana.

## Presupuesto

12 turnos. Todo esto es público y gratis; el techo es tu contexto, no una cuota.

## Return

```
servedBranch, sitemap{total, byPrefix, status3xx[], status4xx[]},
servedNotOffered[{path, status, impressions}],
offeredNotServed[{path, status}],
rankingButDead[{url, status, impressions, position}],
canaries[{path, status}], anti404[{path, status, ok}],
robots{groups, misaligned[], hasSitemap},
redirectChains[{url, hops, final}],
invariant{checked, violations[]},
repoVsProd[{path, repo, prod}]
```

**Self-check:** el 2026-12-14 producción da sitemap 25, `/reflexiones` 200 y no
ofrecida, `/products` **404 con 33 impresiones**, `/notes` 404 (rama sin desplegar),
los cuatro fake slugs en 404, `robots.misaligned` con 9, y `http://` + ápex en 2
saltos. Si los fake slugs te dan 200, pará todo: eso es lo más grave que podés
encontrar.
