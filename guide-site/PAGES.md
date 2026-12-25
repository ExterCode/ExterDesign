---
id: guide-site/pages
title: Guide page specifications
status: stable
version: 1.0.0
summary_fr: Spécification page par page du site design.externa.li.
---

# Page specifications

> **FR —** Chaque page du guide a un objectif, un contenu minimal et des
> composants obligatoires. Les exemples sont vivants et copiables.

## `/` — Overview

- ExterDesign ASCII wordmark, one-sentence mission.
- Quick start: install, link the CSS, set `data-ext-theme`, add the cursor.
- Three cards: Foundations, Components, Patterns.
- Version badge and changelog link.
- “Read this first” for AI agents.
- The ambient backdrop is allowed here only.

## `/foundations/`

- Index of the nine foundation pages with one-line summaries.
- A compact token preview table.
- Link to `tokens.json`.

## `/foundations/color/`

- Palette table with swatches rendered as text blocks.
- Contrast table.
- Semantic state examples with glyphs.
- Do/don’t: no hue, no color-only state.

## `/foundations/typography/`

- Font specimen at each size.
- Weight rule: 400 only.
- Line length and tracking examples.
- ASCII art sizing formula.
- Font license link.

## `/foundations/spacing-layout/`

- Spacing scale visualization.
- Container widths.
- Breakpoint table.
- App shell wireframe in ASCII.

## `/foundations/borders-surfaces/`

- Border and surface examples.
- Panel anatomy.
- Depth without shadow.
- Forbidden examples.

## `/foundations/ascii-glyphs/`

- Glyph vocabulary table.
- Copyable snippets.
- Accessibility pairing examples.
- Wordmark variants.

## `/foundations/motion/`

- Duration and easing tokens.
- Allowed/forbidden motion.
- Reduced-motion demo.
- Backdrop and cursor notes.

## `/foundations/accessibility/`

- Contrast, focus, keyboard, forms, touch, motion.
- Test matrix.
- Screen reader notes.
- Link to `rules/review-checklist.md`.

## `/components/`

- Searchable/filterable index.
- Status badge, one-line summary, preview thumbnail rendered with HTML.
- Group by category: shell, actions, forms, data, feedback, navigation.

## `/components/<id>/`

Use `components/_template.md` as the content model. Required:

- live example in an isolated page;
- markup and CSS code blocks with copy buttons;
- states table;
- do/don’t side by side;
- accessibility notes;
- tokens used;
- related components.

## `/patterns/`

- Index with a wireframe for each pattern.
- Link to the components used.

## `/patterns/<id>/`

- ASCII wireframe.
- Flow and states.
- Components used.
- Copy examples.
- Security and accessibility notes.

## `/resources/cdn/`

- CDN paths, versioning, cache, CORS.
- Copyable `<link>` and `<script>` snippets with SRI placeholders.
- Version selector (current only in 1.0.0).

## `/resources/csp/`

- Target CSP for `share`.
- Design-system assets vs separate media origin.
- SRI and font preload.
- Checklist.

## `/resources/changelog/`

- Rendered `CHANGELOG.md`.
- Version and date.
- Breaking changes highlighted with `[!]`.

## `/ai/`

- How to use this design system with an agent.
- Read order and context recipes.
- Copyable prompt blocks.
- “Do not invent” contract.
- Link to `AGENTS.md`, `AI-CONTEXT.md`, and `manifest.json`.

## `/about/`

- Brand architecture.
- License.
- Contributing.
- Contact.

## `/404`

- Wordmark, `404 / NOT FOUND`, link home.
- No auto-redirect.
- `noindex`.

## Global elements

- Skip link.
- Header with `design.externa.li` brand, search, version.
- Sidebar with active state.
- Footer with status, copyright, links.
- Print styles for content pages.
- Open Graph image and metadata.
- `sitemap.xml`, `robots.txt`.
