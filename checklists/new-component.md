---
id: checklist/new-component
title: Checklist — new component
status: stable
version: 1.0.0
summary_fr: Points à vérifier avant d’ajouter un composant au design system.
---

# Checklist — new component

> **FR —** À vérifier avant d’ajouter un composant au design system.

- [ ] The component is not already covered by an existing spec.
- [ ] It has a stable `id` in `components/<id>.md`.
- [ ] Frontmatter has `id`, `title`, `status`, `version`, `summary_fr`, `tokens`,
      `examples`.
- [ ] Intent, anatomy, variants, states, markup, CSS, do, don’t, accessibility,
      content rules, and related links are present.
- [ ] All values use `--ext-*` tokens; no raw color, spacing, size, duration, or
      z-index.
- [ ] Classes use `ext-*` BEM.
- [ ] Markup is semantic and keyboard operable.
- [ ] Focus-visible, disabled, loading, and error states are covered.
- [ ] Touch target is at least 44×44px.
- [ ] Reduced motion and forced colors are handled.
- [ ] A standalone example exists in `code/examples/<id>.html`.
- [ ] The example is linked from the doc.
- [ ] The component is added to `manifest.json`.
- [ ] The guide index includes it.
- [ ] `npm run check` passes.
- [ ] Screenshots at 1440×900, 390×844, and 320×568 are attached.
