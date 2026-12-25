---
id: implementation/csp
title: CSP and SRI
status: stable
version: 1.0.0
summary_fr: Politique CSP cible, séparation des assets et médias, SRI et CORS.
summary_en: Target CSP, asset and media separation, SRI, and CORS.
---

# CSP and SRI

> **FR —** `design.externa.li` est autorisé pour le code ; une origine média
> séparée, uniquement pour les médias. Les fichiers critiques utilisent SRI + CORS.

## Target CSP for `share.externa.li`

```text
default-src 'self';
script-src 'self' https://design.externa.li;
style-src 'self' 'unsafe-inline' https://design.externa.li;
font-src 'self' https://design.externa.li;
img-src 'self' data: blob:;
media-src 'self' blob:;
connect-src 'self';
frame-src 'self';
base-uri 'none';
frame-ancestors 'none';
form-action 'self'
```

Adjust `connect-src` to the real API and upload endpoints. Add a separate media
origin only to `img-src`, `media-src`, and `connect-src`. Do not add a media
origin to `script-src`, `style-src`, or `font-src`. Do not add
`design.externa.li` to `img-src` unless the design system actually serves
images.

`'unsafe-inline'` for styles is needed only if the site inlines style blocks or
uses inline style attributes for dynamic CSS custom properties. Keep it scoped
to styles; never add `'unsafe-inline'` to `script-src`.

## SRI

```html
<link
  rel="stylesheet"
  href="https://design.externa.li/assets/themes/ascii/v1.0.0/css/externali-ascii.min.css"
  integrity="sha384-..."
  crossorigin="anonymous"
/>
```

- Use the hash from `manifest.json`.
- `crossorigin="anonymous"` is required for SRI on cross-origin resources.
- The asset origin must return `Access-Control-Allow-Origin` for the consumer
  origin.
- Fonts loaded from CSS also need CORS.

## Font preload

```html
<link
  rel="preload"
  href="https://design.externa.li/assets/themes/ascii/v1.0.0/fonts/ascii-mono.woff2"
  as="font"
  type="font/woff2"
  crossorigin
/>
```

## Scripts

```html
<script
  type="module"
  src="https://design.externa.li/assets/themes/ascii/v1.0.0/js/externali-ascii-cursor.min.js"
  integrity="sha384-..."
  crossorigin="anonymous"
></script>
```

Scripts are optional enhancements. If they fail to load, the page must remain
usable.

## Local fallback

If versioned assets cannot be loaded and the app has a build step, vendor the
exact CSS and font locally and load them from the app origin. The CSP can then
keep `design.externa.li` as an optional source. Do not hotlink a mutable
`latest` file.

## Guide CSP in meta

`design.externa.li` is served by GitHub Pages, which does not allow custom
response headers. The guide ships the following policy in a `<meta>` tag before
any stylesheet or script; `examples/` pages repeat the same policy:

```text
default-src 'self';
script-src 'self';
style-src 'self' 'unsafe-inline';
font-src 'self';
img-src 'self' data:;
connect-src 'self';
frame-src 'self';
media-src 'self';
object-src 'none';
base-uri 'none';
form-action 'self'
```

- `'unsafe-inline'` applies only to `style-src` (example CSS variables and
  generated swatches); `script-src` stays `'self'`.
- Versioned CSS and JS are self-hosted under
  `/assets/themes/ascii/v<version>/` and carry SRI from `manifest.json`; the
  guide needs no external code origin.
- `frame-ancestors`, HSTS, and custom cache headers cannot be delivered in a
  meta policy or on GitHub Pages; configure them on the zone/proxy if the threat
  model requires them.

## Checklist

- [ ] `https://design.externa.li` in `style-src`, `script-src`, `font-src`
      (apps using published assets).
- [ ] A separate media origin only in `img-src`, `media-src`, `connect-src`.
- [ ] SRI on CSS and JS.
- [ ] CORS on fonts and SRI resources for cross-origin apps.
- [ ] No inline scripts.
- [ ] No `unsafe-eval`.
- [ ] `frame-ancestors 'none'` as a response header (apps); meta CSP on the guide.
- [ ] Test with CSP reporting in development.
