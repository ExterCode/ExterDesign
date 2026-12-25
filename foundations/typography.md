---
id: foundation/typography
title: Typography
status: stable
version: 1.0.0
summary_fr: Une seule police monospace, une seule graisse, une hiérarchie par taille et espacement.
summary_en: One monospace family, one weight, and hierarchy through size and spacing.
---

# Typography

> **FR —** Une seule famille : `Ascii Mono` (IBM Plex Mono subset), poids 400.
> Pas de gras, pas d’italique, pas de seconde police. La hiérarchie vient de la
> taille, des capitales, du tracking et de l’opacité.

## Family

```css
--ext-font-mono: "Ascii Mono", ui-monospace, "SFMono-Regular",
  "Cascadia Mono", "Roboto Mono", Menlo, Consolas, monospace;
```

- `Ascii Mono` is an embedded subset of IBM Plex Mono, weight 400.
- It covers ASCII and Latin-1, including French accents.
- It does not cover CJK, Cyrillic, Arabic, or other scripts. Fall back to the
  system monospace and document the limitation; do not fake the grid.
- The font is loaded with `font-display: swap` and a preload on pages where the
  wordmark or hero is above the fold.
- License: SIL OFL, see `assets/fonts/LICENSE`.

## Scale

| Token | Size | Use |
| --- | --- | --- |
| `--ext-font-size-2xs` | 9px | HUD micro-label |
| `--ext-font-size-xs` | 10px | label, table header |
| `--ext-font-size-sm` | 11px | small UI, metadata |
| `--ext-font-size-md` | 12px | default UI |
| `--ext-font-size-lg` | 13px | comfortable UI |
| `--ext-font-size-xl` | 14px | body copy |
| `--ext-font-size-2xl` | 16px | lead paragraph |
| `--ext-font-size-3xl` | 20px | section title |
| `--ext-font-size-4xl` | 24px | page title |
| `--ext-font-size-5xl` | 32px | display title |

## Line height and tracking

| Token | Value | Use |
| --- | --- | --- |
| `--ext-line-tight` | 1 | ASCII art, single-line glyphs |
| `--ext-line-snug` | 1.2 | headings |
| `--ext-line-normal` | 1.5 | default body |
| `--ext-line-relaxed` | 1.7 | long documentation |
| `--ext-tracking-tight` | 0 | ASCII art, dense data |
| `--ext-tracking-body` | 0.02em | body copy |
| `--ext-tracking-caps` | 0.16em | uppercase labels |
| `--ext-tracking-label` | 0.24em | HUD micro-labels |

## Rules

- Weight is always `400`. Use size, opacity, case, and space for emphasis. The
  core reset enforces weight `400` on headings, table headers, `strong`, and
  `b`, and resets `em` and `i` to upright text.
- Disable ligatures in UI, code, tables, and ASCII art:
  `font-variant-ligatures: none;`
- Use `font-variant-numeric: tabular-nums;` in tables, file sizes, and dates.
- Inline link underlines use `--ext-border-width` and
  `--ext-underline-offset`; hover thickness doubles the border token.
- Body copy is left-aligned, maximum `--ext-line-length` (72ch).
- Do not center paragraphs. Center only the wordmark, empty states, and short
  error pages.
- Do not use `text-shadow`, `-webkit-text-stroke`, or faux bold.
- Do not use all-caps for long body copy. Uppercase is for labels and actions.
- Do not use italics. Use `--ext-fg-muted` for secondary voice.
- In code and file names, preserve exact characters. Do not apply text
  transforms.

## ASCII art

ASCII art uses the same family at `--ext-line-tight`, with ligatures disabled
and a font size derived from the viewport and the art grid. It is decorative:
wrap it in `aria-hidden="true"` and provide the accessible name in adjacent
text.

## Loading

```css
@font-face {
  font-family: "Ascii Mono";
  src: url("../fonts/ascii-mono.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
```

The CDN stylesheet resolves `../fonts/ascii-mono.woff2` relative to the CSS
file. CORS is required for the font request.
