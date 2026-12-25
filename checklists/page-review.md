---
id: checklist/page-review
title: Checklist — page review
status: stable
version: 1.0.0
summary_fr: Revue visuelle, structurelle, accessible et sécurité avant fusion d’une page.
---

# Checklist — page review

> **FR —** Revue d’une page avant fusion.

## Visual

- [ ] Strictly monochrome; no colored pixels.
- [ ] One font, weight 400.
- [ ] No radius, shadow, gradient, glow, blur, emoji, or decorative image.
- [ ] Spacing uses the token scale.
- [ ] Borders are 1px.
- [ ] Body copy is left-aligned and ≤72ch.
- [ ] The page uses the app shell and container tokens.

## Structure

- [ ] One `h1`; heading levels are sequential.
- [ ] Landmarks: header, nav, main, footer.
- [ ] Skip link is first.
- [ ] The page title matches the route.
- [ ] Empty, loading, error, and success states exist.

## Interaction

- [ ] Every action is a real button or link.
- [ ] Focus-visible on every interactive element.
- [ ] Keyboard order is logical.
- [ ] Escape closes overlays.
- [ ] Touch targets ≥44×44px.
- [ ] No hover-only functionality.

## Accessibility

- [ ] Labels and descriptions are programmatic.
- [ ] `aria-current`, `aria-expanded`, `aria-pressed`, `aria-invalid` are correct.
- [ ] Decorative glyphs are `aria-hidden`.
- [ ] The page works at 200% zoom and 320px.
- [ ] Reduced motion and forced colors pass.
- [ ] Axe has zero serious or critical issues.

## Performance and security

- [ ] No new runtime dependency.
- [ ] Images have dimensions and lazy loading below the fold.
- [ ] No CSP violation.
- [ ] A separate media origin is not in `script-src`.
- [ ] No secrets or user data in logs.

## Evidence

- [ ] Screenshots 1440×900, 390×844, 320×568.
- [ ] Keyboard pass.
- [ ] No-JS pass.
- [ ] Reduced-motion pass.
- [ ] `npm run check` output.
