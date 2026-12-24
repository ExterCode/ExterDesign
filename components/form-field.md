---
id: component/form-field
title: Form field
status: stable
version: 1.0.0
summary_fr: Enveloppe de champ avec label, hint, erreur et compteur.
tokens: [--ext-fg-muted, --ext-line, --ext-space-2, --ext-fg]
examples: [code/examples/form-field.html]
---

# Form field

> **FR —** Le champ est une enveloppe : label visible, hint optionnel, erreur
> liée par `aria-describedby`, message explicite.

## Intent

Use to compose any label + control + hint/error group. The control itself is
documented in `input.md`, `select.md`, or `checkbox-radio.md`.

## Anatomy

```text
FILE NAME *                          [required]
+----------------------------------+
| photo-2026-12-21.png             |
+----------------------------------+
JPG, PNG, WEBP. Max 25 MB.
```

## Markup

```html
<div class="ext-field">
  <label class="ext-field__label" for="file-name">
    FILE NAME <span aria-hidden="true">*</span>
  </label>
  <input
    class="ext-input"
    id="file-name"
    name="file-name"
    type="text"
    required
    aria-required="true"
    aria-describedby="file-name-hint file-name-error"
    aria-invalid="true"
  />
  <p class="ext-field__hint" id="file-name-hint">JPG, PNG, WEBP. Max 25 MB.</p>
  <p class="ext-field__error" id="file-name-error">
    <span aria-hidden="true">[!]</span> Use a supported image format.
  </p>
</div>
```

## States

| State | Visual | Semantics |
| --- | --- | --- |
| Default | 1px line | — |
| Focus-within | focus outline on control | — |
| Error | strong line + `[!]` message | `aria-invalid="true"` |
| Disabled | `--ext-disabled` | `disabled` |
| Read-only | muted text | `readonly` |
| Loading | `...` hint | `aria-busy="true"` |

## Rules

- Label is always visible. Placeholder is never a label.
- Required uses `*` plus `aria-required="true"` and a legend.
- Hint comes before the error in the DOM.
- Error text is specific: what failed and how to fix it.
- Do not use color for the error state.
- Do not use `aria-describedby` for content that is not a hint or error.

## Accessibility

- `label[for]` matches the control `id`.
- `aria-describedby` lists hint and error ids, in order.
- `aria-invalid="true"` only when invalid.
- Error summary at the top of long forms links to the field.
- Touch target of the control at least 44px high.

## Do

- Keep labels short and uppercase.
- Put the most important instruction first.
- Use `autocomplete` and `inputmode` where relevant.

## Don't

- Do not use a placeholder as the only label.
- Do not put the error in a tooltip.
- Do not reset the form on error.
