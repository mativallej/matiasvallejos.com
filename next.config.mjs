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
  // El globito de desarrollo tapa las herramientas del libro en el teléfono. Los
  // errores se siguen mostrando.
  devIndicators: false,
  typescript: {
    ignoreBuildErrors: true,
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
      // La url de los proyectos es /products desde el 2026-12-30 (Matias). Antes fue
      // /projects y, por un dia, /crafts. Las dos van directo, sin cadena, y con las
      // fichas de cada proyecto.
      { source: "/crafts/:slug*", destination: "/products/:slug*", permanent: true },
      { source: "/es/crafts/:slug*", destination: "/es/products/:slug*", permanent: true },
      { source: "/projects/:slug*", destination: "/products/:slug*", permanent: true },
      { source: "/es/projects/:slug*", destination: "/es/products/:slug*", permanent: true },
      // El indice de reflexiones paso a ser una seccion de /blog el 2026-12-29.
      // Las reflexiones sueltas siguen en /reflexiones/<slug>: esto es la raiz sola.
      { source: "/reflexiones", destination: "/blog#reflexiones", permanent: true },
      { source: "/es/reflexiones", destination: "/es/blog#reflexiones", permanent: true },
      // Prensa paso a ser la tercera seccion de /blog el 2026-12-29.
      { source: "/press", destination: "/blog#prensa", permanent: true },
      { source: "/es/press", destination: "/es/blog#prensa", permanent: true },
      // El Wrapped salio en /wrapped-2026 el 2026-12-26 y ese mismo dia paso a ser la
      // pagina de building in public: el link ya estaba compartido.
      { source: "/wrapped-2026", destination: "/building-in-public", permanent: true },
      { source: "/es/wrapped-2026", destination: "/es/building-in-public", permanent: true },
      // El CV viejo ("Product Engineer"): lo borro Matias el 2026-12-30.
      { source: "/Profile.pdf", destination: "/about", permanent: true },
      // La imagen vieja de compartir. Lo que ya se compartio la sigue pidiendo por su url.
      { source: "/og-1200x630.jpg", destination: "/og-en.jpg", permanent: true },
      { source: "/og-1536x1024.jpg", destination: "/og-es.jpg", permanent: true },
    ]
  },
}

export default withNextIntl(nextConfig)
