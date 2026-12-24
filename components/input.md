---
id: component/input
title: Input
status: stable
version: 1.0.0
summary_fr: Champs texte, email, mot de passe, recherche et nombre.
tokens: [--ext-bg, --ext-fg, --ext-line, --ext-space-3]
examples: [code/examples/input.html]
---

# Input

> **FR —** Champ natif, bordure 1px, fond noir, focus visible. Le curseur natif
> reste visible dans le champ.

## Intent

Use for single-line text entry. Wrap it in `components/form-field.md` for the
label, hint, and error.

## Variants

| Type | Use |
| --- | --- |
| `text` | names, titles, short text |
| `email` | email addresses, with `autocomplete="email"` |
| `password` | secrets, with a show/hide button |
| `search` | filtering, with `type="search"` |
| `number` | quantities, with `inputmode="numeric"` |
| `url` | links, with `inputmode="url"` |

## Markup

```html
<input class="ext-input" type="text" name="name" autocomplete="name" />

<input class="ext-input" type="search" name="q" placeholder="Search files" />

<div class="ext-input-group">
  <input class="ext-input" type="password" id="password" name="password" />
  <button class="ext-button ext-button--ghost" type="button" aria-pressed="false">
    [ show ]
  </button>
</div>
```

## States

| State | Rule |
| --- | --- |
| Default | `--ext-bg`, 1px `--ext-line`, `--ext-fg` |
| Hover | border `--ext-line-strong` |
| Focus | outline, 4px offset |
| Disabled | `--ext-disabled`, `disabled` |
| Invalid | `aria-invalid="true"`, error text |
| Read-only | `readonly`, muted text |

## CSS

```css
.ext-input {
  width: 100%;
  min-height: var(--ext-touch-target);
  padding: var(--ext-space-3) var(--ext-space-4);
  border: var(--ext-border-width) solid var(--ext-line);
  border-radius: var(--ext-radius);
  background: var(--ext-bg);
  color: var(--ext-fg);
  font: inherit;
  letter-spacing: var(--ext-tracking-body);
}

.ext-input::placeholder {
  color: var(--ext-fg-subtle);
  opacity: 1;
}
```

## Accessibility

- Keep the native caret and selection.
- Use `autocomplete` values.
- Do not block paste.
- Search input has a label, even if visually hidden.
- Password show/hide is a real button with `aria-pressed`.

## Do

- Use the correct `type`.
- Use `inputmode` for numeric or URL entry.
- Keep the field height stable.

## Don't

- Do not use a custom cursor that hides the caret.
- Do not use `outline: none` without a replacement.
- Do not use placeholder as the only label.
