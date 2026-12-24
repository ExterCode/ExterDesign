---
id: component/pagination
title: Pagination
status: stable
version: 1.0.0
summary_fr: Pagination textuelle `<` / `>` avec page courante et pages voisines.
tokens: [--ext-fg-muted, --ext-fg, --ext-line, --ext-space-3]
examples: [code/examples/pagination.html]
---

# Pagination

> **FR —** Pagination pour les longues listes. La page courante est un texte
> `[ 3 ]`, les autres sont des liens. `<` et `>` sont décoratifs.

## Intent

Use when a list has more items than a reasonable page. For infinite feeds, use a
“load more” button instead. For small sets, omit pagination.

## Markup

```html
<nav class="ext-pagination" aria-label="Pagination">
  <a class="ext-pagination__link" href="?page=1" rel="prev">
    <span aria-hidden="true">&lt;</span> prev
  </a>
  <a class="ext-pagination__link" href="?page=1">1</a>
  <span class="ext-pagination__current" aria-current="page">[ 2 ]</span>
  <a class="ext-pagination__link" href="?page=3">3</a>
  <span class="ext-pagination__gap" aria-hidden="true">...</span>
  <a class="ext-pagination__link" href="?page=9">9</a>
  <a class="ext-pagination__link" href="?page=3" rel="next">
    next <span aria-hidden="true">&gt;</span>
  </a>
</nav>
```

## Rules

- Show first, last, current, and one neighbor on each side.
- Use `...` for gaps.
- Disable prev/next at the boundaries with `aria-disabled="true"` or omit them.
- Keep the current page as text, not a link.
- Preserve filters and sort in the URL.

## Accessibility

- `nav` has `aria-label="Pagination"`.
- Current page uses `aria-current="page"`.
- Prev/next have descriptive accessible names.
- Touch targets at least 44×44px.
- Do not rely on `<` and `>` alone; include words.

## Do

- Keep the control compact.
- Use tabular numbers.
- Announce page changes with a status message when the list updates without a
  navigation.

## Don't

- Do not use color for the current page.
- Do not show every page for a large result set.
- Do not reset the scroll position without a reason.
