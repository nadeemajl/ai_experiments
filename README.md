# pulpcode

A small portfolio site for a technical software practice, built with
[Astro](https://astro.build). Static output, no client-side framework, no
database.

- **Work** — case studies for software projects
- **Writing** — Markdown blog with RSS
- **About** — practice, background, contact

## Run it

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static HTML in dist/
npm run preview  # serve the build locally
```

Requires Node 22.23+ (Astro 7).

## Structure

```text
src/
├── components/       Header, footer, list rows, writing filters
├── content/
│   ├── blog/         Markdown posts
│   └── projects/     Markdown case studies
├── content.config.ts Collection schemas (Zod)
├── data/site.ts      Name, description, email, links
├── layouts/          Base HTML document
├── lib/format.ts     Date and reading-time helpers
├── lib/taxonomy.ts   Tag/category collection and slugs
├── pages/
│   ├── index.astro
│   ├── work/         Index + dynamic project pages
│   ├── blog/         Index, posts, tag and category pages
│   ├── about.astro
│   ├── 404.astro
│   └── rss.xml.ts
└── styles/global.css Design tokens and all styling
```

## Adding content

### A blog post

Create `src/content/blog/my-post.md`:

```yaml
---
title: My post
description: One sentence for the index and meta tags.
pubDate: 2026-12-01
category: Tooling
tags: [notes]
draft: false
---

Body in Markdown.
```

The route is generated at `/blog/my-post/`; the filename becomes the slug.
The category and every tag get their own index at `/blog/category/<category>/`
and `/blog/tag/<tag>/`, using URL-safe slugs derived from the label. Tags and
categories are collected from published posts automatically, so no registry
needs updating.

### A project

Create `src/content/projects/my-project.md`:

```yaml
---
title: My project
summary: One sentence for the list.
year: 2026
role: Design, implementation
stack: [Rust, SQLite]
status: live        # live | wip | archived
order: 6
link: https://example.com      # optional
repo: https://github.com/...   # optional
---

Problem, approach, result.
```

Lower `order` appears first on the home page and work index.

### Site details

Edit `src/data/site.ts` for the name, description, email, GitHub URL, and
feed path. Also update `site` in `astro.config.mjs` before deploying, so
canonical URLs and the RSS feed use the real domain.

## Design

- Warm off-white paper and a single burnt-orange accent, with an automatic
  dark theme via `prefers-color-scheme`.
- System sans for text, system mono for metadata. No webfonts to load.
- One content column (max `60rem`, prose at `66ch`), thin rules instead of
  cards and shadows.
- Code blocks use Shiki's `css-variables` theme, mapped to the palette in
  `global.css`.
- Skip link, keyboard navigation, and visible focus rings; text colours are
  checked for contrast in both themes.

## Deploy

The build is fully static. Upload `dist/` to any static host, or connect the
repository to Netlify, Vercel, Cloudflare Pages, or GitHub Pages with
`npm run build` as the build command.
