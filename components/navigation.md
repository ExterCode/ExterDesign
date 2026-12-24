---
id: component/navigation
title: Navigation
status: stable
version: 1.0.0
summary_fr: Navigation principale, état actif par `>` et lien de saut.
tokens: [--ext-fg, --ext-fg-muted, --ext-line, --ext-space-3]
examples: [code/examples/navigation.html]
---

# Navigation

> **FR —** Navigation horizontale simple. L’état actif est un `>` et
> `aria-current="page"`, jamais une couleur.

## Intent

Use for the main service navigation in the app shell. For in-page sections, use
tabs or a table of contents. For hierarchical location, use breadcrumbs.

## Anatomy

```text
externa.li/share   > files   upload   account
```

## Markup

```html
<nav class="ext-nav" aria-label="Main">
  <a class="ext-nav__link" href="/files" aria-current="page">
    <span class="ext-nav__glyph" aria-hidden="true">&gt;</span>
    files
  </a>
  <a class="ext-nav__link" href="/upload">upload</a>
  <a class="ext-nav__link" href="/account">account</a>
</nav>
```

## States

| State | Visual | Semantics |
| --- | --- | --- |
| Default | `--ext-fg-muted` | link |
| Hover | `--ext-fg` | pointer |
| Focus | focus outline | keyboard |
| Active | `>` prefix + `--ext-fg` | `aria-current="page"` |
| Disabled | `--ext-disabled` | `aria-disabled="true"` |

## Responsive

- Keep at most 4 primary items.
- On narrow screens, keep the current item visible and move the rest into a
  menu button labeled `[ menu ]`.
- The menu is a `<button aria-expanded>` with a list, not a hover-only menu.
- Do not hide the current page from the navigation.

## Accessibility

- `nav` has a unique `aria-label`.
- Active item uses `aria-current="page"`.
- The glyph is `aria-hidden`; the link text is the label.
- Keyboard order follows the DOM.
- Touch targets are at least 44×44px.

## Do

- Use lowercase labels.
- Keep labels to one or two words.
- Keep the active marker stable across pages.

## Don't

- Do not use color for the active state.
- Do not use uppercase for long navigation labels.
- Do not create a hamburger icon without a visible text label.
