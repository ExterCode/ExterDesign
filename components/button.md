---
id: component/button
title: Button
status: stable
version: 1.0.0
summary_fr: Bouton ASCII avec crochets, variantes primary/secondary/ghost et états complets.
tokens: [--ext-fg, --ext-line, --ext-space-3, --ext-duration-fast]
examples: [code/examples/button.html]
---

# Button

> **FR —** Les boutons sont des contrôles natifs, avec crochets et libellé en
> capitales pour l’action principale. L’état actif est visible au clavier.

## Intent

Use for actions that change state or submit data. Use a link for navigation.

## Variants

| Variant | Class | Use |
| --- | --- | --- |
| Primary | `ext-button ext-button--primary` | one main action per view |
| Secondary | `ext-button` | normal actions |
| Ghost | `ext-button ext-button--ghost` | low-emphasis actions |
| Danger | `ext-button ext-button--danger` | destructive action, with `[!]` |
| Icon | `ext-button ext-button--icon` | square icon button with text alternative |

## Markup

```html
<button class="ext-button ext-button--primary" type="button">
  <span aria-hidden="true">[</span>
  UPLOAD
  <span aria-hidden="true">]</span>
</button>

<button class="ext-button" type="button">[ cancel ]</button>

<button class="ext-button ext-button--danger" type="button">
  <span aria-hidden="true">[!]</span> delete
</button>
```

The brackets may be part of the CSS pseudo-elements instead of the markup. Do
not duplicate them in both.

## States

| State | Rule |
| --- | --- |
| Default | 1px `--ext-line` border, transparent background |
| Hover | `--ext-line-strong`, `--ext-fg` |
| Active | background `--ext-fg`, text `--ext-bg` |
| Focus-visible | outline, 4px offset |
| Disabled | `--ext-disabled`, `aria-disabled="true"`, no pointer events |
| Loading | `aria-busy="true"`, label `UPLOADING...`, disabled |

## CSS

```css
.ext-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--ext-space-3);
  min-height: var(--ext-touch-target);
  padding: var(--ext-space-3) var(--ext-space-5);
  border: var(--ext-border-width) solid var(--ext-line);
  border-radius: var(--ext-radius);
  background: transparent;
  color: var(--ext-fg);
  font: inherit;
  letter-spacing: var(--ext-tracking-caps);
  text-transform: uppercase;
  cursor: pointer;
  transition: color var(--ext-duration-fast) var(--ext-ease),
    border-color var(--ext-duration-fast) var(--ext-ease);
}

.ext-button:hover {
  border-color: var(--ext-line-strong);
}

.ext-button:active {
  background: var(--ext-fg);
  color: var(--ext-bg);
}
```

## Accessibility

- Use `<button type="button">` for actions and `<a>` for navigation.
- Keep the accessible name in text. Brackets are decorative.
- Do not rely on hover to reveal the label.
- Loading state keeps the button width stable.
- Touch target is at least 44×44px.

## Do

- Use one primary button per view.
- Use uppercase for the primary action, lowercase for secondary.
- Keep labels short: one or two words.

## Don't

- Do not use a `div` with a click handler.
- Do not use color to indicate destructive actions; use `[!]` and the word.
- Do not animate the button beyond a short border/color transition.
