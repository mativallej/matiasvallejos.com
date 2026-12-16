import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Matias Vallejos",
    short_name: "Matias",
    description:
      "Entrepreneur. Co-founder of Tegu and Docta Valley. Building product from Córdoba, Argentina.",
    start_url: "/",
    display: "standalone",
    background_color: "#080706",
    theme_color: "#080706",
    icons: [
      {
        src: "/images/emoji.webp",
        sizes: "96x96",
        type: "image/webp",
      },
      {
        src: "/images/emoji-180.webp",
        sizes: "180x180",
        type: "image/webp",
      },
      {
        src: "/images/emoji-512.webp",
        sizes: "512x512",
        type: "image/webp",
        // `any`, no `maskable`. Un icono maskable necesita zona segura —el contenido
        // dentro del 80% central— porque Android lo recorta a circulo o squircle.
        // No hay un asset con ese padding: declararlo igual significa publicar un
        // icono que se va a ver cortado. Si alguna vez se genera uno, va como una
        // entrada aparte con `purpose: "maskable"`.
        purpose: "any",
      },
    ],
  }
}
