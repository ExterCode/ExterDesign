---
id: asset/brand
title: Brand assets
status: stable
version: 1.0.0
summary_fr: Favicon, icône Apple, image Open Graph et wordmark ASCII prêts à l’emploi.
---

# Brand assets

> **FR —** Images de marque autorisées. Le favicon est carré, sans rayon. Le
> wordmark reste du texte ASCII, pas une image.

| File | Size | Use |
| --- | --- | --- |
| `externali-favicon.svg` | 64×64 | browser favicon, square, no radius |
| `externali-apple-touch-icon.png` | 180×180 | iOS home screen |
| `externali-og-ascii.png` | 1200×630 | default Open Graph card |
| `externali-wordmark-wide.txt` | 59×7 grid | wide ASCII wordmark source |
| `externali-wordmark-stacked.txt` | 41×15 grid | stacked wordmark source |

These are the only images allowed by `R-SHAPE-004` besides user content. Do not
add decorative images, textures, or screenshots to the design system.

The favicon uses the same `#000000` and `#ffffff` values as the color tokens.
The wordmark text files are plain 7-bit ASCII and are rendered with
`Ascii Mono` at weight 400.

See `components/wordmark.md` and `code/examples/wordmark.html`.
