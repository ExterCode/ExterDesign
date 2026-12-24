---
id: prompt/build-guide
title: Prompt — build design.externa.li
status: stable
version: 1.0.0
summary_fr: Prompt réutilisable pour un agent qui construit le site de documentation dans un autre dépôt.
---

# Prompt — build design.externa.li

> **FR —** Prompt réutilisable pour un agent qui construit le site de design
> dans un autre dépôt.

```text
You are building design.externa.li, the documentation site for the externali
ascii design system.

Read, in this order:
1. design/AGENTS.md
2. design/AI-CONTEXT.md
3. design/guide-site/BRIEF.md
4. design/guide-site/INFORMATION-ARCHITECTURE.md
5. design/guide-site/PAGES.md
6. design/guide-site/FEATURES.md
7. design/guide-site/ACCEPTANCE.md
8. design/tokens/tokens.json
9. design/rules/forbidden.md

Constraints:
- Astro static output, no adapter, no client framework.
- Use the design system in design/code/src/css/ and design/code/src/js/.
- Classes: ext-*; tokens: --ext-*; files: externali-*.
- No color, no radius, no shadow, no gradient, no emoji, no second font.
- Dogfood the system: the guide must not have a guide-only palette.
- Content comes from design/foundations, design/components, design/patterns,
  design/rules, design/content, and design/resources at build time; never copy
  the whole design folder into a public directory.
- Every example is a standalone page under /examples/<id>/ and is embedded in
  an iframe with a title.
- Self-host the versioned design-system assets and all guide assets.
- Search is client-side and static (static index, no backend).
- Canonical URLs use a trailing slash, including the root `/`; the 404 page has
  no canonical and is `noindex`.
- Ship CNAME (`design.externa.li`) and an empty `.nojekyll` in the public root.
- GitHub Pages has no custom response headers: deliver the CSP through
  `<meta http-equiv="Content-Security-Policy">` (no `frame-ancestors`), no
  inline scripts, and SRI on the versioned CSS/JS.
- Accessibility is a release blocker.

Deliver:
- a complete Astro project in `guide/` with content generator and check script;
- `guide/README.md`, `guide/QA.md`, and `guide/CONTENT_MAP.md`;
- `guide/DESIGN_SYSTEM_VERSION` checked against `VERSION`;
- `.github/workflows/pages.yml` publishing the checked static build to a
  generated `gh-pages` branch for GitHub Pages;
- a QA report with the evidence listed in ACCEPTANCE.md.

Do not invent tokens, components, or copy. If a source file is missing or
ambiguous, stop and ask. Run the root and guide builds and checks before
claiming completion.
```
