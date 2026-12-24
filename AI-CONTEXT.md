---
id: contract/ai-context
title: AI context
status: stable
version: 1.0.0
summary_fr: Résumé compact du design system, des tokens et des recettes de contexte.
---

# AI context — externali ascii

> **FR —** Résumé compact du design system. À lire avant tout autre fichier.
> Les valeurs canoniques restent `tokens/tokens.json`.

## Identity

Strict monochrome, terminal-derived, black and white. Every visible surface is
made of text, borders, or neutral grays. The visual language is ASCII, but
user-facing content may use Latin-1 characters (French accents are supported by
the embedded font). Decorative glyphs remain 7-bit ASCII.

## Non-negotiables

1. Colors: only `#000000`, `#ffffff`, and neutral grays/white alpha tokens.
2. One font: `Ascii Mono`, weight 400. No bold, italic, or second family.
3. No radius, shadow, gradient, glow, blur, emoji, icon font, or decorative
   image.
4. Classes are `ext-*`; tokens are `--ext-*`; files are `externali-*`.
5. All values come from `tokens/tokens.json`.
6. Semantic HTML, visible focus, keyboard access, reduced-motion support.
7. The page must remain usable without JavaScript and without Canvas.
8. No sound before a user gesture; sound is off by default on content sites.
9. The custom cursor is decorative and must never replace the native caret in
   text fields.
10. If a token or component is missing, ask; do not invent it.

## Core tokens

```css
--ext-bg: #000000;
--ext-fg: #ffffff;
--ext-fg-muted: rgba(255, 255, 255, 0.72);
--ext-fg-subtle: rgba(255, 255, 255, 0.52);
--ext-fg-faint: rgba(255, 255, 255, 0.32);
--ext-line: rgba(255, 255, 255, 0.24);
--ext-line-strong: rgba(255, 255, 255, 0.48);
--ext-surface: #000000;
--ext-surface-raised: #0a0a0a;
--ext-focus: #ffffff;
--ext-selection-bg: #ffffff;
--ext-selection-fg: #000000;
--ext-font-mono: "Ascii Mono", ui-monospace, "SFMono-Regular",
  "Cascadia Mono", "Roboto Mono", Menlo, Consolas, monospace;
--ext-space-5: 16px;
--ext-duration-base: 180ms;
```

## Typography

- Sizes: 9, 10, 11, 12, 13, 14, 16, 20, 24, 32 px.
- Line height: 1 for ASCII art, 1.2 headings, 1.5 body, 1.7 long copy.
- Tracking: 0 body, 0.02em small text, 0.16em caps, 0.24em labels.
- Disable ligatures; use tabular numbers in tables and metadata.
- Max line length: 72ch. No centered paragraphs.

## Layout

- 4px base spacing scale: 2, 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Containers: 36rem, 56rem, 72rem, 90rem.
- Breakpoints: 480, 640, 768, 1024, 1280.
- Header 56px, footer 48px, gutters 20/24/32px.
- Touch targets at least 44×44px.

## File map

```text
AGENTS.md                 agent contract
AI-CONTEXT.md             this file
tokens/tokens.json        canonical values
foundations/              principles, color, type, layout, glyphs, motion, a11y
rules/                    must, forbidden, review checklist
components/               component specs and examples
patterns/                 page-level compositions
content/                  voice, microcopy, errors, formats
implementation/           CDN, CSP, share integration, deployment
guide-site/               brief for design.externa.li
code/                     CSS, JS, examples, build
assets/                   font and brand files
prompts/                  reusable agent prompts
checklists/               task checklists
```

## Context recipes

| Task | Read |
| --- | --- |
| Build `design.externa.li` | `guide-site/BRIEF.md`, `PAGES.md`, `FEATURES.md`, `ACCEPTANCE.md` |
| Implement a component | `components/_template.md`, target component, `rules/must.md` |
| Review a page | `rules/review-checklist.md`, `foundations/accessibility.md` |
| Migrate a `share` page | `patterns/*.md`, `implementation/integration-share.md` |
| Publish assets | `implementation/cdn.md`, `implementation/deployment.md` |
| Change a token | `tokens/tokens.json`, `foundations/color.md` or `typography.md` |

## Validation

```bash
cd design
npm install
npm run build
npm run check
```

A task is not complete until `npm run check` passes or the failure is reported
with its exact error.
