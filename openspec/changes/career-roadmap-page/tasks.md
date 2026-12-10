# Tasks

> Change creado el **2026-12-10**. Inaugura `openspec/` en este repo.
> **Revisado el mismo día**: la página publica el método, no el inventario de brechas.
> Fuera los trimestres, los libros, los cursos y los casilleros. El porqué está en
> `proposal.md`, sección "Lo que esta página NO publica". Si al implementar algo te empuja
> a volver a meter una lista de pendientes, pará y preguntá.
> Se implementa en cuatro bloques. Cerrá un bloque, anotá acá qué quedó hecho, limpiá el
> contexto, y recién ahí el siguiente.

## 0 · Antes de escribir código

- [x] 0.1 Leer `CLAUDE.md` y `app/[locale]/about/page.tsx`. Esa página es el molde exacto
      de metadata + `JsonLd` + breadcrumbs + `setRequestLocale` que hay que copiar.
      Verifica: nada, es lectura.
- [x] 0.2 Leer `src/data/now.ts` y `src/components/now.tsx`. Confirmar el precedente de
      datos en español sin traducir, y mirar cómo se renderiza `buildLogs` antes de
      inventar un componente de línea de tiempo nuevo.
- [x] 0.3 Decidir las tres preguntas abiertas de `design.md`: entrada de navbar sí o no,
      cuántos hitos en la zona de pasado, y si la zona de futuro muestra los 4 trimestres
      o solo dos. **Las decide Matías, no el agente.** Anotar la respuesta acá abajo antes
      de seguir.

      **Respondido el 2026-12-10 por Matías:**
      - **Navbar: sí.** `/plan` entra como quinta entrada, después de `libros`. El nav
        de desktop aparece recién en `md` (768px) y ahí las cinco entradas + el switcher
        de locale terminan en 752px de 768, sin pisar el logo ni envolver. En mobile el
        nav es un overlay, así que no hay riesgo de overflow.
      - **Hitos del pasado: 8**, el arco completo de 2008 a marzo de 2026.
      - **Futuro: los 11 completos**, 6 principios y 5 métricas, tal como están en la nota.

## 1 · El dato

- [x] 1.1 Crear `src/data/plan.ts` con los tipos de `design.md` (`MilestoneKind`,
      `ItemStatus`, `RoadmapLink`, `PastMilestone`, `PlanBlock`, `RoadmapItem`,
      `RoadmapQuarter`, `RoadmapData`) y el export `roadmap: RoadmapData`.
      Verifica: `npx tsc --noEmit`.
