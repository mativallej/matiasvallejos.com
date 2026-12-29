/**
 * Plan — la única fuente de verdad de /plan.
 *
 * Se edita a mano, igual que `now.ts`, `books.ts` y `press.ts`. Sin CMS, sin fetch:
 * el contenido lo escribe Matías una vez por mes y cualquier capa en el medio solo
 * agrega una excusa para no actualizarlo.
 *
 * **Acá viven la estructura y los hechos —el orden, las fechas y los hrefs—; el texto
 * vive en `messages/*.json` bajo `Plan.content`,** una clave por pieza, igual que
 * `AboutStory.chapters`. Antes la copia era una sola, en español, servida en los dos
 * locales: `/plan` y los hitos de la home salían en español en el sitio en inglés
 * mientras la página declaraba `hreflang="en-US"` apuntándose a sí misma. El cromo
 * (títulos de zona, labels, CTA) ya salía de `messages`, bajo la misma key `Plan`.
 *
 * Los labels de los links describen la pieza en vez de repetir su título, que es el
 * criterio de `AboutStory.chapters.*.link`: los artículos están en español, así que un
 * título traducido le prometería al lector en inglés una traducción que no existe. Los
 * que apuntan al mismo artículo que `/about` usan el mismo label, para que las dos
 * líneas de tiempo no le pongan dos nombres distintos a la misma pieza.
 *
 * REGLA DURA — acá se publica el método, no el inventario de brechas. No entran
 * trimestres, libros pendientes, cursos sin empezar, skills que faltan, casilleros
 * ni porcentajes de avance. El porqué está en
 * `openspec/changes/career-roadmap-page/proposal.md`, sección "Lo que esta página
 * NO publica".
 */

export interface PlanLink {
  /** Clave bajo `Plan.content.past.<hito>.links` en messages. */
  key: string
  /** Ruta interna ("/un-equipo-no-se-busca") o URL absoluta ("https://..."). */
  href: string
}

export interface PastMilestone {
  /** Clave bajo `Plan.content.past` en messages. */
  key: string
  /** "2021", "Mar 2026" — texto, no Date: algunos hitos no tienen mes. */
  when: string
  /** Dónde está contado en largo. Puede estar vacío: no todo tiene pieza. */
  links?: PlanLink[]
}

export interface PlanData {
  /** ISO date, "2026-12-10". Es lo que renderiza la fecha de actualización. */
  updatedAt: string
  past: PastMilestone[]
  present: {
    /** Horas: diarias, semanales, mensuales. Claves de `Plan.content.hours`. */
    hours: string[]
    /** Bloques de convergencia. Claves de `Plan.content.blocks`. */
    blocks: string[]
  }
  future: {
    /** Con qué criterio decide qué entra. Claves de `Plan.content.principles`. */
    principles: string[]
    /** Cómo se mide. Claves de `Plan.content.metrics`. */
    metrics: string[]
  }
  /** El artículo que cuenta el método en largo. La vuelta del link. */
  article: { href: string }
}

export const plan: PlanData = {
  updatedAt: "2026-12-10",

  // Esta zona NO narra: indexa. La narración ya existe y está escrita mejor en
  // los artículos, así que cada hito linkea a la pieza que lo cuenta.
  // Canon de `Mi historia - Matias Vallejos`: código = 2020 · 16 años de fútbol,
  // de los 8 a los 24 · el empleador no se nombra · los socios no se nombran ·
  // nunca "me echaron".
  past: [
    {
      key: "futbol",
      when: "2008",
      links: [{ key: "essay", href: "/todo-es-imposible-hasta-que-salis-y-jugas" }],
    },
    { key: "cursillo", when: "2018" },
    { key: "codigo", when: "2020" },
    {
      key: "libre",
      when: "2021",
      links: [{ key: "essay", href: "/el-coraje-de-vivir-tu-propio-camino" }],
    },
    {
      key: "dejar",
      when: "2024",
      links: [{ key: "letter", href: "/carta-de-mi-yo-del-futuro" }],
    },
    { key: "trabajo", when: "2024" },
    {
      key: "cafe",
      when: "2025",
      links: [{ key: "team", href: "/un-equipo-no-se-busca" }],
    },
    {
      key: "tegu",
      when: "Mar 2026",
      links: [
        { key: "marketplace", href: "/quien-me-manda-a-hacer-un-marketplace" },
        { key: "press", href: "/blog#prensa" },
        { key: "site", href: "https://tegu.ar" },
      ],
    },
  ],

  // Plan de Convergencia 2026 - 2027. Los números salen de la nota, tal cual.
  present: {
    hours: ["weekdays", "saturdays", "sundays", "weekly", "monthly"],
    blocks: ["deep", "apply", "reflect", "iterate"],
  },

  future: {
    principles: [
      "convergence",
      "document",
      "consistency",
      "learn",
      "intention",
      "direction",
    ],
    metrics: ["productivity", "learning", "retention", "output", "wellbeing"],
  },

  // La ida la hace el artículo, que cierra linkeando a /plan. Esta es la vuelta.
  article: { href: "/como-cambiar-de-carrera-cuando-sentis-que-ya-es-tarde" },
}
