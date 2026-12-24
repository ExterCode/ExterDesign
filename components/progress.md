---
id: component/progress
title: Progress
status: stable
version: 1.0.0
summary_fr: Barre de progression ASCII `[####----] 42%`, déterminée ou indéterminée.
tokens: [--ext-fg, --ext-line, --ext-fg-muted, --ext-font-size-sm]
examples: [code/examples/progress.html]
---

# Progress

> **FR —** La progression est un texte ASCII et une barre native. Toujours un
> pourcentage ou un état explicite, jamais une animation seule.

## Intent

Use for uploads, long operations, and quota. Use a loading state for short
unknown waits.

## Variants

| Variant | Use |
| --- | --- |
| Determinate | known percentage |
| Indeterminate | unknown duration, with `...` and text |
| Quota | used/total, with a label |

## Markup

```html
<div class="ext-progress">
  <div class="ext-progress__head">
    <span class="ext-progress__label">UPLOADING</span>
    <span class="ext-progress__value">42%</span>
  </div>
  <progress class="ext-progress__bar" value="42" max="100">
    42%
  </progress>
  <pre class="ext-progress__ascii" aria-hidden="true">[####------] 42%</pre>
</div>
```

The `<progress>` element is the semantic source. The ASCII line is decorative
and must match the value.

## CSS

```css
.ext-progress__bar {
  width: 100%;
  height: var(--ext-progress-height);
  border: var(--ext-border-width) solid var(--ext-line);
  border-radius: var(--ext-radius);
  background: transparent;
  appearance: none;
}

.ext-progress__bar::-webkit-progress-bar {
  background: transparent;
}

.ext-progress__bar::-webkit-progress-value {
  background: var(--ext-fg);
}

.ext-progress__bar::-moz-progress-bar {
  background: var(--ext-fg);
}
```

## Accessibility

- Use `<progress>` with `value` and `max`.
- Provide a text value next to it.
- Indeterminate progress uses `<progress>` without `value` and a text label.
- Do not announce every percentage point to screen readers; use a throttled
  live region or `aria-valuetext`.
- Reduced motion: no animated stripe; the numeric value still updates.

## Do

- Show the percentage.
- Keep the ASCII bar aligned with the native bar.
- Use `[####------]` with 10 cells.

## Don't

- Do not use color for progress.
- Do not animate an indeterminate bar forever without text.
- Do not show a progress bar for an operation that finishes instantly.