- [x] 1.2 Cargar `past` desde el canon del vault (`Mi historia - Matias Vallejos`).
      **Reglas duras:** el empleador no se nombra (va "un retail" / "una plataforma de
      logística") · los socios no se nombran · código = 2020 · 16 años de fútbol, de los 8
      a los 24 · nunca "me echaron".
      Verifica: lectura cruzada contra el archivo del vault, hito por hito.
- [x] 1.3 Cargar `present` desde `Plan de Convergencia 2026 - 2027`: 2,5 h de lunes a
      viernes, 4 el sábado, 1 el domingo, ≈17,5 semanales, ≈70 mensuales, loop de 30 días.
      Verifica: los números coinciden con la nota del vault.
- [x] 1.4 Cargar `future`: `destination` es UNA oración sacada de `Product Engineer
      Roadmap`, y es lo único que sale de esa nota. `principles` y `metrics` salen de
      `Plan de Convergencia 2026 - 2027` (los 6 principios rectores y la tabla de métricas
      de progreso).
      **NO cargar** los 4 trimestres, ni los libros, ni los cursos, ni ningún pendiente.
      Y **no copiar los tres nombres** que la nota usa como benchmark: son terceros sin OK.
      Verifica: `grep -inE "trimestre|quarter|Q1|Q2|Q3|Q4|pendiente|checkbox|Espíndola|Deluca|Saraswat" src/data/plan.ts` no devuelve nada.
- [x] 1.5 Poner `updatedAt` con la fecha real del día que se cargó el dato.

## 2 · La ruta y la UI

- [x] 2.1 Crear `app/[locale]/plan/page.tsx` copiando el molde de
      `app/[locale]/about/page.tsx`: `generateMetadata` con `buildAlternates("/plan", locale)`,
      `setRequestLocale`, `<JsonLd data={breadcrumbs} />`, `<Navbar />`, `<Footer />`.
      Agregar `export const revalidate = 86400`.
      Verifica: `npx tsc --noEmit` y `curl -o /dev/null -w "%{http_code}" localhost:3000/plan`.
- [x] 2.2 Crear `src/components/plan-timeline.tsx`: una línea de tiempo continua con las
      tres zonas. Usar `cn` de `src/lib/utils.ts`, el `Link` de `src/i18n/navigation.ts`
      para los hrefs internos, y `<a>` normal con `rel="noopener"` para los externos.
      Verifica: `npm run lint`.
- [x] 2.3 La zona de futuro renderiza destino + principios + métricas, y nada más.
      Verifica: visual, contra el requirement "La zona de futuro publica el método".
- [x] 2.4 **Cero casilleros y cero porcentajes.** Ningún cálculo de avance, ninguna barra,
      ningún "4 de 8", ningún checkbox.
      Verifica: `grep -rniE "progress|checkbox|☐|☑" src/components/plan-timeline.tsx src/data/plan.ts` y revisar cada hit.
- [x] 2.5 La fecha de actualización y sus tres tramos (≤45 / 46-120 / >120 días).
      Verifica: cambiar `updatedAt` a mano a tres valores y mirar los tres estados.
- [x] 2.6 Agregar las keys de cromo bajo `Plan` en `messages/en.json` y `messages/es.json`.
      Las dos tienen que tener exactamente las mismas keys.
      Verifica: `npx tsc --noEmit` y comparar las keys de los dos archivos.
- [x] 2.7 Mobile: cero overflow horizontal a 375px.
      Verifica: DevTools a 375px, `document.documentElement.scrollWidth`.

## 3 · Los enganches

- [x] 3.1 Agregar `{ path: "/plan", changeFrequency: "monthly", priority: 0.8 }` a
      `STATIC_ROUTES` en `app/sitemap.ts`.
      Verifica: `curl localhost:3000/sitemap.xml | grep plan` devuelve la entrada con su alternate `es`.
- [x] 3.2 Publicar el artículo en `content/blog/` y reemplazar los dos marcadores
      `[LINK: ...]` del borrador por links reales a `/plan` y `/books`.
      **CERRADA el 2026-12-10 por el change `article-cover`**, que trae el artículo
      terminado y lo publica como
      `content/blog/como-cambiar-de-carrera-cuando-sentis-que-ya-es-tarde.md`.
      Sin marcadores, y linkea a `/plan` (no a `/roadmap`: el artículo se escribió después
      del rename).
      Verifica: `grep -rn "\[LINK:" content/blog/` no devuelve nada.
- [x] 3.3 Link de vuelta desde `/plan` al artículo.
      Verifica: visual, y que preserve el locale en `/es/plan`.
- [x] 3.4 Entrada de navbar, si 0.3 dijo que sí. Chequear que el nav entero siga entrando a 375px.
      Verifica: visual en mobile.

## 4 · Cierre

- [x] 4.1 `npx tsc --noEmit` limpio. **No es opcional**: `next.config.mjs` tiene
      `typescript.ignoreBuildErrors: true`, así que el build no lo atrapa.
- [x] 4.2 `npm run lint` limpio.
- [x] 4.3 `npm run build && npm run start`, y verificar a mano las dos URLs:
      `/plan` y `/es/plan`.
- [x] 4.4 Anotar acá abajo qué quedó hecho, qué quedó afuera y por qué, con fecha.
- [ ] 4.5 Poner en el calendario la revisión mensual del roadmap, atada al loop de 30 días
      del plan de convergencia. **Sin esto el change no sirve**: la página es un contrato de
      mantenimiento, no un entregable de una sola vez.

## Qué quedó hecho

**Implementado el 2026-12-10.**

### Hecho

| Archivo | Qué |
|---|---|
| `src/data/plan.ts` | **nuevo** — tipos + las tres zonas. 8 hitos de pasado, el Plan de Convergencia 2026-2027 entero (horas, 4 bloques, loop de 30 días), destino + 6 principios + 5 métricas |
| `src/lib/plan.ts` | **nuevo** — `roadmapFreshness()` (tramos 45/120) y `formatUpdatedAt()`. Un `updatedAt` inválido se trata como fresco: la página nunca falla por el dato |
| `src/lib/utils.ts` | **nuevo** — ver "Lo que apareció en el camino" |
| `app/[locale]/plan/page.tsx` | **nuevo** — molde de `/press`: `generateMetadata` + `buildAlternates`, `setRequestLocale`, `JsonLd` con breadcrumbs, `PageHeader`, `revalidate = 86400` |
| `src/components/plan-timeline.tsx` | **nuevo** — un riel continuo con las tres zonas |
| `src/components/plan-updated-at.tsx` | **nuevo** — presentacional; el tramo se calcula en el server, donde vive el `revalidate`, para no tener mismatch de hidratación |
| `src/lib/seo.ts` | `roadmap` sumado a `BREADCRUMB_LABELS` (en y es) y a la unión de keys de `buildBreadcrumbs` |
| `messages/en.json`, `messages/es.json` | bloque `Plan` (22 keys, idénticas en los dos) + `Navbar.roadmap` |
| `src/components/navbar.tsx` | `/plan` como quinta entrada |
| `app/sitemap.ts` | `/plan` en `STATIC_ROUTES`, monthly / 0.8 |

### Verificado, con el comando

- `npx tsc --noEmit` — **cero errores en los archivos de este change**. Quedan 14 errores
  preexistentes, todos en archivos que no se tocaron (`writing.tsx`, `products.tsx`,
  `press.tsx`, `now.tsx`, `blog-list.tsx`, `contact.tsx`, `open-source.tsx`,
  `press-list.tsx`, `books-client.tsx`, `projects-client.tsx`, `app/manifest.ts`): son
  todos el mismo `ease: string` de framer-motion. Los archivos nuevos lo evitan tipando
  las variantes con `Variants`.
- `npm run build` — pasa. `/en/plan` y `/es/plan` prerenderizadas con revalidate `1d`.
- `npm run start` + curl — `/plan` y `/es/plan` devuelven **200**.
- **Freshness, los tres tramos**, moviendo `updatedAt` a mano y mirando los dos locales:
  `2026-12-10` → solo la fecha, punto verde · `2026-09-01` → "hace 3 meses que no se
  actualiza", punto ámbar · `2026-05-01` → lo anterior + el aviso `role="status"`, punto
  rojo. Fechas formateadas por locale ("10 de diciembre de 2026" / "December 10, 2026").
- **Zona vacía**: con `past: []` la página sigue en 200, la zona 01 desaparece entera y no
  queda ni riel suelto ni `<ol>` vacío.
- **Sin casilleros ni progreso**: 0 coincidencias de `type="checkbox"`, `role="progressbar"`,
  `☐`, `☑`, `[ ]`, `[x]` ni `<progress` en el HTML renderizado.
- **Grep de la tarea 1.4** (`trimestre|quarter|Q1..Q4|pendiente|checkbox|Espíndola|Deluca|Saraswat`)
  sobre `src/data/plan.ts`: el único hit es el comentario de cabecera que enuncia la
  prohibición.
- **Locale en los links internos**: en `/es/plan` los 6 links de hito resuelven a
  `/es/...`. Los externos van con `rel="noopener noreferrer"`.
- **SEO**: `hreflang` en-US / es-AR / x-default en el `<head>`, canonical correcto por
  locale, y la entrada de `/plan` en `sitemap.xml` con su alternate `es-AR`.
- **Mobile**: medido con Chrome headless a 375, 390, 768 y 1440px, en los dos locales.
  `scrollWidth === clientWidth` en los ocho casos — cero overflow horizontal.
- **Navbar a 768px** (el breakpoint más chico donde se muestra el nav de desktop): las
  cinco entradas + el switcher entran en 752px de 768, sin pisar el logo ni envolver.

### Lo que quedó afuera, y por qué

- **3.2 — publicar el artículo.** Decisión de Matías del 2026-12-10: va aparte. El borrador
  del vault (*"Cómo cambiar de carrera cuando sentís que ya es tarde"*) tiene tres
  bloqueantes que no son de código y son suyos: no existe el screenshot de
  `matiasvallejos.com/books`, no existe imagen de la ruleta en C# (solo el video de YouTube
  de nov-2021), y el número canónico de usuarios de Tegu está sin fijar (el tweet dice 5.000,
  el vault 3.500). Además el propio borrador pide correr `brain-voice` y `brain-publish-gate`
  antes de publicar.
  **Mientras tanto la vuelta no queda rota**: `roadmap.article` apunta a
  `/todo-es-imposible-hasta-que-salis-y-jugas`, que ya está publicado. Cuando salga el
  artículo nuevo se cambia esa sola entrada de `src/data/plan.ts` — está marcada con un
  `TODO` en el archivo. El requirement "El artículo y la página se linkean en los dos
  sentidos" queda **cumplido a medias**: la vuelta existe, la ida todavía no.
