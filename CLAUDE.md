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

Personal-brand site built on **Next.js 16 (App Router) + React 19 + Tailwind + next-intl**.

### Internationalization is the dominant architectural concern

- Locales `en` and `es` are defined in `src/i18n/routing.ts` with `localePrefix: "as-needed"` (default `en` has no prefix, `/es/...` for Spanish).
- All user-facing routes live under `app/[locale]/` — `page.tsx`, `about/`, `blog/`, `building-in-public/`, `case-study/`, `open-source/`, `products/`, `notes/`, `plan/`, `reading/`, `reflexiones/`, `[slug]/`, plus the root `layout.tsx`. The top-level `app/page.tsx`, `app/layout.tsx`, etc. shown as deleted in `git status` are intentionally removed in favor of the locale-scoped tree — do not recreate them.
- Translation messages live in `messages/en.json` and `messages/es.json`, loaded by `src/i18n/request.ts`.
- Routing middleware is in `proxy.ts` at the repo root. Next.js 16 renamed `middleware.ts` to `proxy.ts`; do not rename it back. It uses `createMiddleware(routing)` from `next-intl/middleware` and matches `/((?!api|_next|_vercel|.*\\..*).*)`.
- Use the wrapped navigation helpers from `src/i18n/navigation.ts` (`Link`, `redirect`, `usePathname`, `useRouter`, `getPathname`) for any locale-aware navigation rather than `next/link` / `next/navigation` directly.
- `next.config.mjs` wires next-intl via `createNextIntlPlugin("./src/i18n/request.ts")`.

### Content layer

- **Blog posts** are Markdown files in `content/blog/` with gray-matter frontmatter (`title`, `description`, `date`, `tags`, `category`, `featured`, `twitterUrl`). `src/lib/blog.ts` is the single source of truth for reading/rendering them — it composes `unified` + `remark-parse` + `remark-gfm` + `remark-rehype` + `rehype-slug` + `rehype-autolink-headings` + `rehype-stringify`, and computes `readTime` at 200 wpm. Pages should call `getAllPosts`, `getAllPostSlugs`, or `getPostBySlug` rather than re-reading the filesystem.
- **Other content** (products, books, articles, `now`) is in plain TS modules under `src/data/` — edit those files directly to update site content.

### Component layout

- The home (`app/[locale]/page.tsx`) is a horizontal book: one sheet per section, plus a
  shared notes board as the last one. The engine and its CSS live in `src/components/book/`;
  sheet names are in `sheets.ts` and in `Book.*` in both message files. The sheets have no
  mobile version: on a phone they are the desktop ones, scaled, with zoom (pinch, tap or
  `− 100% +`).
- Pages meant to be read (articles, reflexiones, notes, case studies) all go through
  `src/components/reading.tsx`; lists of rows (name, thin line, value) use
  `src/components/row.tsx`; `/products` and `/reading` share the `Card` in `project-card.tsx`.
  Reuse those instead of adding a new layout.
- Text sizes on inner pages are six, and no more: `text-title`, `text-lead`, `text-body`,
  `text-small`, `text-label`, `text-sign`. They are `--t-*` in `src/styles/globals.css` and
  shrink on phones there, so don't write a size by hand. The home sheets keep their own
  sizes, because they scale as a whole.
- The site is light only and has no colour tokens: colours are written where they are used.
  Paper `#fafaf9`, table `#efedea`, ink `#12100e`, soft greys `#57534e` / `#6b6560`, orange
  `#fb923c` (`#b84d1e` for text). STIX for text, JetBrains Mono in lowercase for labels.
  `/building-in-public` uses the same palette but keeps its own CSS, and scrolls vertically
  on every screen.
- Styling: Tailwind CSS, `tailwindcss-animate`, `@tailwindcss/typography` (its overrides are
  in `src/styles/prose.css`), plus `framer-motion` for motion.
- The notes board talks to Supabase only from `app/api/notes/route.ts`. The table is closed;
  access goes through the functions in `supabase/migrations/`. It needs `SUPABASE_URL` and
  `SUPABASE_PUBLISHABLE_KEY`.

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
- `@vercel/analytics` is wired in; production deploys are on Vercel. Microsoft Clarity
  (`src/components/clarity.tsx`) runs only in production and loads on the
  first gesture. New forms with personal data carry `data-clarity-mask`.
