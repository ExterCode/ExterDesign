---
id: rule/forbidden
title: Forbidden rules
status: stable
version: 1.0.0
summary_fr: Interdictions absolues avec identifiants stables, chacune bloquante en revue.
summary_en: Absolute prohibitions with stable identifiers; each blocks review.
---

# Forbidden rules

> **FR —** Interdictions absolues. Une violation bloque la revue. Les IDs sont
> stables et doivent être cités dans les rapports d’audit.

## Color and surface

- **R-COLOR-001** — Any hue, saturation, tint, or colored accent is forbidden.
  Only black, white, and neutral grays are allowed.
- **R-COLOR-002** — Gradients, duotones, and colored overlays are forbidden.
- **R-COLOR-003** — Colored focus rings, links, errors, or success states are
  forbidden. Use glyphs and text.
- **R-COLOR-004** — A color MUST NOT be the only signal for state.
- **R-COLOR-005** — `#fff` text on a light surface, or any low-contrast pair,
  is forbidden for essential content.

## Shape and depth

- **R-SHAPE-001** — `border-radius` other than `0` is forbidden.
- **R-SHAPE-002** — `box-shadow`, `text-shadow`, `drop-shadow`, and glow are
  forbidden.
- **R-SHAPE-003** — `filter: blur()` and backdrop blur are forbidden.
- **R-SHAPE-004** — Decorative images, textures, noise, and grain are
  forbidden. The only image allowed is user content or the brand favicon/OG.
- **R-SHAPE-005** — More than one border width is forbidden.

## Typography

- **R-TYPE-001** — A second font family is forbidden. Use `Ascii Mono` and its
  system fallback only.
- **R-TYPE-002** — `font-weight` other than `400` is forbidden. Do not fake
  bold with shadows or stroke.
- **R-TYPE-003** — Italic and synthetic italic are forbidden.
- **R-TYPE-004** — Emoji, Unicode pictograms, box-drawing characters, and icon
  fonts are forbidden. Decorative glyphs are 7-bit ASCII.
- **R-TYPE-005** — Ligatures MUST be disabled in code, file lists, and ASCII
  art.
- **R-TYPE-006** — Body copy longer than 72ch or centered paragraphs are
  forbidden.

## Layout and motion

- **R-LAYOUT-001** — Magic spacing values outside the 4px token scale are
  forbidden.
- **R-LAYOUT-002** — Full-bleed forms, tables, or long text over the animated
  backdrop without an opaque surface are forbidden.
- **R-MOTION-001** — UI transitions longer than 240ms are forbidden.
- **R-MOTION-002** — Bounce, elastic, parallax, scroll-jacking, and attention
  loops are forbidden.
- **R-MOTION-003** — Animation that ignores `prefers-reduced-motion` is
  forbidden.

## Interaction

- **R-UI-001** — A `div` or `span` used as a button is forbidden.
- **R-UI-002** — Removing the focus outline without an equivalent visible
  replacement is forbidden.
- **R-UI-003** — Hover-only functionality is forbidden.
- **R-UI-004** — Touch targets smaller than 44×44px are forbidden.
- **R-UI-005** — Autoplay audio and sound before a user gesture are forbidden.
- **R-UI-006** — Hiding the native caret in text fields is forbidden.
- **R-UI-007** — A custom cursor on coarse pointers, reduced motion, or
  forced-colors mode is forbidden.
- **R-UI-008** — ASCII art as the only content of a control or message is
  forbidden; provide a text alternative.

## Code and assets

- **R-CODE-001** — Hardcoded colors, spacing, font sizes, durations, or
  z-indexes outside `tokens.json` are forbidden.
- **R-CODE-002** — `!important` outside the reduced-motion block is forbidden.
- **R-CODE-003** — Inline styles are forbidden except CSS custom properties for
  dynamic values.
- **R-CODE-004** - Third-party runtime scripts, trackers, and external fonts are
  forbidden. Only `design.externa.li` or the app origin may serve
  design-system code.
- **R-CODE-005** — User-uploaded content MUST NOT be served from the same origin
  allowed in `script-src`.
- **R-CODE-006** — Secrets, tokens, `.env` files, and user data MUST NOT be
  committed to `design/`.
- **R-CODE-007** — The `externa-` prefix is forbidden for design-system
  identifiers.
- **R-CODE-008** — Copying `design/` into `public/` is forbidden; it is source,
  not a public route.
