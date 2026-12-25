---
id: rule/must
title: Mandatory rules
status: stable
version: 1.0.0
summary_fr: Règles obligatoires avec identifiants stables pour la revue et l’implémentation.
summary_en: Mandatory rules with stable identifiers for review and implementation.
---

# Mandatory rules

> **FR —** Règles obligatoires. Chaque règle a un identifiant stable pour les
> revues et les réponses d’agents. `MUST` est bloquant.

## Naming

- **M-NAME-001** — CSS classes MUST use the `ext-` namespace and BEM:
  `ext-block`, `ext-block__element`, `ext-block--variant`.
- **M-NAME-002** — CSS custom properties MUST use `--ext-*` and exist in
  `tokens/tokens.json`.
- **M-NAME-003** — Data attributes MUST use `data-ext-*`.
- **M-NAME-004** — Files MUST use the `externali-*` prefix.
- **M-NAME-005** — The `externa-` prefix MUST NOT be used for any design-system
  identifier. The domain `externa.li` is allowed in prose and URLs.

## Tokens and CSS

- **M-CSS-001** — Every color, font, size, spacing, duration, and z-index MUST
  come from a token.
- **M-CSS-002** — Generated files (`tokens.css`, `code/dist/*`) MUST NOT be
  edited by hand.
- **M-CSS-003** — CSS MUST use the cascade layers defined in
  `code/src/css/externali-ascii.css`.
- **M-CSS-004** — Component selectors SHOULD have a specificity no higher than
  one class.
- **M-CSS-005** — `!important` MUST NOT be used, except in the global
  reduced-motion block.
- **M-CSS-006** — Layout MUST use logical properties (`margin-inline`,
  `padding-block`, `inset-inline`) where direction matters.
- **M-CSS-007** — Borders MUST be 1px. Radius MUST be 0.
- **M-CSS-008** — Interactive states MUST include default, hover, active,
  focus-visible, and disabled where applicable.

## HTML and accessibility

- **M-HTML-001** — Use the native element that matches the behavior:
  `button`, `a`, `input`, `select`, `textarea`, `table`, `dialog`.
- **M-HTML-002** — Every form control MUST have a programmatic label.
- **M-HTML-003** — Every interactive element MUST be reachable and operable by
  keyboard.
- **M-HTML-004** — Focus MUST be visible with the `--ext-focus` outline and
  `--ext-outline-offset`.
- **M-HTML-005** — Decorative ASCII art MUST be `aria-hidden="true"` and MUST
  have a text alternative nearby when it carries meaning.
- **M-HTML-006** — Touch targets MUST be at least 44×44 CSS pixels.
- **M-HTML-007** — State MUST NOT be conveyed by color alone.
- **M-HTML-008** — The document MUST declare `lang`.
- **M-HTML-009** — The page MUST remain usable at 200% zoom and 320px width.

## Motion and JavaScript

- **M-JS-001** — `prefers-reduced-motion: reduce` MUST disable non-essential
  animation and MUST leave a static, readable state.
- **M-JS-002** — The custom cursor MUST NOT hide the native caret in text
  fields and MUST be disabled on coarse pointers.
- **M-JS-003** — The ASCII backdrop MUST pause when the document is hidden and
  MUST respect `saveData`.
- **M-JS-004** — Sound MUST require a user gesture and MUST be off by default on
  content sites.
- **M-JS-005** — JavaScript MUST fail closed: if an enhancement fails, the
  static HTML and CSS remain complete.

## Documentation

- **M-DOC-001** — Every document MUST have YAML frontmatter with `id`, `title`,
  `status`, `version`, and `summary_fr`.
- **M-DOC-002** — Normative statements MUST use `MUST`, `SHOULD`, or `MAY`.
- **M-DOC-003** — Every component document MUST include markup, states, do,
  don’t, accessibility, and a link to a runnable example.
- **M-DOC-004** — Relative links MUST resolve. The check script enforces this.
