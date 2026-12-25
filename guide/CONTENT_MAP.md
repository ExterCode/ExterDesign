---
id: guide/content-map
title: Guide content map
status: stable
version: 1.0.0
summary_fr: Correspondance entre les routes du guide et les sources du design system.
---

# Guide content map

> **FR —** Chaque route de `design.externa.li` est générée au build depuis les
> sources racine. Ne dupliquez pas ces documents dans `guide/src`.

`guide/scripts/generate-content.mjs` reads the repository root at build time and
writes `guide/.generated/`. The table lists the source of every emitted route.
Source documents are also copied under `/source/` for the “View source” links,
and examples under `/examples/<id>/` are built from `code/examples/<id>.html`.

| Route | Root source | Notes |
| --- | --- | --- |
| `/` | `guide-site/` brief + generator home data; rendered by `guide/src/pages/index.astro` | Overview, quick start, backdrop (home only) |
| `/foundations/principles/` | `foundations/principles.md` | foundation |
| `/foundations/brand-and-voice/` | `foundations/brand-and-voice.md` | foundation |
| `/foundations/color/` | `foundations/color.md` | foundation |
| `/foundations/typography/` | `foundations/typography.md` | foundation |
| `/foundations/spacing-layout/` | `foundations/spacing-layout.md` | foundation |
| `/foundations/borders-surfaces/` | `foundations/borders-surfaces.md` | foundation |
| `/foundations/ascii-glyphs/` | `foundations/ascii-glyphs.md` | foundation |
| `/foundations/motion/` | `foundations/motion.md` | foundation |
| `/foundations/accessibility/` | `foundations/accessibility.md` | foundation |
| `/components/app-shell/` | `components/app-shell.md` | component; live example at `/examples/app-shell/` |
| `/components/wordmark/` | `components/wordmark.md` | component; live example at `/examples/wordmark/` |
| `/components/footer/` | `components/footer.md` | component; live example at `/examples/footer/` |
| `/components/button/` | `components/button.md` | component; live example at `/examples/button/` |
| `/components/link/` | `components/link.md` | component; live example at `/examples/link/` |
| `/components/form-field/` | `components/form-field.md` | component; live example at `/examples/form-field/` |
| `/components/input/` | `components/input.md` | component; live example at `/examples/input/` |
| `/components/select/` | `components/select.md` | component; live example at `/examples/select/` |
| `/components/checkbox-radio/` | `components/checkbox-radio.md` | component; live example at `/examples/checkbox-radio/` |
| `/components/dropzone/` | `components/dropzone.md` | component; live example at `/examples/dropzone/` |
| `/components/table/` | `components/table.md` | component; live example at `/examples/table/` |
| `/components/card/` | `components/card.md` | component; live example at `/examples/card/` |
| `/components/badge/` | `components/badge.md` | component; live example at `/examples/badge/` |
| `/components/progress/` | `components/progress.md` | component; live example at `/examples/progress/` |
| `/components/file-preview/` | `components/file-preview.md` | component; live example at `/examples/file-preview/` |
| `/components/alert/` | `components/alert.md` | component; live example at `/examples/alert/` |
| `/components/modal/` | `components/modal.md` | component; live example at `/examples/modal/` |
| `/components/toast/` | `components/toast.md` | component; live example at `/examples/toast/` |
| `/components/empty-state/` | `components/empty-state.md` | component; live example at `/examples/empty-state/` |
| `/components/navigation/` | `components/navigation.md` | component; live example at `/examples/navigation/` |
| `/components/tabs/` | `components/tabs.md` | component; live example at `/examples/tabs/` |
| `/components/breadcrumb/` | `components/breadcrumb.md` | component; live example at `/examples/breadcrumb/` |
| `/components/pagination/` | `components/pagination.md` | component; live example at `/examples/pagination/` |
| `/patterns/upload/` | `patterns/upload.md` | pattern |
| `/patterns/file-view/` | `patterns/file-view.md` | pattern |
| `/patterns/gallery/` | `patterns/gallery.md` | pattern |
| `/patterns/auth/` | `patterns/auth.md` | pattern |
| `/patterns/admin/` | `patterns/admin.md` | pattern |
| `/patterns/error-pages/` | `patterns/error-pages.md` | pattern |
| `/rules/must/` | `rules/must.md` | rule |
| `/rules/forbidden/` | `rules/forbidden.md` | rule |
| `/rules/review-checklist/` | `rules/review-checklist.md` | rule |
| `/content/voice/` | `content/voice.md` | content |
| `/content/microcopy/` | `content/microcopy.md` | content |
| `/content/errors/` | `content/errors.md` | content |
| `/content/formats/` | `content/formats.md` | content |
| `/resources/cdn/` | `implementation/cdn.md` | resource |
| `/resources/csp/` | `implementation/csp.md` | resource |
| `/resources/deployment/` | `implementation/deployment.md` | resource |
| `/resources/integration-share/` | `implementation/integration-share.md` | resource |
| `/resources/changelog/` | `CHANGELOG.md` | changelog |
| `/foundations/` | `foundations/*.md` | Index generated from foundation order |
| `/components/` | `components/*.md` | Filterable component index generated from component metadata |
| `/patterns/` | `patterns/*.md` | Pattern index with ASCII wireframes |
| `/resources/` | `implementation/*.md`, `CHANGELOG.md` | Resources index |
| `/rules/` | `rules/*.md` | Rules index |
| `/content/` | `content/*.md` | Content index |
| `/resources/tokens/` | `tokens/tokens.json` | 79 tokens with swatches and copy buttons |
| `/ai/` | `AGENTS.md`, `AI-CONTEXT.md`, `manifest.json` | Agent read order and copyable prompts |
| `/about/` | `README.md`, `guide-site/` | Brand, licence, contributing |
| `/search/` | Generated from all guide pages | no-JS fallback index; `noindex`, excluded from sitemap |
| `/404` | `guide/src/pages/404.astro` + `assets/brand/externali-wordmark-stacked.txt` | Standalone 404 page; `noindex`, no canonical |

## Global assets and data

| Output | Source |
| --- | --- |
| `/assets/themes/ascii/v1.0.0/*` | `code/dist/*` built from `code/src/`, `tokens/tokens.json`, `assets/fonts/` |
| `/examples/<id>/` | `code/examples/<id>.html` + `code/examples/assets/` |
| `/search-index.json` | Generated from all guide pages (60 entries) |
| `/sitemap.xml`, `/robots.txt` | Generated from indexable routes; excludes `/search/` and 404 |
| `/CNAME`, `/.nojekyll` | `guide/public/CNAME`, `guide/public/.nojekyll` |
| `/styles/externali-guide.css`, `/scripts/externali-guide.js` | `guide/public/styles/`, `guide/public/scripts/` |
| `/brand/*` | `assets/brand/` copied by the generator |

Related: [README.md](README.md), [QA.md](QA.md),
[deployment](../implementation/deployment.md).
