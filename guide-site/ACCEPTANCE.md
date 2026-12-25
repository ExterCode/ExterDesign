---
id: guide-site/acceptance
title: Guide acceptance criteria
status: stable
version: 1.0.0
summary_fr: Critères d’acceptation vérifiables pour design.externa.li.
---

# Acceptance criteria

> **FR —** Le guide est terminé quand chaque critère ci-dessous est vérifié et
> que les preuves sont jointes (rapport, captures, commandes).

## Build

- [ ] `npm run build` completes with no warnings.
- [ ] The output is fully static; no server adapter, no Functions.
- [ ] All routes from `PAGES.md` exist.
- [ ] `sitemap.xml`, `robots.txt`, canonical, and OG metadata are present.
- [ ] Unknown routes return the custom 404 with a `404` status.

## Content

- [ ] Every foundation, component, and pattern page is present.
- [ ] Every page has an English summary; no French text is rendered.
- [ ] Every component page follows `components/_template.md`.
- [ ] Every code block is copyable and matches a real example.
- [ ] Every token referenced exists in `tokens/tokens.json`.
- [ ] No broken internal links.
- [ ] No placeholder text such as “Lorem ipsum” or “TODO”.

## Visual

- [ ] Strictly monochrome: no colored pixels in screenshots.
- [ ] One font, weight 400 only.
- [ ] No radius, shadow, gradient, glow, blur, or emoji.
- [ ] The guide uses `ext-*` classes and `--ext-*` tokens.
- [ ] The ASCII wordmark appears on the overview and 404.
- [ ] The ambient backdrop appears only on the overview.
- [ ] Content pages use an opaque surface for readability.

## Interaction

- [ ] Search works with keyboard only.
- [ ] Sidebar drawer traps focus and closes on Escape.
- [ ] Code copy works and announces success.
- [ ] Tabs, modal, and toast examples work.
- [ ] No hover-only functionality.
- [ ] Touch targets are at least 44×44px.

## Accessibility

- [ ] Axe reports zero serious or critical violations.
- [ ] Keyboard-only pass on every template.
- [ ] Focus visible on every interactive element.
- [ ] 200% zoom and 320px width pass without horizontal scroll.
- [ ] `prefers-reduced-motion: reduce` disables non-essential motion.
- [ ] `forced-colors: active` remains usable.
- [ ] Content is readable without JavaScript.
- [ ] The page has one `h1`, correct landmarks, and `lang`.

## Performance

- [ ] Lighthouse performance ≥ 95 on desktop and mobile.
- [ ] LCP < 2.5s on a simulated 4G connection.
- [ ] CLS < 0.1.
- [ ] No layout shift from the font.
- [ ] JS for search/copy/drawer < 20 KB gzip.
- [ ] CSS for the guide < 60 KB uncompressed.

## Security

- [ ] CSP has no violations.
- [ ] No inline scripts.
- [ ] Versioned design-system assets are self-hosted under
      `/assets/themes/ascii/v<version>/`.
- [ ] A separate media origin is not in `script-src`.
- [ ] SRI is present on theme CSS and JS.
- [ ] External links use `rel="noreferrer"` where appropriate.

## Evidence

Attach:

- build log;
- `qa/report.json` from the example and accessibility checks;
- screenshots at 1440×900, 390×844, 320×568, and print;
- Lighthouse JSON;
- a list of routes with status codes;
- the design-system version and commit hash.
