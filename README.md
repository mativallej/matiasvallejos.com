# matiasvallejos.com

[![Follow @mativallej_ on X](https://img.shields.io/twitter/follow/mativallej_?style=social)](https://x.com/mativallej_)
![Top language](https://img.shields.io/github/languages/top/mativallej/matiasvallejos.com?color=1081c2)
![Stars](https://img.shields.io/github/stars/mativallej/matiasvallejos.com.svg)
![Forks](https://img.shields.io/github/forks/mativallej/matiasvallejos.com.svg)

The personal site of Matías Vallejos, founder of [Tegu](https://tegu.ar) and co-founder of [Docta Valley](https://www.doctavalley.com.ar). In English and Spanish.

**Live:** [matiasvallejos.com](https://matiasvallejos.com) · [matiasvallejos.com/es](https://matiasvallejos.com/es)

[![Matias Vallejos is an entrepreneur from Córdoba, founder of Tegu and co-founder of Docta Valley](public/og-en.jpg)](https://matiasvallejos.com)

## The idea

The home is a book you browse sideways, one sheet per section. An orange ball leaves the cover and travels through it: it becomes the dot in "tegu.", the "o" in "products" and the centre of the notes graph.

- **Read it like a Kindle.** Sheets turn horizontally, on phones too, where you can also zoom.
- **Draw on it like Excalidraw.** Pencil, highlighter, shapes, text and notes. Pieces can be picked up and moved.
- **Explore the notes like Obsidian.** Books and their concepts, in a graph.
- **Leave a note.** The last sheet is a board shared by every visitor.

Inspired by [rauno.me](https://rauno.me), [iprados.com](https://www.iprados.com), Excalidraw and Kindle.

### Keyboard shortcuts on the home

| Key | Tool | Key | Tool |
| --- | --- | --- | --- |
| `H` | Hand | `A` | Arrow |
| `V` | Select and move | `T` | Text |
| `P` | Pencil | `N` | Note |
| `M` | Highlighter | `E` | Eraser |
| `R` | Rectangle | `L` | See everything as lines |
| `O` | Oval | | |

## Run it

You need Node.js 20.9 or later.

```bash
git clone https://github.com/mativallej/matiasvallejos.com.git
cd matiasvallejos.com
npm install
npm run dev
```

It opens at [localhost:3000](http://localhost:3000). Use `npm`: `package-lock.json` is the lockfile that is kept up to date.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build. It ignores type errors |
| `npm run start` | Serves the production build |
| `npx tsc --noEmit` | Type check |
| `node scripts/seo-watch.mjs` | Checks the sitemap, metadata, 404s and `robots.txt`. Add `--base <url>` for a local build |
| `node scripts/lighthouse-watch.mjs --base <url>` | Mobile Lighthouse, median of 5 runs |
| `node scripts/sync-notes.mjs <vault>` | Copies book notes from an Obsidian vault into `content/` |

There is no test runner.

### Environment variables

Only the notes board needs them. Everything else works without a `.env.local`.

```bash
SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=
```

To run your own board, apply the files in `supabase/migrations/` to a Supabase project, in order. The table is closed: the browser talks to `app/api/notes`, which only calls the functions defined there.

## Stack

- **Next.js 16** (App Router), **React 19** and **TypeScript**
- **Tailwind CSS**, with no component library
- **next-intl** for English and Spanish
- **Framer Motion** for motion, **matter-js** for the balls that fall and bounce, **perfect-freehand** for the pencil
- **unified**, **remark** and **rehype** for Markdown
- **Supabase** for the notes board
- **Vercel** for hosting and analytics. Microsoft Clarity loads in production only, on the first gesture

## Where things live

```
app/
  [locale]/            Every page, in both languages
  api/                 Notes board and GitHub stats
content/
  blog/                Articles
  reflexiones/         Reflections
  notes/  concepts/    Book notes and their concepts
docs/seo/              SEO decisions and measurements
messages/              Interface copy: en.json and es.json
public/                Images, audio and video
scripts/               Checks and the notes sync
src/
  components/book/     The home: engine, drawing tools and sheet list
  components/          The sections and shared pieces
  data/                Products, open source, press, books, plan, links
  i18n/                Routing and navigation helpers
  lib/                 Markdown, SEO, schema, drawing and board logic
  styles/              Text sizes and prose
supabase/migrations/   Notes board
proxy.ts               Locale routing. Next.js 16 renamed middleware.ts to this
```

## Add content

**An article.** Create `content/blog/your-slug.md`. It is published at `/your-slug` and `/es/your-slug`, and the reading time is calculated for you.

```md
---
title: "Your title"
description: "One line"
date: "2026-12-30"
tags: ["product"]
category: "engineering"
featured: false
---

Your text.
```

**A reflection.** Create a file in `content/reflexiones/` with only `title` and `date`.

**A product, book, link or press mention.** Edit its file in `src/data/`.

**Interface copy.** Add the key to both `messages/en.json` and `messages/es.json`. If a client component uses a new namespace, list it in that page's `<Messages also={[...]}>`: each page sends only the copy it needs.

**A sheet on the home.** Add it to `src/components/book/sheets.ts` and to `app/[locale]/page.tsx`.

## Conventions

- Pages live under `app/[locale]/`. Don't add routes without a locale.
- For links and navigation, use `src/i18n/navigation.ts` instead of `next/link` and `next/navigation`.
- Pages meant to be read share `src/components/reading.tsx`. Lists of rows share `src/components/row.tsx`.
- Inner pages use six text sizes, from `text-title` to `text-sign`. They are defined in `src/styles/globals.css`.
- Don't delete a URL: redirect it in `next.config.mjs`.
- Before touching metadata, the sitemap or redirects, read [`docs/seo/README.md`](docs/seo/README.md).

[`CLAUDE.md`](CLAUDE.md) has the longer version.

## Contributing

Ideas and fixes are welcome, especially on accessibility and translations. Fork the repository, make your change in both languages, run `npx tsc --noEmit` and `npm run build`, and open a pull request.

## Contact

[matiasvallejos.com](https://matiasvallejos.com) · [X](https://x.com/mativallej_) · [LinkedIn](https://www.linkedin.com/in/mativallej/) · [GitHub](https://github.com/mativallej)

## License

[MIT](https://opensource.org/license/mit)
