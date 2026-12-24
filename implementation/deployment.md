---
id: implementation/deployment
title: Deployment
status: stable
version: 1.0.0
summary_fr: Build, publication R2 sur assets.externa.li et déploiement du guide sur Pages.
---

# Deployment

> **FR —** Le build produit `code/dist/` avec CSS, JS, police et manifest SRI.
> Le déploiement R2 publie une version immuable. Le guide part sur Pages.

## Build

From `design/`:

```bash
npm install
npm run build
npm run check
cd guide
npm install
npm run build
npm run check
```

The root build produces the versioned design-system assets. The guide copies
those assets into `guide/dist/themes/ascii/v<version>/` so the deployed site is
fully self-hosted and works without `assets.externa.li`.

Outputs:

```text
code/dist/
  css/externali-ascii.css
  css/externali-ascii.min.css
  js/externali-ascii-cursor.js
  js/externali-ascii-cursor.min.js
  js/externali-ascii-backdrop.js
  js/externali-ascii-backdrop.min.js
  fonts/ascii-mono.woff2
  fonts/LICENSE
  manifest.json
```

## R2 bucket

Suggested bucket: `externali-assets`. Attach the custom domain
`assets.externa.li` through Cloudflare R2 custom domains.

Upload to a version prefix only:

```bash
wrangler r2 object put externali-assets/themes/ascii/v1.0.0/css/externali-ascii.min.css \
  --file code/dist/css/externali-ascii.min.css \
  --content-type "text/css; charset=utf-8" \
  --cache-control "public, max-age=31536000, immutable"
```

Repeat for every file in `code/dist/`. Set the correct `Content-Type` for each
extension. See `cdn.md`.

The brand files in `assets/brand/` are source assets, not part of `code/dist/`.
Copy them unchanged into the guide site or publish them from a dedicated brand
path; never serve them from `cdn.externa.li`.

## CORS

Allow only the consumer origins:

```json
[
  {
    "AllowedOrigins": [
      "https://share.externa.li",
      "https://externa.li",
      "https://design.externa.li"
    ],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag", "Content-Length"],
    "MaxAgeSeconds": 86400
  }
]
```

Do not add `cdn.externa.li` as a CORS origin for code assets unless it is a
known consumer.

## Cache

- Versioned paths: `public, max-age=31536000, immutable`.
- `v1` alias, if created: `public, max-age=300, must-revalidate`.
- Never overwrite a version. Publish a new patch.

## Guide site

`design.externa.li` is the Astro static site in the `guide/` subfolder of this
repository. It reads the root docs, tokens, examples, and built assets at build
time and pins the version with `guide/DESIGN_SYSTEM_VERSION` (must match
`VERSION`). Do not copy the whole design folder into a public directory.

GitHub Actions (`.github/workflows/pages.yml`) builds the root package, checks
it, builds and checks the guide, and force-pushes `guide/dist/` to the generated
`gh-pages` branch. Repository settings use **Pages → Deploy from a branch →
`gh-pages` / (root)** and the custom domain `design.externa.li`. The build
ships `CNAME` (`design.externa.li`) and an empty `.nojekyll` so Jekyll leaves the
generated files untouched. No server adapter, Functions, or client framework is
involved; features are vanilla JavaScript modules.

DNS: point `design.externa.li` at `extercode.github.io` with a `CNAME` record
(DNS-only while GitHub issues the TLS certificate), then enable **Enforce
HTTPS** in Pages settings.

Operational limits of GitHub Pages:

- No custom response headers: `frame-ancestors`, HSTS, and custom
  `Cache-Control` cannot be set by this deployment. The guide ships its CSP in
  `<meta http-equiv="Content-Security-Policy">`; `frame-ancestors` is ignored
  in meta CSP and belongs to the zone/upstream proxy if needed later.
- All guide and design-system assets are same-origin under
  `/themes/ascii/v<version>/`, `/examples/`, `/styles/`, `/scripts/`, and
  `/brand/`. Versioned theme paths are immutable; GitHub Pages' default cache
  headers apply.
- `CNAME` and `.nojekyll` are required in `guide/public/` and checked in the
  built `guide/dist/` output before publication.

Local preview:

```bash
cd guide
npm run build
npm run preview
```

The preview serves `guide/dist/` with directory trailing-slash redirects and
`404.html` fallback.

## Verification

```bash
curl -I https://assets.externa.li/themes/ascii/v1.0.0/css/externali-ascii.min.css
curl -I https://assets.externa.li/themes/ascii/v1.0.0/fonts/ascii-mono.woff2
curl -I https://assets.externa.li/themes/ascii/v1.0.0/js/externali-ascii-cursor.min.js
```

Expected: `200`, correct `Content-Type`, immutable cache, CORS header for allowed
origins. Unknown paths return `404` with no directory listing.

## Rollback

Because versions are immutable, rollback is a consumer change: pin the previous
version in the HTML and CSP if needed. Never delete a version that may still be
cached by a consumer.
