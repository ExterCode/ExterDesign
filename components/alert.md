---
id: component/alert
title: Alert
status: stable
version: 1.0.0
summary_fr: Bandeau d’information, d’erreur ou de succès avec glyphe et action.
tokens: [--ext-line, --ext-fg, --ext-fg-muted, --ext-space-5]
examples: [code/examples/alert.html]
---

# Alert

> **FR —** Un message inline qui ne bloque pas la page. Toujours un glyphe, un
> titre, une explication et éventuellement une action.

## Intent

Use for feedback that belongs to the page content: upload failure, expired
link, storage warning. Use a toast for transient confirmation, and a modal for a
blocking decision.

## Variants

| Variant | Glyph | Use |
| --- | --- | --- |
| Info | `[i]` | neutral information |
| Success | `[ok]` | completed action |
| Warning | `[!]` | something needs attention |
| Error | `[!]` | action failed, with recovery |

## Markup

```html
<div class="ext-alert ext-alert--error" role="alert">
  <p class="ext-alert__title">
    <span class="ext-alert__glyph" aria-hidden="true">[!]</span>
    UPLOAD FAILED
  </p>
  <p class="ext-alert__body">
    The file was not stored. Check your connection and try again.
  </p>
  <div class="ext-alert__actions">
    <button class="ext-button ext-button--ghost" type="button">[ retry ]</button>
    <button class="ext-button ext-button--ghost" type="button">[ cancel ]</button>
  </div>
</div>
```

## CSS

```css
.ext-alert {
  padding: var(--ext-space-5);
  border: var(--ext-border-width) solid var(--ext-line-strong);
  border-radius: var(--ext-radius);
  background: var(--ext-surface);
}

.ext-alert__title {
  display: flex;
  align-items: center;
  gap: var(--ext-space-3);
  margin: 0;
  font-size: var(--ext-font-size-sm);
  letter-spacing: var(--ext-tracking-caps);
  text-transform: uppercase;
}

.ext-alert__body {
  margin: var(--ext-space-3) 0 0;
  color: var(--ext-fg-muted);
  line-height: var(--ext-line-normal);
}
```

## Accessibility

- `role="alert"` only for errors that appear after an action. Do not put it on
  static content.
- `role="status"` for success and info.
- The glyph is decorative; the title is the label.
- Actions are real buttons or links.
- Do not move focus automatically unless the alert is the only result.

## Do

- State what happened, whether data is safe, and what to do next.
- Keep the title short and uppercase.
- Provide a recovery action for errors.

## Don't

- Do not use color to distinguish variants.
- Do not use an alert for marketing.
- Do not stack more than one alert of the same kind.
