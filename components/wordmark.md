---
id: component/wordmark
title: Wordmark
status: stable
version: 1.0.0
summary_fr: Wordmark ASCII 5×7, variantes large et empilée, nom accessible.
tokens: [--ext-fg, --ext-font-mono, --ext-line-tight]
examples: [code/examples/wordmark.html]
---

# Wordmark

> **FR —** Le wordmark est une grille de `#` et d’espaces, pas une image. Il est
> décoratif pour les lecteurs d’écran, le titre porte le nom accessible.

## Intent

Use the master wordmark on the landing page, 404, and empty states. Use the
compact text lockup `externa.li/share` inside the app shell.

## Variants

| Variant | Grid | Use |
| --- | --- | --- |
| Wide | 59×7 | landing, wide screens |
| Stacked | 41×15 | portrait, narrow screens |
| Compact | text | header, breadcrumb |

The stacked variant replaces the wide one at `max-width: 700px` in portrait.

## Markup

```html
<h1 class="ext-wordmark">
  <span class="ext-sr-only">externa.li</span>
  <span class="ext-wordmark__art" aria-hidden="true">...ASCII art...</span>
</h1>
```

## Sizing

```css
.ext-wordmark__art {
  font-family: var(--ext-font-mono);
  font-size: min(
    calc(88vw / (var(--ext-cols) * 0.6)),
    calc(42.5vh / var(--ext-rows))
  );
  line-height: 0.8;
  letter-spacing: 0;
  text-align: left;
  white-space: pre;
}
```

Set `--ext-cols` and `--ext-rows` on the art element. Do not use a fixed font
size. Do not stretch the art with `transform: scale()`. Keep the art
left-aligned inside its centered wrapper so lines with different lengths stay
on the same column grid.

## Accessibility

- The `h1` exposes `externa.li` through `.ext-sr-only`.
- The art is `aria-hidden="true"`.
- Do not put the wordmark in an image.
- Do not use the wordmark as a button; wrap it in a link if needed.

## Do

- Keep the art pure white on black.
- Keep the grid monospace and square.
- Use the compact lockup in headers.

## Don't

- Do not recolor, outline, shadow, or animate the wordmark.
- Do not use a second display font.
- Do not use the ASCII art as the accessible name.
