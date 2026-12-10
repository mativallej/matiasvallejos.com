# roadmap-freshness Specification

## Purpose
Que una página que declara "dónde estoy" y "a dónde voy" no simule estar viva cuando hace
meses que no se toca. La honestidad sobre la antigüedad es parte del contenido, no un
detalle de UI.

## ADDED Requirements

### Requirement: La página declara cuándo se actualizó

La página de roadmap SHALL renderizar la fecha de `updatedAt` de `src/data/plan.ts` en
un lugar visible sin hacer scroll, formateada según el locale activo.

#### Scenario: La fecha se ve en los dos locales

- **WHEN** se renderiza `/plan` y `/es/plan` con `updatedAt: "2026-12-10"`
- **THEN** las dos páginas muestran esa fecha, cada una con el formato de su locale

#### Scenario: La fecha sale del dato, no del build

- **WHEN** se cambia `updatedAt` en `src/data/plan.ts` y se reconstruye
- **THEN** la fecha mostrada cambia a la nueva, y no a la fecha del build

### Requirement: Una página vieja lo dice

Cuando la diferencia entre la fecha de render y `updatedAt` supera los 45 días, la página
SHALL mostrar junto a la fecha cuánto hace que no se actualiza. Cuando supera los 120 días,
la página SHALL además mostrar un aviso de que el contenido puede no reflejar el estado
real.

#### Scenario: Dentro de los 45 días

- **WHEN** `updatedAt` es de hace 20 días
- **THEN** se muestra la fecha sola, sin aviso

#### Scenario: Entre 46 y 120 días

- **WHEN** `updatedAt` es de hace 90 días
- **THEN** se muestra la fecha más cuánto hace que no se actualiza

#### Scenario: Más de 120 días

- **WHEN** `updatedAt` es de hace 200 días
- **THEN** se muestra la fecha, cuánto hace, y el aviso de que el contenido puede estar desactualizado

### Requirement: El cálculo no se congela en el build

La ruta SHALL recalcular la antigüedad al menos una vez por día sin requerir un deploy,
declarando `export const revalidate = 86400` en `app/[locale]/plan/page.tsx`.

#### Scenario: La revalidación está declarada

- **WHEN** se inspecciona `app/[locale]/plan/page.tsx`
- **THEN** exporta `revalidate = 86400`

### Requirement: La antigüedad no rompe el build ni el deploy

Ni `npm run build` ni `npm run lint` SHALL fallar por el valor de `updatedAt`, sea cual sea.

#### Scenario: Un roadmap de hace un año buildea

- **WHEN** `updatedAt` es de hace 400 días y se corre `npm run build`
- **THEN** el build pasa, y la página renderiza con el aviso
