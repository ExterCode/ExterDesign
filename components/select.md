---
id: component/select
title: Select
status: stable
version: 1.0.0
summary_fr: Select natif avec chevron ASCII et options monochromes.
tokens: [--ext-bg, --ext-fg, --ext-line, --ext-space-3]
examples: [code/examples/select.html]
---

# Select

> **FR —** Select natif pour la fiabilité et l’accessibilité. Le chevron `v` est
> décoratif. Pas de menu custom sauf besoin réel.

## Intent

Use for a short, known list of options. For more than 10 options or search,
use a combobox pattern.

## Markup

```html
<div class="ext-field">
  <label class="ext-field__label" for="expiry">EXPIRES</label>
  <div class="ext-select">
    <select class="ext-select__control" id="expiry" name="expiry">
      <option value="1">1 day</option>
      <option value="7" selected>7 days</option>
      <option value="30">30 days</option>
    </select>
    <span class="ext-select__glyph" aria-hidden="true">v</span>
  </div>
</div>
```

## States

| State | Rule |
| --- | --- |
| Default | 1px line, transparent background |
| Hover | border strong |
| Focus | outline, 4px offset |
| Disabled | `--ext-disabled`, `disabled` |
| Invalid | `aria-invalid="true"`, error text |

## CSS

```css
.ext-select {
  position: relative;
}

.ext-select__control {
  width: 100%;
  min-height: var(--ext-touch-target);
  padding: var(--ext-space-3) var(--ext-space-7) var(--ext-space-3)
    var(--ext-space-4);
  border: var(--ext-border-width) solid var(--ext-line);
  border-radius: var(--ext-radius);
  background: var(--ext-bg);
  color: var(--ext-fg);
  font: inherit;
  appearance: none;
}

.ext-select__glyph {
  position: absolute;
  inset-inline-end: var(--ext-space-4);
  inset-block-start: 50%;
  transform: translateY(-50%);
  pointer-events: none;
}
```

## Accessibility

- Use a native `<select>` unless the design cannot be achieved otherwise.
- Keep the label visible.
- Do not rely on the chevron for meaning.
- Keyboard behavior is native: arrows, Home, End, type-ahead.
- On Windows, the native popup may not follow the theme; that is acceptable.

## Do

- Order options logically.
- Use a placeholder option only when no default is valid.
- Keep option labels short.

## Don't

- Do not build a custom dropdown with `div`s.
- Do not use color to mark the selected option.
- Do not auto-submit on change without warning.
