---
id: component/toast
title: Toast
status: stable
version: 1.0.0
summary_fr: Notification transitoire, région live, empilement limité, fermeture accessible.
tokens: [--ext-surface-raised, --ext-line-strong, --ext-z-toast, --ext-space-4]
examples: [code/examples/toast.html]
---

# Toast

> **FR —** Un toast confirme une action courte. Il ne contient pas d’information
> critique et ne remplace pas une alerte inline.

## Intent

Use for transient confirmation: link copied, settings saved, file queued. Use an
alert for errors that require recovery, and a modal for decisions.

## Anatomy

```text
+--------------------------------------+
| [ok] LINK COPIED              [x]    |
+--------------------------------------+
```

## Markup

```html
<div class="ext-toast-region" aria-live="polite" aria-atomic="false">
  <div class="ext-toast" role="status">
    <span class="ext-toast__glyph" aria-hidden="true">[ok]</span>
    <span class="ext-toast__message">LINK COPIED</span>
    <button class="ext-toast__close" type="button">
      <span aria-hidden="true">[x]</span>
      <span class="ext-sr-only">Dismiss notification</span>
    </button>
  </div>
</div>
```

## Behavior

- One region per page, fixed to the bottom-right on desktop and bottom on mobile.
- Maximum three visible toasts; queue the rest.
- Auto-dismiss after 5 seconds for success/info; errors stay until dismissed.
- Pause the timer on hover and focus.
- Do not steal focus.
- `aria-live="polite"` for status; use `role="alert"` only for errors.

## CSS

```css
.ext-toast-region {
  position: fixed;
  inset-block-end: max(var(--ext-space-5), env(safe-area-inset-bottom));
  inset-inline-end: max(var(--ext-space-5), env(safe-area-inset-right));
  z-index: var(--ext-z-toast);
  display: grid;
  gap: var(--ext-space-3);
  width: min(100% - (2 * var(--ext-gutter)), var(--ext-toast-width));
}

.ext-toast {
  display: flex;
  align-items: center;
  gap: var(--ext-space-3);
  padding: var(--ext-space-4);
  border: var(--ext-border-width) solid var(--ext-line-strong);
  background: var(--ext-surface-raised);
}
```

## Accessibility

- The region has `aria-live`.
- The close button has an accessible name.
- Do not auto-dismiss errors.
- Do not move focus to the toast.
- Ensure the toast does not cover the primary action on mobile.

## Do

- Keep messages short and factual.
- Use `[ok]`, `[i]`, `[!]` consistently.
- Allow manual dismissal.

## Don't

- Do not use a toast for validation errors.
- Do not stack more than three.
- Do not animate beyond a short opacity/transform transition.
