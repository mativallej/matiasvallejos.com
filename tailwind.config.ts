import type { Config } from "tailwindcss"
import plugin from "tailwindcss/plugin"

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    // `sm`, `md` y `lg` los define el plugin de abajo. Si también estuvieran acá,
    // Tailwind los registra después y pisan a los del plugin.
    screens: { xl: "1280px", "2xl": "1536px" },
    extend: {
      fontFamily: {
        sans: ["var(--font-stix)", "Georgia", "serif"],
        serif: ["var(--font-stix)", "Georgia", "serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
        hand: ["var(--font-hand)", "cursive"],
      },
      // Los seis tamaños de las páginas de adentro. El número cambia con la pantalla y
      // está en `globals.css`; acá va sólo el interlineado.
      fontSize: {
        title: ["var(--t-title)", "1.15"],
        lead: ["var(--t-lead)", "1.4"],
        body: ["var(--t-body)", "1.65"],
        small: ["var(--t-small)", "1.55"],
        label: ["var(--t-label)", "1.5"],
        sign: ["var(--t-sign)", "1"],
      },
      borderRadius: {
        sm: "4px",
        md: "8px",
        lg: "12px",
        xl: "16px",
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    require("@tailwindcss/typography"),
    // Las hojas del libro de la home no tienen versión mobile: en el teléfono son
    // las de desktop, más chicas. Por eso adentro de `.bk-wide` los breakpoints
    // valen siempre. El `:where()` no suma especificidad, así que el orden de la
    // cascada es el mismo que en una pantalla grande.
    plugin(({ addVariant }) => {
      for (const [name, width] of Object.entries({ sm: 640, md: 768, lg: 1024 })) {
        addVariant(name, [`@media (min-width: ${width}px)`, ":where(.bk-wide) &"])
      }
    }),
  ],
}
export default config
