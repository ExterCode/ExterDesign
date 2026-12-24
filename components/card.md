---
id: component/card
title: Card and panel
status: stable
version: 1.0.0
summary_fr: Panneau bordé 1px, coins ASCII optionnels, en-tête et corps.
tokens: [--ext-line, --ext-surface, --ext-space-5, --ext-radius]
examples: [code/examples/card.html]
---

# Card and panel

> **FR —** Un panneau est une boîte bordée, sans ombre ni rayon. Il sert à
> regrouper une information ou une action, pas à décorer.

## Intent

Use a panel for a self-contained unit: file summary, upload queue item, form
section, modal body. Use a plain section with a heading for long content.

## Anatomy

```text
+----------------------------------+
| + FILE                           |
|                                  |
| photo-2026-12-21.png             |
| 2.4 MB  IMG  expires in 7 days   |
|                                  |
| [ open ]  [ copy link ]          |
+----------------------------------+
```

## Markup

```html
<article class="ext-panel">
  <header class="ext-panel__header">
    <span class="ext-panel__glyph" aria-hidden="true">+</span>
    <h2 class="ext-panel__title">FILE</h2>
  </header>
  <div class="ext-panel__body">
    <p class="ext-panel__name">photo-2026-12-21.png</p>
    <p class="ext-panel__meta">2.4 MB <span aria-hidden="true">|</span> IMG</p>
  </div>
  <footer class="ext-panel__actions">
    <a class="ext-button ext-button--ghost" href="/f/abc">[ open ]</a>
    <button class="ext-button ext-button--ghost" type="button">[ copy link ]</button>
  </footer>
</article>
```

## Variants

| Variant | Class | Use |
| --- | --- | --- |
| Default | `ext-panel` | content group |
| Raised | `ext-panel ext-panel--raised` | menu, overlay body |
| Compact | `ext-panel ext-panel--compact` | queue item |
| Interactive | `ext-panel ext-panel--interactive` | whole card is a link |

For an interactive card, the link must cover the card with a real anchor and
the card must have a visible focus state. Do not attach a click handler to the
container.

## CSS

```css
.ext-panel {
  border: var(--ext-border-width) solid var(--ext-line);
  border-radius: var(--ext-radius);
  background: var(--ext-surface);
}

.ext-panel__header {
  display: flex;
  align-items: center;
  gap: var(--ext-space-3);
  padding: var(--ext-space-4) var(--ext-space-5);
  border-bottom: var(--ext-border-width) solid var(--ext-line);
}

.ext-panel__body {
  padding: var(--ext-space-5);
}
```

## Accessibility

- Use a heading inside the panel when it is a section.
- Do not make the whole panel a button.
- Keep actions as real links or buttons.
- Focus visible on the interactive element.

## Do

- Use panels for grouping.
- Keep one primary action per panel.
- Use the corner glyph only as decoration.

## Don't

- Do not use shadows or rounded corners.
- Do not nest panels more than two levels.
- Do not put long prose in a narrow card.
