---
id: content/formats
title: Formats
status: stable
version: 1.0.0
summary_fr: Formats de dates, tailles, dimensions, pourcentages et noms de fichiers.
summary_en: Formats for dates, sizes, dimensions, percentages, and file names.
---

# Formats

> **FR —** Formats déterministes pour les dates, tailles, dimensions, compteurs
> et noms de fichiers.

## Dates and times

- Machine: `<time datetime="2026-12-21T14:30:00Z">`.
- Tables: `2026-12-21`.
- Prose: `21 December 2026`.
- Relative: `in 7 days`, `2 hours ago`, only when the exact date is available
  on hover or in the markup.
- Time zone: always explicit in prose (`14:30 UTC`) or localized with the
  user’s zone.

## File sizes

- Binary units: `B`, `KB`, `MB`, `GB`.
- One decimal for values ≥ 1 MB: `2.4 MB`.
- No decimal for bytes and small KB: `512 B`, `12 KB`.
- Use a non-breaking space between the number and the unit if the font supports
  it; otherwise a normal space.

## Dimensions

- `1920x1080`, lowercase `x`.
- Do not use `×` in dense UI; it is not ASCII.
- For very large images, show `1920x1080` and the megapixel count only if useful.

## Percentages and counts

- `42%`, no space.
- `1 file`, `2 files`.
- `1 of 2 files`.
- `0` is a valid count; show it when it means “unlimited” only with a label.

## File names

- Preserve the exact name in code, links, and `title` attributes.
- Truncate in the middle for long names: `photo-2026…12-21.png`.
- Do not HTML-escape twice.
- Do not transform case.
- Do not strip the extension in lists unless the type column exists.

## Identifiers

- Public IDs: short, lowercase, URL-safe.
- Do not show internal database IDs.
- Do not use sequential IDs in public URLs if they leak volume.

## URLs

- Lowercase paths.
- Hyphens, not underscores.
- No trailing slash unless the router requires it.
- Share links use the shortest stable form.

## Copy

- Use straight quotes in code and file names.
- Use typographic quotes in prose only if the font supports them.
- Use `...` for loading and truncation.
