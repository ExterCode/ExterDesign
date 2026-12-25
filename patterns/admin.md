---
id: pattern/admin
title: Admin pattern
status: stable
version: 1.0.0
summary_fr: Tableaux d’administration, filtres, actions groupées et confirmations destructives.
summary_en: Admin tables, filters, bulk actions, and destructive confirmations.
---

# Admin pattern

> **FR —** L’admin est dense mais lisible. Les actions destructives sont
> explicites, confirmées et réversibles quand c’est possible.

## Layout

```text
+------------------------------------------------------+
| FILES                            [ export ] [ new ]  |
+------------------------------------------------------+
| [ search ]  [ type v ]  [ status v ]  [ apply ]      |
+------------------------------------------------------+
| [x] NAME            TYPE  SIZE   STATUS   ACTIONS     |
| [ ] photo.png       IMG   2.4MB  ready    [ open ]    |
| [x] notes.txt       TXT   1.2KB  expired  [ open ]    |
+------------------------------------------------------+
| 2 selected   [ delete ] [ expire ] [ clear ]         |
+------------------------------------------------------+
| [ < prev ]  [ 1 ]  [ 2 ]  [ next > ]                 |
+------------------------------------------------------+
```

## Components

- `table.md`
- `input.md` (search)
- `select.md` (filters)
- `button.md`
- `badge.md`
- `pagination.md`
- `modal.md` (destructive confirmation)
- `toast.md` (result)

## Rules

- Filters are visible, not hidden in a menu.
- The result count and active filters are shown.
- Bulk actions appear only when items are selected.
- Destructive actions require a confirmation modal with the count.
- Do not use color for status; use badges with glyphs.
- Keep the table scrollable, not the page horizontally.
- Preserve filters, sort, and page in the URL.

## Destructive confirmation

```text
[!] DELETE 2 FILES?
The links will stop working immediately. This cannot be undone.
[ delete 2 files ]  [ cancel ]
```

- Focus the cancel action.
- The confirm button uses `[!]` and the exact count.
- The action is idempotent on the server.

## Accessibility

- The table has a caption.
- Select-all has an accessible name and indeterminate state.
- Bulk action bar is announced when it appears.
- Confirmation dialog is a native `<dialog>`.
- Keyboard users can select rows and run actions.

## Performance

- Paginate or virtualize large tables.
- Do not load all rows to filter client-side.
- Debounce search.
- Keep the table header sticky on long lists.
