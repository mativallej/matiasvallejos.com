import { defineRouting } from "next-intl/routing"

export const routing = defineRouting({
  locales: ["en", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed",
  // Apaga el header `Link: <...>; rel="alternate"; hreflang=...` que next-intl
  // emite por defecto en toda ruta que matchea el proxy. El detalle de por que
  // esta en `proxy.ts`: Google lee ese header y el `<link>` del HTML como la
  // misma declaracion, y decian cosas distintas. El hreflang sale ahora de un
  // solo lugar — `buildAlternates` en `src/lib/seo.ts`.
  alternateLinks: false,
})

export type Locale = (typeof routing.locales)[number]
