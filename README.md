# externali ascii design system

> **FR —** Ce dossier est la source de vérité portable du design system ASCII
> d’externa.li. Il contient les règles, les tokens, les composants, le code, le
> brief et le sous-projet `guide/` qui construit et publie `design.externa.li`.
> Les préfixes publics sont `ext-*`, `--ext-*` et `externali-*` ; le préfixe
> `externa-*` est interdit pour les éléments du design system.

**Version:** 1.0.0  
**Status:** stable foundations, P0 components  
**Audience:** designers, frontend engineers, AI agents  
**Canonical source:** this folder

## What this folder is

`design/` is a self-contained, framework-agnostic design system package. It is
not part of the public `externa.li` build and must never be copied into
`public/`. It can be moved to a dedicated `externali-design` repository without
rewriting its contents.

It contains:

- the hard rules and prohibitions of the ASCII visual language;
- machine-readable design tokens and generated CSS;
- component specifications with copy-paste HTML, CSS, and examples;
- page patterns for `share.externa.li`;
- the vanilla JavaScript modules for the glyph cursor and the ASCII backdrop;
- the font and brand assets (favicon, Apple touch icon, OG card, wordmark text);
- the brief and acceptance criteria for `design.externa.li`;
- the `guide/` Astro static-site subproject that consumes these sources and
  publishes `design.externa.li` to GitHub Pages;
- prompts, checklists, and validation scripts for AI-assisted work.

## Naming contract

| Thing | Convention | Example |
| --- | --- | --- |
| CSS class | `ext-*` BEM | `ext-button ext-button--primary` |
| CSS custom property | `--ext-*` | `--ext-fg-muted` |
| Data attribute | `data-ext-*` | `data-ext-theme="ascii"` |
| JavaScript file | `externali-*` | `externali-ascii-cursor.js` |
| CSS file | `externali-*` | `externali-ascii.min.css` |
| npm package | `@externali/*` | `@externali/ascii` |
| Documentation id | `area/name` | `component/button` |
| Rule id | `R-AREA-NNN` or `M-AREA-NNN` | `R-COLOR-001` |

The string `externa-` must not be used as a prefix for classes, tokens, files,
packages, or data attributes. `externa.li` remains the domain name and may
appear in prose, URLs, and metadata.

## Read order

Humans and agents should read these first:

1. `AGENTS.md` — the contract for AI agents.
2. `AI-CONTEXT.md` — the compact context.
3. `tokens/tokens.json` — the canonical values.
4. `rules/forbidden.md` — the hard bans.
5. The specific foundation, component, or pattern needed for the task.

## Build

```bash
cd design
npm install
npm run build
npm run check
```

`npm run build` writes CSS, JavaScript, the font copy, and a manifest with SRI
hashes to `code/dist/`. `npm run check` validates docs, tokens, CSS, links, and
the examples.

## Guide site

`guide/` is an Astro static subproject that reads the root sources directly; do
not duplicate docs in `guide/src`. `guide/DESIGN_SYSTEM_VERSION` must match
`VERSION`.

```bash
cd guide
npm install
npm run build
npm run check
npm run preview
```

`npm run build` generates `.generated/` and `dist/` (routes, examples, token
viewer, search index, sitemap, robots, `CNAME`, `.nojekyll`). `npm run check`
validates routes, CSP/SRI, links, budgets, and output. A push to `main` runs
`.github/workflows/pages.yml`, builds and checks both packages, then publishes
`guide/dist/` to the generated `gh-pages` branch served at
`https://design.externa.li`. See `guide/README.md`, `guide/QA.md`,
`guide/CONTENT_MAP.md`, and `implementation/deployment.md`.

## Versioned assets

Published assets are immutable and versioned under `design.externa.li`:

```text
https://design.externa.li/assets/themes/ascii/v1.0.0/css/externali-ascii.min.css
https://design.externa.li/assets/themes/ascii/v1.0.0/js/externali-ascii-cursor.min.js
https://design.externa.li/assets/themes/ascii/v1.0.0/js/externali-ascii-backdrop.min.js
https://design.externa.li/assets/themes/ascii/v1.0.0/fonts/ascii-mono.woff2
https://design.externa.li/assets/themes/ascii/v1.0.0/manifest.json
```

Serve user media from a separate origin; never allow the user-media origin in
`script-src`.

## Scope

In scope: foundations, tokens, P0 components, page patterns, cursor, backdrop,
the `guide/` documentation site for `design.externa.li`, validation.

Out of scope for 1.0.0: `share` integration, sound, framework-specific wrappers,
Figma libraries, and the dormant neon theme.

## License

The code in this folder is part of the externa.li project. The embedded font is
IBM Plex Mono under the SIL Open Font License; see `assets/fonts/LICENSE`.
