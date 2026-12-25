---
id: foundation/ascii-glyphs
title: ASCII glyphs
status: stable
version: 1.0.0
summary_fr: Vocabulaire des glyphes ASCII et règles d’accessibilité associées.
summary_en: ASCII glyph vocabulary and its accessibility rules.
---

# ASCII glyphs

> **FR —** Les glyphes décoratifs sont ASCII 7-bit. Le contenu peut être en
> français, mais l’iconographie reste ASCII. Un glyphe qui porte du sens doit
> avoir une alternative textuelle.

## Core vocabulary

| Glyph | Meaning | Use |
| --- | --- | --- |
| `*` | note, required | HUD note, required field |
| `>` | prompt, current | active nav, command line |
| `+` | add, expand, corner | add action, panel corner |
| `-` | remove, collapse, rule | remove action, divider |
| `x` | close, remove, error | close button, delete |
| `[ ]` | unchecked, disabled | checkbox, toggle off |
| `[x]` | checked, selected | checkbox, toggle on |
| `[!]` | warning, error | alert, failed state |
| `[i]` | information | info alert |
| `[?]` | help | help link |
| `[ok]` | success | completed state |
| `^` / `v` | sort up/down | table header |
| `<` / `>` | previous/next | pagination |
| `\|` | separator | inline metadata |
| `#` | number, progress | progress bar, index |
| `@` | user, mention | account |
| `~` | home, path | breadcrumb home |
| `/` | path separator | breadcrumb, URL |
| `:` | label separator | key/value |
| `...` | loading, more | loading, truncation |
| `->` | link, next | inline link affordance |
| `<-` | back | back action |
| `==` | strong rule | section divider |
| `--` | weak rule | metadata divider |

## Rules

- Decorative glyphs MUST be `aria-hidden="true"`.
- A glyph that carries meaning MUST be paired with text, or have an
  `aria-label` on the interactive element.
- Do not use emoji, Unicode arrows, box-drawing characters, or icon fonts.
- Do not use a glyph as the only label for a destructive action. Use
  `[ delete ]` or `[x] delete`.
- Do not animate glyphs except the cursor, the signal ramp, and the backdrop.
- Escape `<`, `>`, and `&` in HTML text. In CSS `content`, quotes are fine.
- Keep glyphs in the monospace font; do not use a symbol font.
- In server-rendered ASCII art, exclude HTML-special characters or escape them.

## Wordmark

The master wordmark is a 5×7 bitmap rendered with `#` and spaces. It is not a
font ligature and not an image.

- Wide: 59×7 columns/rows, single line.
- Stacked: 41×15, with `.li` centered under `externa`.
- The `h1` exposes the accessible name `externa.li`; the art is
  `aria-hidden="true"`.
- The art scales with the viewport and the grid, not with a fixed font size.
- The wordmark is white on black, always.

## Glyph accessibility examples

```html
<button class="ext-button ext-button--icon" type="button">
  <span aria-hidden="true">[x]</span>
  <span class="ext-sr-only">Close dialog</span>
</button>

<a class="ext-link" href="/files">
  files <span aria-hidden="true">-></span>
</a>

<span class="ext-badge">
  <span aria-hidden="true">[!]</span>
  EXPIRED
</span>
```
