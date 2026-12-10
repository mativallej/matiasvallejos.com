/**
 * Plan — la única fuente de verdad de /plan.
 *
 * Se edita a mano, igual que `now.ts`, `books.ts` y `press.ts`. Sin CMS, sin fetch:
 * el contenido lo escribe Matías una vez por mes y cualquier capa en el medio solo
 * agrega una excusa para no actualizarlo.
 *
 * Contenido en español, una sola copia, los dos locales. El cromo (títulos de zona,
 * labels, CTA) sale de `messages/*.json` bajo la key `Plan`.
 *
 * REGLA DURA — acá se publica el método, no el inventario de brechas. No entran
 * trimestres, libros pendientes, cursos sin empezar, skills que faltan, casilleros
 * ni porcentajes de avance. El porqué está en
 * `openspec/changes/career-roadmap-page/proposal.md`, sección "Lo que esta página
 * NO publica".
 */

export interface PlanLink {
  label: string
  /** Ruta interna ("/un-equipo-no-se-busca") o URL absoluta ("https://..."). */
  href: string
}

export interface PastMilestone {
  /** "2021", "Mar 2026" — texto, no Date: algunos hitos no tienen mes. */
  when: string
  title: string
  /** Una línea. Si necesita dos, es un artículo, no un hito. */
  note?: string
  /** Dónde está contado en largo. Puede estar vacío: no todo tiene pieza. */
  links?: PlanLink[]
}

/** Un par etiqueta/valor. Sirve para las horas, los bloques y las métricas. */
export interface PlanRow {
  label: string
  value: string
  note?: string
}

