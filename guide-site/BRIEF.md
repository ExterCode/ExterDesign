---
id: guide-site/brief
title: design.externa.li brief
status: stable
version: 1.0.0
summary_fr: Brief complet pour construire le site de documentation du design system dans un autre dépôt.
---

# design.externa.li — build brief

> **FR —** Ce brief permet à un agent dans un autre dépôt de construire
> `design.externa.li` sans inventer le design. Le site doit utiliser le design
> system qu’il documente.

## Goal

Build the public documentation site for the externali ascii design system. It is
the reference for designers, engineers, and AI agents working on any
`externa.li` service. It must be fast, static, accessible, and strictly
monochrome.

## Non-goals

- No product dashboard.
- No blog, comments, login, or database.
- No second theme.
- No framework-specific component library in 1.0.0.
- No analytics beyond privacy-friendly aggregate counts, if any.

## Stack

- Astro, static output, no adapter.
- No client framework. Vanilla JavaScript modules for search, copy, drawer,
  filters, and demos.
- Markdown content generated from this folder at build time.
- Self-hosted versioned design-system assets built from this folder; the same
  immutable build is published to `assets.externa.li`.
- Deploy to GitHub Pages on `design.externa.li` from a generated `gh-pages`
  branch (`CNAME` + `.nojekyll`), published by GitHub Actions.

## Source of truth

The guide lives in `guide/` inside this folder. It reads the design-system
sources at the repository root at build time and pins the design version in
`guide/DESIGN_SYSTEM_VERSION`, which must match `VERSION`. Do not edit or copy
content into `guide/`; edit the sources here and rebuild. The generator fails
when the pinned version differs from `VERSION`.

## Visual direction

- Dogfood the `ext-*` components, tokens, cursor, and backdrop.
- The guide itself is a demonstration: no guide-only colors, fonts, or
  components.
- Dark, text-first, dense but readable.
- Sidebar navigation, content column, table of contents.
- Use ASCII diagrams for architecture and flows.
- The landing page may use the ASCII wordmark and the ambient backdrop. Content
  pages use a plain black surface for readability.

## Pages

See `PAGES.md`. Minimum:

```text
/                       overview + quick start
/foundations/           index
/foundations/color/
/foundations/typography/
/foundations/spacing-layout/
/foundations/borders-surfaces/
/foundations/ascii-glyphs/
/foundations/motion/
/foundations/accessibility/
/components/            index with filters
/components/button/
/components/...         one page per component
/patterns/              index
/patterns/upload/
/patterns/file-view/
/patterns/gallery/
/patterns/auth/
/patterns/admin/
/patterns/error-pages/
/resources/cdn/
/resources/csp/
/resources/changelog/
/ai/                    how to use this system with an agent
/about/                 brand, license, contributing
/404
```

## Required features

See `FEATURES.md`:

- sidebar navigation with active state;
- client-side search over titles, headings, and body text;
- table of contents per page;
- live component demos in isolated example pages;
- copy-to-clipboard for code blocks;
- do/don’t panels;
- token tables generated from `tokens.json`;
- version badge and changelog;
- responsive layout, keyboard navigation, reduced motion;
- print styles;
- sitemap, robots, canonical, Open Graph image, 404.

## Content rules

- Every page starts with a one-paragraph summary and a French summary line.
- Every component page follows `components/_template.md`.
- Every code block is copy-paste ready and tested.
- Every example links to its source file in `code/examples/`.
- Every rule links to its definition in `rules/`.
- No broken relative links. The build fails on broken links.

## Acceptance

See `ACCEPTANCE.md`. The site is done when:

- all pages build statically;
- search works without a server;
- every example renders and is accessible;
- `npm run check` passes;
- Lighthouse performance and accessibility are green;
- no CSP violations;
- no color pixels in screenshots;
- the site works at 320px, 200% zoom, reduced motion, and without JavaScript
  for content reading.

## Handoff

The guide folder includes:

- a `guide/README.md` with local development and deployment;
- a `guide/DESIGN_SYSTEM_VERSION` file pinned to the design version and checked
  against `VERSION`;
- a content generator that reads the root sources without duplicating them;
- a `guide/CONTENT_MAP.md` mapping guide routes to source docs;
- a `guide/QA.md` with the test matrix;
- `.github/workflows/pages.yml` publishing the static output to `gh-pages`.

GitHub Pages cannot set custom response headers. The guide therefore ships its
CSP in a `<meta http-equiv="Content-Security-Policy">` element; `frame-ancestors`,
HSTS, and custom `Cache-Control` headers are out of scope for Pages and belong
to the zone or upstream proxy.