- **4.5 — la revisión mensual en el calendario.** Es una acción sobre el calendario real de
  Matías, así que no se hizo sin su OK. **Sin esto el change no sirve**: la página es un
  contrato de mantenimiento y `roadmap-freshness` la va a delatar a los 46 días.

### Lo que apareció en el camino

- **`src/lib/utils.ts` no existía.** `CLAUDE.md` y el `context` de `openspec/config.yaml`
  lo listan bajo "REUSAR ANTES QUE CREAR", y `components.json` lo apunta como el `utils` de
  shadcn, pero el archivo no estaba en el repo y ningún módulo lo importaba. Se creó con el
  `cn` canónico (`clsx` + `tailwind-merge`, las dos ya en `package.json`). Conviene corregir
  el texto de `CLAUDE.md`, que lo daba por existente.
- **`npm run lint` está roto, y no por este change.** `eslint` no figura en `package.json`
  (ni en dependencies ni en devDependencies) y la config es `.eslintrc.json`, formato legacy
  que eslint 9+ ya no acepta; `eslint-config-next@16` pide `eslint >= 9`, así que el config
  actual no puede funcionar con la versión que le corresponde. El lint de este change se
  corrió con un rig desechable (eslint 9 + `eslint-config-next@16.1.6` en flat config, fuera
  del repo): **los archivos nuevos dan limpio**. Los 4 errores que aparecen en
  `navbar.tsx` son preexistentes y están en líneas que no se tocaron (el `setState` dentro
  del `useEffect` de la línea 46 y el `<a href="/">` del logo en la 77). **Arreglar el setup
  de lint es otro change.**
- **`buildBreadcrumbs` tenía la unión de keys cerrada**, así que sumar `/plan` obligó a
  tocar `src/lib/seo.ts`. Es el único archivo compartido que este change modifica además del
  navbar y el sitemap.

### Deuda que este change deja anotada

- `/about` sigue siendo el stub de `AboutWIP`. Escribirlo es el change que debería venir
  después, y ahí `/plan` pasa a ser su continuación hacia adelante.
- Sigue habiendo solapamiento conceptual entre `buildLogs` (pasado reciente, mes a mes, en
  la home) y la zona "dónde estoy". No se tocó `now.ts` ni el componente `now`.
- Con `/plan` el sitio pasa a tener **dos superficies con fecha** que hay que sincronizar
  a mano: `now.updatedAt` (hoy en "August 2026", o sea ya vencida) y `roadmap.updatedAt`.
