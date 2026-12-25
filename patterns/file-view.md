---
id: pattern/file-view
title: File view pattern
status: stable
version: 1.0.0
summary_fr: Page de fichier partagé : aperçu, métadonnées, téléchargement et signalement.
summary_en: Shared file page: preview, metadata, download, and report.
---

# File view pattern

> **FR —** La page de fichier est publique. Elle doit être lisible, rapide, et
> ne jamais exposer plus d’informations que nécessaire.

## Layout

```text
externa.li / share / photo-2026-12-21.png

+------------------------------------------------------+
| [ IMG ]  photo-2026-12-21.png                        |
+------------------------------------------------------+
|                                                      |
|                 (preview)                            |
|                                                      |
+------------------------------------------------------+
| 2.4 MB  |  1920x1080  |  uploaded 2026-12-21         |
| expires 2026-12-28  |  downloads 12                  |
+------------------------------------------------------+
| [ download ]  [ copy link ]  [ report ]              |
+------------------------------------------------------+
```

## Content order

1. Breadcrumb.
2. File name as `h1`.
3. Preview or fallback.
4. Metadata.
5. Primary action: download.
6. Secondary actions: copy link, report.
7. Expiry notice if applicable.
8. Footer.

## Components

- `breadcrumb.md`
- `file-preview.md`
- `badge.md`
- `button.md`
- `alert.md`
- `footer.md`

## States

| State | UI |
| --- | --- |
| Available | preview + download |
| Expired | `[!] LINK EXPIRED`, no preview, upload action |
| Password | password form before preview |
| Deleted | `[!] FILE DELETED`, back to home |
| Rate limited | `[!] TOO MANY REQUESTS`, retry later |
| Unsupported | `[BIN]` badge + download |

## Metadata rules

- Show only what the uploader allowed: size, type, dimensions, expiry, download
  count.
- Do not show the uploader’s identity unless explicitly public.
- Dates use `<time datetime="...">` and a human-readable format.
- File size uses binary units: `1.2 MB`.
- Dimensions use `1920x1080`, with `x`, not `×`.

## Accessibility

- The file name is the `h1`.
- The preview has an alt text or a text fallback.
- The download link is a real link with a clear label.
- The copy button announces success via a toast.
- The report link opens a form, not a `mailto:` only.

## Security

- Serve user content from a separate media origin, not from the code origin.
- Set `Content-Disposition: attachment` for downloads where appropriate.
- Do not render SVG uploads inline; serve as download or sanitize.
- Do not expose internal storage paths.
