---
id: pattern/error-pages
title: Error pages
status: stable
version: 1.0.0
summary_fr: Pages 404, 403, 410, 429 et 500, avec wordmark et retour utile.
summary_en: 404, 403, 410, 429, and 500 pages with wordmark and useful recovery.
---

# Error pages

> **FR —** Une page d’erreur explique le problème, rassure sur les données et
> propose un retour. Elle reste dans le shell ou utilise le wordmark ASCII.

## Variants

| Status | Title | Action |
| --- | --- | --- |
| 403 | `ACCESS DENIED` | sign in / back |
| 404 | `PAGE NOT FOUND` | home / files |
| 410 | `LINK EXPIRED` | upload again |
| 429 | `TOO MANY REQUESTS` | retry later |
| 500 | `SOMETHING BROKE` | retry / status |

## Layout

```text
+------------------------------------------------------+
|                                                      |
|                  (ASCII wordmark)                    |
|                                                      |
|                  404 / NOT FOUND                     |
|                                                      |
|        This page does not exist.                      |
|        [ back to externa.li ]                        |
|                                                      |
+------------------------------------------------------+
```

For a public 404, the wordmark is appropriate. For an authenticated app error,
use the app shell and a smaller title.

## Components

- `wordmark.md`
- `button.md`
- `link.md`
- `footer.md`

## Rules

- The status code is in the page title and visible text.
- Do not expose stack traces, internal IDs, or server paths.
- Do not auto-redirect after a delay unless the page is a legacy URL and the
  redirect is explained.
- Provide a real link back; do not rely on JavaScript history.
- Keep the page static and fast.
- Use the same 404 design for unknown routes.

## Copy

```text
404 / NOT FOUND
This page does not exist.
[ back to externa.li ]

410 / LINK EXPIRED
This link is no longer available.
[ upload a new file ]

500 / SOMETHING BROKE
The request failed. Your data was not changed.
[ retry ] [ status ]
```

## Accessibility

- The page has one `h1`.
- The wordmark is decorative; the `h1` carries the text.
- The focus starts at the top of the document.
- The page works without JavaScript.
- The page is indexable only if it is a real public page; 404s should be
  `noindex`.

## Implementation

- Static 404: `404.html` served by the platform.
- App errors: render the same layout with the correct status.
- Do not return `200` for an error page.
