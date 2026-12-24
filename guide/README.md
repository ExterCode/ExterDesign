---
id: guide/readme
title: Guide site — design.externa.li
status: stable
version: 1.0.0
summary_fr: Sous-projet Astro statique du guide, développement local, contrôles et déploiement GitHub Pages.
---

# Guide site — design.externa.li

> **FR —** Le dossier `guide/` construit le site de documentation statique
> `design.externa.li` à partir des sources du design system à la racine. Il
> dogfoode les mêmes tokens, le même CSS, le même curseur et le même fond que
> le design system.

## Architecture

- `scripts/generate-content.mjs` reads the repository root at build time
  (`foundations/`, `components/`, `patterns/`, `rules/`, `content/`,
  `implementation/`, `tokens/tokens.json`, `code/examples/`, `code/dist/`,
  `assets/brand/`) and writes `guide/.generated/site-data.json` and
  `guide/.generated/public/`.
- `.generated/public/` is the Astro `publicDir`: it combines the generated
  routes' assets (`themes/ascii/v1.0.0/`, `examples/`, `source/`, `brand/`,
  `search-index.json`, `sitemap.xml`, `robots.txt`) with the tracked files in
  `guide/public/` (`CNAME`, `.nojekyll`, `styles/externali-guide.css`,
  `scripts/externali-guide.js`).
- `DESIGN_SYSTEM_VERSION` MUST equal the root `VERSION`; the generator aborts
  otherwise. Do not edit generated files or duplicate root docs into
  `guide/src/`.
- Astro builds static output only (`output: "static"`, `trailingSlash: "always"`,
  `build.format: "directory"`, `inlineStylesheets: "never"`, no adapter, no
  client framework). There is no CSS import or bundling of the guide styles;

  they are linked directly from `/styles/` and `/scripts/`.
- `src/pages/index.astro` renders the overview (`site.home`), `[...slug].astro`
  renders the 61 generated routes, and `404.astro` renders the standalone 404.
  `BaseLayout.astro` supplies the header, sidebar, mobile drawer, table of
  contents, footer, search dialog, skip link, CSP meta, OG metadata, and
  versioned asset links.
- Components with a `page.example` render a live `iframe` from
  `/examples/<id>/` plus links to the isolated example and source HTML, and the
  generated token list (`page.tokensHtml`).
- Search is a static client-side index (`/search-index.json`) fetched on first
  open of the `<dialog>`, with `/search/` as the no-JS fallback page.
- `scripts/check-pages-output.mjs` validates the built output (routes, hosting
  files, canonical URLs, CSP meta, SRI hashes, examples, internal links,
  sitemap/robots/search index, and performance budgets).
- `scripts/preview.mjs` serves `guide/dist/` with trailing-slash directory
  redirects and a real 404 status.

## Commands

Run from `guide/` (PowerShell blocks `npm.ps1`; use `npm.cmd` or `cmd /c npm.cmd`):

```bash
npm install
npm run generate
npm run build
npm run check
npm run preview
```

The root package MUST be built before the guide build so `code/dist/` and
`manifest.json` exist:

```bash
npm run build
npm run check
```

from the repository root first.

## Deployment

GitHub Actions (`.github/workflows/pages.yml`) runs on every push to `main` (and
on manual dispatch):

1. `npm ci`, `npm run build`, `npm run check` at the root;
2. `npm ci`, `npm run build`, `npm run check` in `guide/`;
3. force-pushes `guide/dist/` to the generated `gh-pages` branch;
4. creates the repository Pages site if needed and points it at `gh-pages` /
   `/` with custom domain `design.externa.li` through the GitHub API.

GitHub Pages repository settings (created or updated by the workflow):

- **Source:** Deploy from a branch → `gh-pages` / `/ (root)`.
- **Custom domain:** `design.externa.li` (already shipped via `guide/dist/CNAME`).
- **Enforce HTTPS:** on after DNS validation.

DNS recommendation: `design` CNAME → `extercode.github.io`, DNS-only until the
certificate is issued, then enable Enforce HTTPS. `guide/dist/.nojekyll` keeps
GitHub Pages from running Jekyll on the generated output.

GitHub Pages does not support custom response headers. The guide ships its CSP
through `<meta http-equiv="Content-Security-Policy">` (see `BaseLayout.astro`
and `generate-content.mjs`); `frame-ancestors`, HSTS, and custom `Cache-Control`
headers belong to the zone/proxy if needed later. All CSS, JS, fonts, and
example assets are self-hosted under the site origin; `assets.externa.li`
remains the optional R2 CDN for consumers.

## Files

- [README.md](README.md) — this file
- [QA.md](QA.md) — validation matrix and evidence
- [CONTENT_MAP.md](CONTENT_MAP.md) — routes mapped to root sources
- [BRIEF.md](../guide-site/BRIEF.md) — guide brief
- [deployment.md](../implementation/deployment.md) — build, R2, and Pages deployment
- [csp.md](../implementation/csp.md) — CSP/SRI target and guide meta policy
