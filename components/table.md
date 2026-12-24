---
id: component/table
title: Table
status: stable
version: 1.0.0
summary_fr: Tableau de fichiers et de données, tri, états vides et défilement horizontal.
tokens: [--ext-line, --ext-fg-muted, --ext-space-3, --ext-font-size-sm]
examples: [code/examples/table.html]
---

# Table

> **FR —** Tableau dense pour les listes de fichiers et l’admin. En-têtes
> uppercase, lignes séparées par 1px, tri indiqué par `^` / `v`.

## Intent

Use for structured data with multiple comparable columns. For a small gallery,
use cards. For a single record, use a definition list.

## Anatomy

```text
+--------------------------------------------------------------+
| NAME ^              | TYPE | SIZE   | MODIFIED   | ACTIONS   |
+----------------------+------+--------+------------+-----------+
| photo-2026.png       | IMG  | 2.4 MB | 2026-12-21 | [ open ]  |
| notes.txt            | TXT  | 1.2 KB | 2026-12-20 | [ open ]  |
+----------------------+------+--------+------------+-----------+
```

## Markup

```html
<div class="ext-table-wrap" role="region" aria-label="Files" tabindex="0">
  <table class="ext-table">
    <caption class="ext-sr-only">Your files</caption>
    <thead>
      <tr>
        <th scope="col" aria-sort="ascending">
          <button class="ext-table__sort" type="button">
            NAME <span aria-hidden="true">^</span>
          </button>
        </th>
        <th scope="col">TYPE</th>
        <th scope="col">SIZE</th>
        <th scope="col">MODIFIED</th>
        <th scope="col"><span class="ext-sr-only">Actions</span></th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row"><a class="ext-link" href="/f/abc">photo-2026.png</a></th>
        <td>IMG</td>
        <td>2.4 MB</td>
        <td><time datetime="2026-12-21">2026-12-21</time></td>
        <td><a class="ext-button ext-button--ghost" href="/f/abc">[ open ]</a></td>
      </tr>
    </tbody>
  </table>
</div>
```

## States

| State | Rule |
| --- | --- |
| Default | 1px row separators |
| Hover | row background `--ext-surface-raised` |
| Focus-within | row border `--ext-line-strong` |
| Selected | `aria-selected="true"` + `[x]` marker |
| Empty | use `empty-state.md`, not an empty table |
| Loading | skeleton rows or `...` in cells |

## Responsive

- Wrap the table in `.ext-table-wrap` with `overflow-x: auto`.
- Keep the first column visible where possible.
- On mobile, consider a card list instead of a 6-column table.
- Never shrink text below 11px.

## Accessibility

- Use `<caption>` or an accessible name.
- Use `scope="col"` and `scope="row"`.
- Sortable headers are buttons with `aria-sort` on the `th`.
- Do not use color for selection.
- The scroll region has `tabindex="0"` and an accessible label.

## Do

- Align numbers right, text left.
- Use tabular numbers.
- Keep actions in the last column.

## Don't

- Do not use a table for layout.
- Do not use hover-only row actions.
- Do not hide the header on mobile without an alternative.
