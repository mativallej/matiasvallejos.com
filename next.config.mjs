import createNextIntlPlugin from "next-intl/plugin"

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts")

const isProd = process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_SITE_URL?.startsWith("http://localhost")

const securityHeaders = [
  // HSTS — only emit on production hosts. Sending it on localhost causes
  // Chrome to upgrade subsequent HTTP requests to HTTPS, which breaks
  // Lighthouse's robots.txt fetcher among other things.
  ...(isProd
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  // La imagen para compartir de /building-in-public se regenera en runtime cada 6 h y
  // lee con fs las tipografías, los logos y el contenido del repo. Sin esto el deploy
  // puede no incluirlos y la regeneración falla en producción.
  outputFileTracingIncludes: {
    "/api/bip-card/**": ["./assets/**/*", "./content/**/*"],
  },
  experimental: {
    // El CSS son 15,6 KB en un <link> que bloquea el render: el navegador no
    // pinta nada hasta bajarlo. Inline lo mete en el HTML y el primer pintado
    // deja de depender de un round-trip. Lighthouse lo contaba como 110 ms.
    inlineCss: true,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ]
  },
  // /books fue la url publica hasta diciembre 2026; esta en el sitemap viejo
  // y en links externos, asi que se redirige en vez de romperse.
  async redirects() {
    return [
      { source: "/books", destination: "/reading", permanent: true },
      { source: "/es/books", destination: "/es/reading", permanent: true },
      // /products fue la url de proyectos y hoy devuelve 404 con 33 impresiones en
      // posicion 5,94. Un 404 tira la posicion y no vuelve cuando republicas.
      { source: "/products", destination: "/projects", permanent: true },
      { source: "/es/products", destination: "/es/projects", permanent: true },
    ]
  },
}

export default withNextIntl(nextConfig)
