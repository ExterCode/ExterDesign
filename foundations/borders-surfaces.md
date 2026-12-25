---
id: foundation/borders-surfaces
title: Borders and surfaces
status: stable
version: 1.0.0
summary_fr: Bordures 1px, angles droits, surfaces opaques et profondeur sans ombre.
summary_en: 1px borders, square corners, opaque surfaces, and depth without shadows.
---

# Borders and surfaces

> **FR —** Une seule épaisseur de bordure : 1px. Aucun rayon, aucune ombre.
> La profondeur vient de la bordure, du contraste et de l’empilement.

## Borders

```css
--ext-border-width: 1px;
--ext-radius: 0;
--ext-line: rgba(255, 255, 255, 0.24);
--ext-line-strong: rgba(255, 255, 255, 0.48);
```

- Default border: `1px solid var(--ext-line)`.
- Hover/active border: `1px solid var(--ext-line-strong)`.
- Focus: outline, not border, so layout does not shift.
- Corners are square. `border-radius: 0` everywhere.
- Do not use double borders, dashed borders, or dotted borders except for a
  documented ASCII pattern.

## Surfaces

| Surface | Token | Use |
| --- | --- | --- |
| Page | `--ext-bg` | body and stage |
| Content | `--ext-surface` | readable panel over backdrop |
| Raised | `--ext-surface-raised` | menu, card, modal body |
| Overlay | `--ext-surface-overlay` | modal/drawer scrim |

A surface is opaque unless it is explicitly decorative. Text over the animated
backdrop MUST sit on `--ext-surface` or `--ext-surface-overlay`.

## ASCII panel

The signature panel is a bordered box with optional corner glyphs:

```text
+----------------------------------+
| FILE                             |
| photo-2026-12-21.png             |
| 2.4 MB  IMG  expires in 7 days   |
+----------------------------------+
```

```html
<section class="ext-panel">
  <header class="ext-panel__header">
    <span class="ext-panel__glyph" aria-hidden="true">+</span>
    <h2 class="ext-panel__title">FILE</h2>
  </header>
  <div class="ext-panel__body">...</div>
</section>
```

- The border is CSS, not a `<pre>` drawing.
- Corner glyphs are optional decoration; they are `aria-hidden`.
- Do not use a `<pre>` for layout. `<pre>` is only for real ASCII art or code.

## Dividers

- Use a 1px border or a line of `-` characters.
- A text divider is a real element with `aria-hidden="true"`, not a background
  image.

```html
<div class="ext-divider" role="separator" aria-hidden="true">-----</div>
```

## Depth

There are no shadows. To create depth:

1. Change the border to `--ext-line-strong`.
2. Change the surface to `--ext-surface-raised`.
3. Add a scrim behind overlays.
4. Use spacing, not elevation.

## Forbidden

- Rounded corners.
- Box shadows, drop shadows, inner shadows.
- Glassmorphism, blur, transparency stacks.
- Borders thicker than 1px.
- Decorative background images.
