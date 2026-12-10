# career-roadmap Specification

## Purpose
Que matiasvallejos.com tenga una ruta propia donde esté escrito a dónde va, en la misma
línea de tiempo que de dónde viene, con el estado real de cada ítem y sin ningún número de
avance inventado.

## ADDED Requirements

### Requirement: La ruta existe en los dos locales

El sitio SHALL servir la página de roadmap en `/plan` y en `/es/plan` con status 200,
bajo `app/[locale]/plan/page.tsx`, usando `setRequestLocale(locale)` como el resto de las
rutas de `app/[locale]/`.

#### Scenario: Las dos URLs responden

- **WHEN** se corre `npm run build && npm run start` y se piden `/plan` y `/es/plan`
- **THEN** las dos devuelven 200 y renderizan la misma línea de tiempo

#### Scenario: La ruta no rompe el chequeo de tipos

- **WHEN** se corre `npx tsc --noEmit`
- **THEN** no hay errores en `app/[locale]/plan/page.tsx`, `src/data/plan.ts` ni en los componentes nuevos

### Requirement: El dato sale de un único módulo editado a mano

La página SHALL leer todo su contenido de `src/data/plan.ts` y de ningún otro lugar: sin
fetch, sin lectura de filesystem y sin API. El módulo SHALL exportar un objeto tipado con
`updatedAt`, `past`, `present` y `future`, siguiendo el precedente de `src/data/now.ts`.

#### Scenario: Cambiar el dato cambia la página

- **WHEN** se agrega un hito a `past` en `src/data/plan.ts` y se corre `npm run build`
- **THEN** el hito aparece en la página sin tocar ningún otro archivo

#### Scenario: No hay I/O en la página

- **WHEN** se inspecciona `app/[locale]/plan/page.tsx`
- **THEN** no hay `fetch`, ni `fs`, ni import de `@/lib/blog`, ni llamada a ninguna API

### Requirement: La página tiene tres zonas en una sola línea de tiempo

La página SHALL renderizar, en este orden y dentro de una misma línea de tiempo continua:
de dónde vengo (`past`), dónde estoy (`present`) y a dónde voy (`future`).

#### Scenario: Las tres zonas están presentes

- **WHEN** se renderiza `/plan` con un `plan.ts` que tiene al menos un ítem en cada zona
- **THEN** el HTML contiene las tres zonas, en ese orden, y el destino de `future.destination` aparece como texto

#### Scenario: Una zona vacía no rompe la página

- **WHEN** `past` es un array vacío
- **THEN** la página renderiza igual, sin la zona, y sin error de build

### Requirement: Cada hito del pasado linkea a donde está contado

Para cada `PastMilestone` que tenga `links`, la página SHALL renderizar esos links usando el
`Link` de `src/i18n/navigation.ts` cuando el `href` es una ruta interna, de modo que la
navegación preserve el locale.

#### Scenario: Un link interno preserva el locale

- **WHEN** se visita `/es/plan` y se sigue un link de hito cuyo `href` es `/un-equipo-no-se-busca`
- **THEN** el destino es `/es/un-equipo-no-se-busca`, no `/un-equipo-no-se-busca`

#### Scenario: Un hito sin links no muestra nada vacío

- **WHEN** un `PastMilestone` no tiene `links`
- **THEN** el hito se renderiza sin ningún contenedor de links ni separador suelto

### Requirement: La zona de futuro publica el método, no el inventario de brechas

La zona de futuro SHALL renderizar únicamente `future.destination`, `future.principles` y
`future.metrics`. La página SHALL NOT renderizar trimestres, libros pendientes, cursos
pendientes, skills faltantes, checkboxes, ni ninguna otra lista de lo que todavía no está
hecho. El motivo está en `proposal.md`, sección "Lo que esta página NO publica".

#### Scenario: El destino es una oración, no un plan

- **WHEN** se renderiza `/plan`
- **THEN** la zona de futuro muestra `future.destination`, los `principles` y las `metrics`, y nada más

#### Scenario: No hay casilleros

- **WHEN** se inspecciona el HTML renderizado de `/plan`
- **THEN** no hay ningún `input[type=checkbox]`, ni carácter de casillero (`☐`, `☑`, `[ ]`, `[x]`), ni lista de trimestres

#### Scenario: El tipo no deja entrar un pendiente

- **WHEN** se inspecciona `src/data/plan.ts`
- **THEN** no existe ningún tipo con un campo de estado por ítem (`status`, `done`, `completed`) ni ningún array de trimestres

### Requirement: La página no calcula ni muestra progreso

La página SHALL NOT renderizar ningún porcentaje de avance, barra de progreso, conteo
derivado ni elemento con rol de progressbar.

#### Scenario: No hay progreso calculado

- **WHEN** se busca en el HTML renderizado de `/plan`
- **THEN** no aparece ningún `%` de avance ni elemento con `role="progressbar"`

### Requirement: La página se integra con el SEO que el sitio ya tiene

La página SHALL exportar `generateMetadata` con `alternates: buildAlternates("/plan", locale)`
y SHALL emitir el breadcrumb con `breadcrumbSchema(buildBreadcrumbs(locale, [{ key: "plan", path: "/plan" }]))`
a través de `<JsonLd />`, igual que `app/[locale]/about/page.tsx`. La ruta `/plan` SHALL
estar en `STATIC_ROUTES` de `app/sitemap.ts`.

#### Scenario: El sitemap la incluye en los dos locales

- **WHEN** se corre `npm run build && npm run start` y se pide `/sitemap.xml`
- **THEN** aparece una entrada para `https://www.matiasvallejos.com/plan` con alternate `es-AR` apuntando a `/es/plan`

#### Scenario: Los alternates de la página

- **WHEN** se inspecciona el `<head>` de `/plan`
- **THEN** hay un `link rel="alternate" hreflang="es-AR"` apuntando a `/es/plan`

### Requirement: El artículo y la página se linkean en los dos sentidos

El post de `content/blog/` que cierra apuntando al roadmap SHALL contener un link real a
`/plan` en lugar del marcador `[LINK: ...]`, y la página de roadmap SHALL contener un
link a ese post.

#### Scenario: El marcador ya no está

- **WHEN** se busca `[LINK:` en `content/blog/`
- **THEN** no hay ninguna coincidencia

#### Scenario: La vuelta existe

- **WHEN** se renderiza `/plan`
- **THEN** hay un link al post del artículo, resuelto con el `Link` de `src/i18n/navigation.ts`

### Requirement: La página funciona en mobile

La página SHALL renderizar sin scroll horizontal a 375px de ancho.

#### Scenario: Sin overflow a 375px

- **WHEN** se abre `/plan` en un viewport de 375px
- **THEN** `document.documentElement.scrollWidth` no supera el ancho del viewport
