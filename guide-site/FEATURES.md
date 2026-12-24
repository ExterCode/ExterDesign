---
id: guide-site/features
title: Guide features
status: stable
version: 1.0.0
summary_fr: Fonctionnalités obligatoires du site design.externa.li et comportements attendus.
---

# Features

> **FR —** Le guide doit être statique, rapide, cherchable et accessible. Les
> démos sont isolées, le code est copiable, les tokens sont générés.

## Search

- Build-time index: title, description, headings, body text, component id.
- Client-side, no network request after load.
- Keyboard shortcut `/` focuses the input; Escape clears.
- Results grouped by section.
- Highlight the query in the excerpt.
- Empty state with a clear action.
- No fuzzy matching that surprises; prefix and substring are enough.

## Table of contents

- Generated from `h2` and `h3`.
- Sticky on desktop, collapsible on mobile.
- Active heading follows scroll.
- `aria-current="location"` on the active link.

## Live examples

- Each example is a standalone HTML page under `/examples/<id>/`.
- The guide embeds it in an `<iframe>` with a title and a fixed height.
- The iframe uses the same origin and CSP; no `srcdoc`.
- A “open in new tab” link is visible.
- The example page includes the local CSS and, when needed, the cursor script.
- No example depends on the guide’s layout CSS.

## Code blocks

- Syntax highlighting is monochrome only. Do not import a colored theme.
- Copy button with `[ copy ]` / `[ok] copied`.
- Copy uses the Clipboard API with a fallback to a selected textarea.
- The code is the exact source, not a retyped snippet.
- Long lines scroll horizontally; do not wrap code.

## Token viewer

- Generated from `tokens/tokens.json`.
- Group by color, typography, space, layout, border, motion, z.
- Show token name, value, and usage.
- Copy token name button.
- Color swatches are text blocks with a 1px border, not images.

## Do/don’t panels

- Two columns on desktop, stacked on mobile.
- Each panel has a title, a live or static example, and a short reason.
- Do examples use `[ok]`; don’t examples use `[!]`.
- No color difference between the two.

## Version badge

- Shows the current design version.
- Links to the changelog.
- On component pages, shows `since` and `status`.
- Deprecated components show `[!] DEPRECATED` and a migration link.

## Navigation

- Sidebar groups, active state with `>`.
- Mobile drawer with focus trap and Escape.
- Breadcrumbs on detail pages.
- Previous/next links at the bottom of detail pages.

## Accessibility

- Skip link.
- Landmarks: header, nav, main, aside, footer.
- Keyboard-operable search, drawer, tabs, and code copy.
- Focus visible everywhere.
- Reduced motion disables smooth scroll and backdrop animation.
- Print styles: hide navigation, show content, black on white.

## Performance

- Static HTML, no client framework.
- CSS under 60 KB uncompressed for the guide.
- JS under 20 KB gzip for search + copy + drawer.
- Font preload and `font-display: swap`.
- Images: only the OG card and user-provided screenshots, optimized.
- Lighthouse: performance ≥ 95, accessibility 100, best practices ≥ 95, SEO 100.

## SEO

- Unique title and description per page.
- Canonical URL.
- Open Graph and Twitter card.
- `sitemap.xml` and `robots.txt`.
- `noindex` on examples and 404.
- Structured data only if it is accurate; do not fake FAQ schema.
