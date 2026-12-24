---
id: component/breadcrumb
title: Breadcrumb
status: stable
version: 1.0.0
summary_fr: Fil d’Ariane textuel avec séparateur `/`, page courante non cliquable.
tokens: [--ext-fg-muted, --ext-fg, --ext-space-3]
examples: [code/examples/breadcrumb.html]
---

# Breadcrumb

> **FR —** Fil d’Ariane simple, séparé par `/`, avec la page courante en texte et
> `aria-current="page"`.

## Intent

Use on nested pages: file detail, admin record, documentation section. Do not
use on top-level pages.

## Markup

```html
<nav class="ext-breadcrumb" aria-label="Breadcrumb">
  <ol class="ext-breadcrumb__list">
    <li class="ext-breadcrumb__item">
      <a class="ext-link ext-link--quiet" href="/">externa.li</a>
      <span class="ext-breadcrumb__sep" aria-hidden="true">/</span>
    </li>
    <li class="ext-breadcrumb__item">
      <a class="ext-link ext-link--quiet" href="/share">share</a>
      <span class="ext-breadcrumb__sep" aria-hidden="true">/</span>
    </li>
    <li class="ext-breadcrumb__item">
      <span aria-current="page">photo-2026-12-21.png</span>
    </li>
  </ol>
</nav>
```

## Rules

- Use an ordered list.
- The current page is plain text, not a link.
- Separators are `aria-hidden`.
- Long file names truncate with an ellipsis in the middle, not the end:
  `photo-2026…12-21.png`. Keep the full name in `title` or a tooltip.
- On mobile, collapse intermediate items into `...` with a menu if needed.

## Accessibility

- `nav` has `aria-label="Breadcrumb"`.
- `aria-current="page"` marks the last item.
- Do not rely on the separator for meaning.
- The breadcrumb is not a replacement for the page title.

## Do

- Keep the hierarchy shallow.
- Use lowercase labels.
- Make every ancestor clickable.

## Don't

- Do not use `>` as a separator; the design uses `/`.
- Do not include the current page as a link.
- Do not use a breadcrumb for a flat site.
