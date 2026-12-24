---
id: implementation/cdn
title: CDN layout and versioning
status: stable
version: 1.0.0
summary_fr: Arborescence CDN sur assets.externa.li, versionnement SemVer, cache immutable.
---

# CDN layout and versioning

> **FR —** Le code du design system vit sur `assets.externa.li`. Le contenu
> utilisateur reste sur `cdn.externa.li`. Les versions publiées sont immuables.

## Origins

| Origin | Role | CSP |
| --- | --- | --- |
| `assets.externa.li` | design-system code: CSS, JS, fonts, manifest | `style-src`, `script-src`, `font-src` |
| `cdn.externa.li` | user media and uploads | `img-src`, `media-src`, `connect-src` only |
| `design.externa.li` | documentation site | not referenced by apps |

Never allow `cdn.externa.li` in `script-src` or `style-src`. Never serve
uploaded files from `assets.externa.li`.

## Paths

```text
https://assets.externa.li/themes/ascii/v1.0.0/css/externali-ascii.min.css
https://assets.externa.li/themes/ascii/v1.0.0/js/externali-ascii-cursor.min.js
https://assets.externa.li/themes/ascii/v1.0.0/js/externali-ascii-backdrop.min.js
https://assets.externa.li/themes/ascii/v1.0.0/fonts/ascii-mono.woff2
https://assets.externa.li/themes/ascii/v1.0.0/manifest.json
```

Rules:

- The version is a directory segment, never a query string or a filename
  suffix.
- Production pins an exact version.
- An optional `v1` alias may exist for documentation previews only. It must
  have a short cache and must not be used in production.
- Published versions are immutable. Fixes ship as a new patch version.
- The file name never contains `externa-`. Use `externali-*`.

## Versioning

Semantic versioning:

| Change | Bump |
| --- | --- |
| Breaking token, class, or markup change | MAJOR |
| New component, token, or backward-compatible addition | MINOR |
| Documentation, bug fix, no API change | PATCH |

The version in `VERSION`, `tokens/tokens.json`, and the manifest must match.

## Headers

For versioned paths:

```text
Cache-Control: public, max-age=31536000, immutable
Content-Type: text/css; charset=utf-8
Access-Control-Allow-Origin: https://share.externa.li
```

For fonts and files used with `integrity`, CORS is required. Allowlist the known
consumer origins; do not use `*` if you can avoid it.

For an alias `v1`:

```text
Cache-Control: public, max-age=300, must-revalidate
```

## Manifest

`manifest.json` lists entrypoints, documentation ids, file sizes, and SRI
hashes. Consumers should copy the SRI hash from the manifest into their HTML.

```json
{
  "name": "externali-ascii",
  "version": "1.0.0",
  "entrypoints": {
    "css": "themes/ascii/v1.0.0/css/externali-ascii.min.css",
    "cursor": "themes/ascii/v1.0.0/js/externali-ascii-cursor.min.js",
    "backdrop": "themes/ascii/v1.0.0/js/externali-ascii-backdrop.min.js",
    "font": "themes/ascii/v1.0.0/fonts/ascii-mono.woff2"
  },
  "integrity": {
    "themes/ascii/v1.0.0/css/externali-ascii.min.css": "sha384-..."
  }
}
```

## Content types

| Extension | Content-Type |
| --- | --- |
| `.css` | `text/css; charset=utf-8` |
| `.js` | `text/javascript; charset=utf-8` |
| `.json` | `application/json; charset=utf-8` |
| `.woff2` | `font/woff2` |
| `.txt` | `text/plain; charset=utf-8` |

## No directory listing

The bucket root and theme directories must not expose an HTML index. Unknown
paths return 404 with no body or a plain text body.
