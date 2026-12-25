---
id: foundation/color
title: Color
status: stable
version: 1.0.0
summary_fr: Palette strictement monochrome, contrastes et hiérarchie sans couleur.
summary_en: Strictly monochrome palette, contrast, and hierarchy without color.
---

# Color

> **FR —** Noir, blanc et gris neutres uniquement. Aucune teinte, aucun dégradé,
> aucune ombre colorée. Les états sont portés par le glyphe et le texte.

## Palette

| Token | Value | Use | Minimum contrast |
| --- | --- | --- | --- |
| `--ext-bg` | `#000000` | page background | — |
| `--ext-fg` | `#ffffff` | primary text, wordmark | 21:1 |
| `--ext-fg-muted` | `rgba(255,255,255,.72)` | secondary text | ~10:1 |
| `--ext-fg-subtle` | `rgba(255,255,255,.52)` | metadata, hints | ~5.3:1 |
| `--ext-fg-faint` | `rgba(255,255,255,.32)` | decorative only | ~2.4:1 |
| `--ext-line` | `rgba(255,255,255,.24)` | default border | non-text |
| `--ext-line-strong` | `rgba(255,255,255,.48)` | active border | non-text |
| `--ext-surface` | `#000000` | opaque content surface | — |
| `--ext-surface-raised` | `#0a0a0a` | raised panel | — |
| `--ext-surface-overlay` | `rgba(0,0,0,.88)` | modal scrim | — |
| `--ext-focus` | `#ffffff` | focus outline | 21:1 |
| `--ext-selection-bg` | `#ffffff` | selection background | 21:1 |
| `--ext-selection-fg` | `#000000` | selected text | 21:1 |
| `--ext-disabled` | `rgba(255,255,255,.24)` | disabled text | non-essential |

`--ext-fg-faint` and `--ext-disabled` MUST NOT carry essential information.
Use `--ext-fg-subtle` as the minimum for readable metadata.

## Hierarchy without color

Use these tools in order:

1. **Size** — one step up for the title, one step down for metadata.
2. **Opacity** — primary, muted, subtle.
3. **Case and tracking** — uppercase labels with `--ext-tracking-caps`.
4. **Borders** — 1px line, strong line for active.
5. **Glyphs** — `[!]`, `[x]`, `[i]`, `[ ]`, `[x]`.
6. **Space** — separation is stronger than decoration.

## Semantic states

There are no red/green/yellow tokens. Encode state with a glyph and a word:

| State | Glyph | Text | Visual |
| --- | --- | --- | --- |
| Success | `[ok]` | `UPLOAD COMPLETE` | white text, strong border |
| Error | `[!]` | `UPLOAD FAILED` | white text, strong border |
| Warning | `[!]` | `LINK EXPIRES SOON` | muted text, line border |
| Info | `[i]` | `LINK COPIED` | muted text |
| Disabled | `[ ]` | `UNAVAILABLE` | `--ext-disabled` |
| Loading | `...` | `UPLOADING` | animated dots, reduced-motion safe |

## Selection and focus

```css
::selection {
  background: var(--ext-selection-bg);
  color: var(--ext-selection-fg);
}

:focus-visible {
  outline: var(--ext-outline-width) solid var(--ext-focus);
  outline-offset: var(--ext-outline-offset);
}
```

## Forbidden

- Any hue, saturation, tint, gradient, or colored overlay.
- Colored links, errors, success messages, or focus rings.
- `#333`, `#666`, `#999` outside the token list. Use alpha white tokens.
- Text over the animated backdrop without an opaque surface or scrim.
- Color-only state changes.
