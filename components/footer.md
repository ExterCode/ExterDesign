---
id: component/footer
title: Footer
status: stable
version: 1.0.0
summary_fr: Pied de page HUD avec copyright, statut et liens secondaires.
tokens: [--ext-fg-muted, --ext-fg-subtle, --ext-space-5]
examples: [code/examples/footer.html]
---

# Footer

> **FR —** Le footer est un HUD discret : copyright, statut, liens. Pas de
> colonnes marketing, pas de newsletter.

## Intent

Use at the bottom of every page. It provides orientation and legal information,
not primary navigation.

## Anatomy

```text
2026 (c) externa.li        [ok] operational        privacy  terms  status
```

## Markup

```html
<footer class="ext-footer">
  <span class="ext-footer__note">
    <span class="ext-footer__glyph" aria-hidden="true">*</span>
    2026 &copy; externa.li
  </span>
  <span class="ext-footer__status">
    <span aria-hidden="true">[ok]</span> operational
  </span>
  <nav class="ext-footer__nav" aria-label="Footer">
    <a href="/privacy">privacy</a>
    <a href="/terms">terms</a>
    <a href="/status">status</a>
  </nav>
</footer>
```

## Rules

- Font size: `--ext-font-size-2xs` or `--ext-font-size-xs`.
- Uppercase only for the status label, not for links.
- Links use `--ext-fg-subtle` by default, `--ext-fg` on hover/focus.
- Keep the footer to one line on desktop and two or three lines on mobile.
- Do not add social icons. Use text links.
- Do not add a newsletter form unless the product actually has one.

## Accessibility

- `nav` has `aria-label="Footer"`.
- Status uses text, not color alone.
- Touch targets at least 44×44px.
- The copyright symbol is `&copy;`, not an image.

## Do

- Keep it quiet.
- Update the year at build time.
- Link to real pages only.

## Don't

- Do not use a large multi-column sitemap.
- Do not use a second font.
- Do not put the primary call to action in the footer.
