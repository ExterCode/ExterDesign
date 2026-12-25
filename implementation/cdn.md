---
id: implementation/cdn
title: Asset layout and versioning
status: stable
version: 1.0.0
summary_fr: Arborescence des assets versionnés sur design.externa.li, versionnement SemVer, cache immutable.
summary_en: Versioned asset layout on design.externa.li, SemVer, and immutable cache.
---

# Asset layout and versioning

> **FR —** Les assets du design system sont servis sous un chemin versionné sur
> `design.externa.li`. Les versions publiées sont immuables.

## Origins

| Origin | Role | CSP |
| --- | --- | --- |
| `design.externa.li` | versioned design-system assets and documentation | `style-src`, `script-src`, `font-src` |
| app origin | application code and user media | `script-src`, `img-src`, `media-src`, `connect-src` |

Serve user uploads from a separate media origin when one exists; never allow a
media origin in `script-src` or `style-src`. Never serve uploaded files from the
same origin that serves design-system code.

## Paths

```text
https://design.externa.li/assets/themes/ascii/v1.0.0/css/externali-ascii.min.css
https://design.externa.li/assets/themes/ascii/v1.0.0/js/externali-ascii-cursor.min.js
https://design.externa.li/assets/themes/ascii/v1.0.0/js/externali-ascii-backdrop.min.js
https://design.externa.li/assets/themes/ascii/v1.0.0/fonts/ascii-mono.woff2
https://design.externa.li/assets/themes/ascii/v1.0.0/manifest.json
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

For fonts and files used with `integrity`, CORS is required when they are
loaded cross-origin. Allowlist the known consumer origins; do not use `*` if
you can avoid it.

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
    "css": "assets/themes/ascii/v1.0.0/css/externali-ascii.min.css",
    "cursor": "assets/themes/ascii/v1.0.0/js/externali-ascii-cursor.min.js",
    "backdrop": "assets/themes/ascii/v1.0.0/js/externali-ascii-backdrop.min.js",
    "font": "assets/themes/ascii/v1.0.0/fonts/ascii-mono.woff2"
  },
  "integrity": {
    "assets/themes/ascii/v1.0.0/css/externali-ascii.min.css": "sha384-..."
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

The asset root and theme directories must not expose an HTML index. Unknown
paths return 404 with no body or a plain text body.
