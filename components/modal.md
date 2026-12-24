---
id: component/modal
title: Modal
status: stable
version: 1.0.0
summary_fr: Dialogue natif `<dialog>`, focus piégé, fermeture Échap et restauration du focus.
tokens: [--ext-surface-raised, --ext-surface-overlay, --ext-z-modal, --ext-space-6]
examples: [code/examples/modal.html]
---

# Modal

> **FR —** Utiliser `<dialog>` natif. Le focus est piégé, Échap ferme, le focus
> revient à l’élément déclencheur. Pas de modale pour du contenu non bloquant.

## Intent

Use for a blocking decision, a destructive confirmation, or a focused task that
should not lose context. Use a drawer for secondary navigation, a toast for
transient feedback, and an inline alert for page-level messages.

## Markup

```html
<button class="ext-button" type="button" data-ext-open="delete-dialog">
  [ delete ]
</button>

<dialog class="ext-modal" id="delete-dialog" aria-labelledby="delete-title">
  <div class="ext-modal__body">
    <h2 class="ext-modal__title" id="delete-title">DELETE FILE?</h2>
    <p class="ext-modal__copy">
      The link will stop working immediately. This cannot be undone.
    </p>
    <div class="ext-modal__actions">
      <button class="ext-button ext-button--danger" type="button">
        [!] delete
      </button>
      <button class="ext-button ext-button--ghost" type="button" data-ext-close autofocus>
        [ cancel ]
      </button>
    </div>
  </div>
</dialog>
```

## Behavior

- Open with `dialog.showModal()`.
- Close with `dialog.close()`.
- `Escape` closes the dialog natively.
- Clicking the backdrop may close only if the action is non-destructive; for
  destructive dialogs, require an explicit button.
- Focus the first safe control, usually the cancel button for destructive
  actions.
- Restore focus to the opener.
- Do not nest dialogs.

## CSS

```css
.ext-modal {
  width: min(100% - (2 * var(--ext-gutter)), var(--ext-modal-width));
  padding: 0;
  border: var(--ext-border-width) solid var(--ext-line-strong);
  border-radius: var(--ext-radius);
  background: var(--ext-surface-raised);
  color: var(--ext-fg);
}

.ext-modal::backdrop {
  background: var(--ext-surface-overlay);
}

.ext-modal__body {
  padding: var(--ext-space-6);
}
```

## Accessibility

- `aria-labelledby` points to the title.
- `aria-describedby` points to the copy when useful.
- Do not use `role="dialog"` on a `div`; use `<dialog>`.
- Focus is trapped by the native modal behavior.
- Do not auto-focus a destructive action.
- The close button has an accessible name.

## Do

- Keep one decision per modal.
- Use a title as a question or a command.
- Keep the cancel action visible.

## Don't

- Do not open a modal on page load.
- Do not use a modal for long content.
- Do not remove the backdrop.
- Do not use color for the destructive action.
