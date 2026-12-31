import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Matias Vallejos",
    short_name: "Matias",
    description:
      "Founder of Tegu and co-founder of Docta Valley. Building product from Córdoba, Argentina.",
    start_url: "/",
    display: "standalone",
    background_color: "#fafaf9",
    theme_color: "#fafaf9",
    icons: [
      { src: "/images/mv-192.png", sizes: "192x192", type: "image/png" },
      { src: "/images/mv-512.png", sizes: "512x512", type: "image/png" },
      // Android lo recorta a círculo: acá el monograma entra en el 80% del centro.
      { src: "/images/mv-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  }
}