export interface PlanData {
  /** ISO date, "2026-12-10". Es lo que renderiza la fecha de actualización. */
  updatedAt: string
  past: PastMilestone[]
  present: {
    title: string
    /** El objetivo del plan vigente, en una oración. */
    convergence: string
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
    /** Con qué criterio decide qué entra y qué no. */
    principles: string[]
    /** Cómo se mide: dimensión, métrica, frecuencia. */
    metrics: PlanRow[]
    /** La parte abierta: el plan está en curso y puede no salir. */
    caveat: string
  }
  /** El artículo que cuenta el método en largo. La vuelta del link. */
  article: PlanLink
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
      when: "2008",
      title: "Empiezo a jugar al fútbol, a los 8",
      note: "Inferiores en Atlético de Rafaela y en Belgrano de Córdoba. Defensor, número 4.",
      links: [
        {
          label: "Todo es imposible hasta que salís y jugás",
          href: "/todo-es-imposible-hasta-que-salis-y-jugas",
        },
      ],
    },
    {
      when: "2018",
      title: "Cursillo de la facultad. Empieza la carrera",
      note: "Todavía no sabía escribir una línea de código.",
    },
    {
      when: "2020",
      title: "Primera línea de código, en pandemia",
      note: "Belgrano a la mañana, la carrera a la noche. Nadie entendía ninguna de las dos.",
    },
    {
      when: "2021",
      title: "A los 21, Belgrano me deja libre",
      note: "Apuntes de HTML y CSS escritos a mano. En noviembre, una ruleta en C# que no vio nadie.",
      links: [
        {
          label: "El coraje de vivir tu propio camino",
          href: "/el-coraje-de-vivir-tu-propio-camino",
        },
      ],
    },
    {
      when: "2024",
      title: "A los 24 dejo el fútbol. 16 años en total",
      note: "Esta vez no me dejaron libre: lo dejé yo, con una hoja escrita a mano al lado.",
      links: [{ label: "Carta de mi yo del futuro", href: "/carta-de-mi-yo-del-futuro" }],
    },
    {
      when: "2024",
      title: "Primer trabajo profesional",
      note: "Una plataforma de logística: +40.000 entregas por mes, OAuth2 + OIDC, un template que llevó el setup de 15 días a medio día.",
    },
    {
      when: "2025",
      title: "Un café en Chacabuco: nace el equipo",
      note: "Tres años sin vernos con mi socio y una sobremesa que los vuelve a juntar. Acá nace el equipo, no el producto.",
      links: [{ label: "Un equipo no se busca. Se construye.", href: "/un-equipo-no-se-busca" }],
    },
    {
      when: "Mar 2026",
      title: "Nace Tegu",
      note: "Online en Córdoba Capital. Prensa nacional sin pagar un peso de pauta.",
      links: [
        { label: "¿Quién nos manda a hacer un marketplace?", href: "/quien-me-manda-a-hacer-un-marketplace" },
        { label: "La prensa", href: "/press" },
        { label: "tegu.ar", href: "https://tegu.ar" },
      ],
    },
  ],

  // Plan de Convergencia 2026 - 2027. Los números salen de la nota, tal cual.
  present: {
    title: "Plan de convergencia 2026 – 2027",
    convergence:
      "Construir una carrera sólida en producto, tecnología y estrategia, integrando ejecución técnica, pensamiento de producto, aprendizaje continuo y comunicación profesional en inglés.",
    hours: [
      { label: "Lunes a viernes", value: "2,5 h", note: "12,5 h en la semana" },
      { label: "Sábados", value: "4 h", note: "bloque extendido" },
      { label: "Domingos", value: "1 h", note: "reflexión / journaling" },
      { label: "Total semanal", value: "≈ 17,5 h" },
      { label: "Total mensual", value: "≈ 70 h", note: "≈ 60 h de promedio efectivo" },
    ],
    blocks: [
      {
        label: "Deep work",
        value: "Aprendizaje activo",
        note: "45 a 60 min de estudio intensivo: arquitectura, IA, economía aplicada.",
      },
      {
        label: "Aplicación práctica",
        value: "Implementar o documentar",
        note: "Una feature real, un mini-proyecto, un script.",
      },
      {
        label: "Reflexión / transferencia",
        value: "Enseñar o registrar",
        note: "Una nota de Obsidian o una publicación.",
      },
      {
        label: "Iteración semanal",
        value: "Ajustar dirección",
        note: "El loop de convergencia, todos los viernes.",
      },
    ],
    loop: "Cada 30 días reviso métricas, ajusto la rutina y redefino prioridades. El objetivo no es cumplir el plan, sino evolucionar con él.",
  },

  future: {
    destination:
      "Pasar de ingeniero que ejecuta a product engineer con visión: construir productos end to end, con criterio técnico y visión de negocio, no ejecutar tickets.",
    principles: [
      "Convergencia > dispersión",
      "Documentar es pensar dos veces",
      "Acción consistente > motivación variable",
      "Aprender, aplicar, enseñar",
      "Menos tiempo, más intención",
      "No perseguir cantidad, sino dirección",
    ],
    metrics: [
      { label: "Productividad", value: "% de tasks completadas", note: "Semanal" },
      { label: "Aprendizaje", value: "Nº de notas nuevas", note: "Semanal" },
      { label: "Retención", value: "Tarjetas revisadas (spaced repetition)", note: "Diario" },
      { label: "Output público", value: "1 publicación o reflexión", note: "Mensual" },
      { label: "Bienestar", value: "≥ 4 días por semana de descanso mental", note: "Semanal" },
    ],
    caveat:
      "Este plan está en curso y no está cumplido. Estoy a la mitad, hay una apuesta arriba de la mesa y todavía no hay resultado. No sé si va a salir. Lo publico mientras corre, no cuando termine: de un plan cumplido lo único que se puede copiar es el final, y el final no es la parte útil.",
  },

  // La ida la hace el artículo, que cierra linkeando a /plan. Esta es la vuelta.
  article: {
    label: "Cómo cambiar de carrera cuando sentís que ya es tarde",
    href: "/como-cambiar-de-carrera-cuando-sentis-que-ya-es-tarde",
  },
}
