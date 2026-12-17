# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start the Next.js dev server
- `npm run build` — production build (note: `next.config.mjs` sets `typescript.ignoreBuildErrors: true`, so `tsc --noEmit` is the only way to catch type errors)
- `npm run start` — serve the production build
- `npm run lint` — ESLint over the repo
- No test runner is configured.

Package manager: both `package-lock.json` and `pnpm-lock.yaml` exist; `package-lock.json` is the recently regenerated one, so prefer `npm`.

## Architecture

Personal-brand site built on **Next.js 16 (App Router) + React 19 + Tailwind + shadcn/ui (Radix) + next-intl**.

### Internationalization is the dominant architectural concern

- Locales `en` and `es` are defined in `src/i18n/routing.ts` with `localePrefix: "as-needed"` (default `en` has no prefix, `/es/...` for Spanish).
- All user-facing routes live under `app/[locale]/` — `page.tsx`, `about/`, `blog/`, `books/`, `products/`, `writing/`, `design-system/`, `[slug]/`, plus the root `layout.tsx`. The top-level `app/page.tsx`, `app/layout.tsx`, etc. shown as deleted in `git status` are intentionally removed in favor of the locale-scoped tree — do not recreate them.
- Translation messages live in `messages/en.json` and `messages/es.json`, loaded by `src/i18n/request.ts`.
- Routing middleware is in `proxy.ts` at the repo root. Next.js 16 renamed `middleware.ts` to `proxy.ts`; do not rename it back. It uses `createMiddleware(routing)` from `next-intl/middleware` and matches `/((?!api|_next|_vercel|.*\\..*).*)`.
- Use the wrapped navigation helpers from `src/i18n/navigation.ts` (`Link`, `redirect`, `usePathname`, `useRouter`, `getPathname`) for any locale-aware navigation rather than `next/link` / `next/navigation` directly.
- `next.config.mjs` wires next-intl via `createNextIntlPlugin("./src/i18n/request.ts")`.

### Content layer

- **Blog posts** are Markdown files in `content/blog/` with gray-matter frontmatter (`title`, `description`, `date`, `tags`, `category`, `featured`, `twitterUrl`). `src/lib/blog.ts` is the single source of truth for reading/rendering them — it composes `unified` + `remark-parse` + `remark-gfm` + `remark-rehype` + `rehype-slug` + `rehype-autolink-headings` + `rehype-stringify`, and computes `readTime` at 200 wpm. Pages should call `getAllPosts`, `getFeaturedPosts`, `getAllPostSlugs`, or `getPostBySlug` rather than re-reading the filesystem.
- **Other content** (products, books, articles, `now`) is in plain TS modules under `src/data/` — edit those files directly to update site content.

### Component layout

- `src/components/` holds page-section components (`hero`, `products`, `writing`, `books`, `latest-tweets`, `now`, `contact`, `navbar`, `footer`, `locale-switcher`, `dashboard`, `project-card`, etc.) consumed by route pages in `app/[locale]/`.
- shadcn/ui is configured via `components.json`; primitives live under `src/components/ui/` (Radix-based). Use `cn` from `src/lib/utils.ts` for class composition.
- Styling: Tailwind CSS, `tailwindcss-animate`, `@tailwindcss/typography`, plus `framer-motion` for motion. `next-themes` provides theming.

### SEO y entidad

El objetivo declarado del sitio no es tráfico: es que Google entienda que **"Matias
Vallejos" es una persona concreta** y que este sitio es su casa. Eso cambia qué se
mide y qué se puede tocar.

- **La puerta es [`docs/seo/README.md`](docs/seo/README.md).** Leerla antes de tocar
  metadata, `src/lib/schema.ts`, `app/sitemap.ts`, `public/robots.txt` o los
  `redirects()` de `next.config.mjs`.
- **Las decisiones abiertas están en `docs/seo/DECISIONES.md` y las cierra Matías.**
  Un agente **nunca** escribe un hecho sobre él —`jobTitle`, `alternateName`, nombre
  legal, `sameAs`, una cifra— que no esté ya en el sitio o en ese archivo.
- **Una URL no se borra: se redirige.** Precedente en `next.config.mjs` (`/books` →
  `/reading`), y el 301 y la salida del sitemap van en el mismo commit.
- `node scripts/lighthouse-watch.mjs --base http://localhost:3123` mide Lighthouse
  móvil sobre un build local, **mediana de 5 corridas**. Una corrida sola no es un
  dato: sobre el mismo build dieron 47 y 90 (`docs/seo/ANTIPATRONES.md` E2). Sale con
  código 1 si accesibilidad, SEO o best practices bajan de 100.
- `node scripts/seo-watch.mjs` es el trip-wire: sitemap, canarios, 404, `robots.txt`,
  cortes de title/description y el grafo de entidad. Sale con código 1 si rompe una
  invariante. Con `--append` escribe la fila en `docs/seo/measure/`.
- Skills: `mv-seo-audit` (mide, read-only) · `mv-measure-snapshot` (recibe exports) ·
  `mv-seo-fix` (aplica, nunca agendada). **El que mide no aplica.**

### Build/runtime notes

- **The Next.js image optimizer is on.** `next.config.mjs` no longer sets
  `images.unoptimized`, so `<Image>` is served through `/_next/image`. Markdown
  images don't go through `<Image>`, so `src/lib/rehype-images.ts` rewrites them to
  the optimizer and adds `loading="lazy"`; it's wired into all three Markdown
  pipelines (`blog.ts`, `notes.ts`, `reflexiones.ts`). Without it a single post
  shipped 914 KB of raw images — `docs/seo/ANTIPATRONES.md` E3.
- TypeScript build errors are ignored at `next build`; rely on the editor / `tsc --noEmit` for type safety.
- `@vercel/analytics` is wired in; production deploys are on Vercel.
