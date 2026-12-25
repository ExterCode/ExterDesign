---
id: rule/review-checklist
title: Review checklist
status: stable
version: 1.0.0
summary_fr: Grille de revue d’une page ou d’un composant, avec preuves et sévérités.
summary_en: Review grid for a page or component, with evidence and severities.
---

# Review checklist

> **FR —** Utiliser cette grille pour auditer une page ou un composant. Chaque
> écart cite un identifiant de règle, une preuve et un correctif.

## How to use

1. Read `AI-CONTEXT.md`, `rules/forbidden.md`, and `rules/must.md`.
2. Open the relevant component or pattern spec.
3. Review at 1440×900, 390×844, and 320×568.
4. Test keyboard, 200% zoom, reduced motion, forced colors, and no-JS.
5. Report every violation with the rule id, severity, evidence, and fix.

## Severity

| Severity | Meaning |
| --- | --- |
| blocker | accessibility, security, or a forbidden rule |
| major | visual inconsistency, missing state, broken flow |
| minor | documentation or polish |

## Naming and tokens

- [ ] Classes use `ext-*` BEM. No `externa-*` identifier. (`M-NAME-001`,
      `M-NAME-005`, `R-CODE-007`)
- [ ] Custom properties use `--ext-*` and exist in `tokens/tokens.json`.
      (`M-NAME-002`)
- [ ] Data attributes use `data-ext-*`. (`M-NAME-003`)
- [ ] No raw color, spacing, font size, duration, radius, or z-index outside
      `tokens.json`. (`M-CSS-001`, `R-CODE-001`)
- [ ] Generated files were not edited by hand. (`M-CSS-002`)

## Color and surface

- [ ] Strictly monochrome; a grayscale screenshot matches the live page.
      (`R-COLOR-001`)
- [ ] No gradient, glow, blur, shadow, or colored focus. (`R-COLOR-002`,
      `R-COLOR-003`, `R-SHAPE-002`, `R-SHAPE-003`)
- [ ] No state relies on color alone. (`R-COLOR-004`, `M-HTML-007`)
- [ ] Essential text meets contrast on black. (`R-COLOR-005`)
- [ ] No decorative image other than the brand favicon or OG. (`R-SHAPE-004`)
- [ ] Borders are 1px and radius is 0. (`R-SHAPE-005`, `M-CSS-007`)

## Typography and content

- [ ] One family: `Ascii Mono`; weight 400 only. No italic. (`R-TYPE-001`,
      `R-TYPE-002`, `R-TYPE-003`)
- [ ] No emoji, pictograms, box-drawing characters, or icon fonts. (`R-TYPE-004`)
- [ ] Ligatures are disabled in code, tables, and ASCII art. (`R-TYPE-005`)
- [ ] Body copy is left-aligned and at most 72ch. (`R-TYPE-006`)
- [ ] Labels, buttons, errors, and states follow `content/voice.md`,
      `content/microcopy.md`, and `content/errors.md`.
- [ ] Decorative glyphs are hidden from assistive technology; text carries the
      meaning. (`M-HTML-005`, `R-UI-008`)

## Layout and motion

- [ ] Spacing comes from the token scale. (`R-LAYOUT-001`)
- [ ] Forms, tables, and long text do not sit directly on the animated backdrop.
      (`R-LAYOUT-002`)
- [ ] Transitions are 240ms or less. (`R-MOTION-001`)
- [ ] No bounce, elastic, parallax, scroll-jacking, or attention loop.
      (`R-MOTION-002`)
- [ ] `prefers-reduced-motion: reduce` leaves a static, readable state.
      (`R-MOTION-003`, `M-JS-001`)
- [ ] The page works at 200% zoom and 320px width with no horizontal page
      scroll. (`M-HTML-009`)

## Interaction and accessibility

- [ ] Native elements are used: `button`, `a`, `input`, `select`, `textarea`,
      `table`, `dialog`. No `div` or `span` as a button. (`M-HTML-001`, `R-UI-001`)
- [ ] Every control has a programmatic label. (`M-HTML-002`)
- [ ] Every interactive element is keyboard reachable and operable.
      (`M-HTML-003`)
- [ ] Focus is visible with the `--ext-focus` outline and offset.
      (`M-HTML-004`, `R-UI-002`)
- [ ] No hover-only functionality. (`R-UI-003`)
- [ ] Touch targets are at least 44×44px. (`M-HTML-006`, `R-UI-004`)
- [ ] No autoplay audio or sound before a gesture. (`R-UI-005`, `M-JS-004`)
- [ ] The native caret remains visible in text fields. (`R-UI-006`,
      `M-JS-002`)
- [ ] The custom cursor is disabled on coarse pointers, reduced motion, and
      forced colors. (`R-UI-007`, `M-JS-002`)
- [ ] The backdrop pauses when hidden and respects `saveData`. (`M-JS-003`)
- [ ] The document declares `lang`. (`M-HTML-008`)
- [ ] The page works without JavaScript and without Canvas. (`M-JS-005`)
- [ ] Axe reports zero serious or critical violations.

## States and flows

- [ ] Default, hover, active, focus-visible, and disabled states exist where
      applicable. (`M-CSS-008`)
- [ ] Loading, empty, error, and success states exist where applicable.
- [ ] Errors state what happened, whether data is safe, and what to do next.
- [ ] Destructive actions require explicit confirmation with the exact count.
- [ ] Forms keep their values after an error; passwords are cleared.

## Security and assets

- [ ] Design-system code comes only from `design.externa.li` or the app origin. (`R-CODE-004`)
- [ ] A separate media origin is never in `script-src`. (`R-CODE-005`)
- [ ] User content is served from a separate media origin, not the app origin.
- [ ] No secrets, tokens, or user data in `design/` or logs. (`R-CODE-006`)
- [ ] `design/` is not copied into `public/`. (`R-CODE-008`)
- [ ] SRI and CORS are present for external CSS and JS.

## Evidence

- [ ] Screenshots at 1440×900, 390×844, and 320×568.
- [ ] Keyboard-only pass.
- [ ] No-JS pass.
- [ ] Reduced-motion pass.
- [ ] Forced-colors pass.
- [ ] `npm run check` output.
- [ ] CSP console output with zero violations.

## Report format

```text
| Rule id | Severity | File:line | Evidence | Fix |
| --- | --- | --- | --- | --- |
| R-UI-004 | blocker | upload.html:42 | remove button is 28px | use 44px icon button |
```
