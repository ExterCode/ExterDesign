---
id: pattern/gallery
title: Gallery pattern
status: stable
version: 1.0.0
summary_fr: Grille de fichiers, filtres, tri, pagination et visionneuse.
summary_en: File grid, filters, sorting, pagination, and viewer.
---

# Gallery pattern

> **FR —** La galerie est une grille de cartes ou de vignettes. Les filtres et le
> tri sont visibles, la pagination est explicite, la visionneuse reste simple.

## Layout

```text
FILES                                  [ search ]  [ filter v ]

+----------+  +----------+  +----------+
| [ IMG ]  |  | [ IMG ]  |  | [ VID ]  |
| preview  |  | preview  |  | preview  |
| name     |  | name     |  | name     |
| 2.4 MB   |  | 1.1 MB   |  | 18 MB    |
+----------+  +----------+  +----------+

[ < prev ]  [ 1 ]  [ 2 ]  [ 3 ]  [ next > ]
```

## Components

- `card.md`
- `file-preview.md`
- `input.md` (search)
- `select.md` (filter, sort)
- `pagination.md`
- `empty-state.md`
- `modal.md` or a dedicated lightbox page

## Rules

- Grid: 1 column at 320px, 2 at 640px, 3 at 1024px, 4 at 1280px.
- Cards have a stable aspect ratio to avoid layout shift.
- The whole card is not a button; the file name or preview link is.
- Lazy-load images below the fold.
- Keep filters in the URL.
- Show the result count.

## States

| State | UI |
| --- | --- |
| Loading | skeleton cards or `...` |
| Empty | `empty-state.md` |
| No results | `NO RESULTS` + clear filters |
| Error | alert + retry |
| Selected | `[x]` marker + bulk action bar |

## Lightbox

- Use a dedicated route or a `<dialog>` with the full preview.
- Keyboard: Escape closes, arrows move between files.
- Focus returns to the card that opened it.
- Do not autoplay video with sound.
- The lightbox is not a gallery of unrelated images.

## Accessibility

- The grid is a list, not a table, unless the data is tabular.
- Each card link has an accessible name containing the file name.
- Filter controls have labels.
- Pagination uses `aria-current="page"`.
- The lightbox is a dialog with a title.

## Performance

- Use thumbnails, not full-size images.
- Set `width` and `height`.
- Use `loading="lazy"` and `decoding="async"`.
- Cap the number of items per page.
