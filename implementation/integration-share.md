---
id: implementation/integration-share
title: Integration in share.externa.li
status: stable
version: 1.0.0
summary_fr: Ordre d'intégration du thème dans share : socle, composants, pages, QA.
summary_en: Integration order for the theme in share: foundation, components, pages, and QA.
---

# Integration in `share.externa.li`

> **FR —** Intégrer le design system progressivement : socle, shell, composants
> P0, puis pages. Ne pas refondre la logique métier.

## Preconditions

- `share` has a staging environment.
- CSP can be updated and tested.
- Version `1.0.0` of the assets is published under
  `https://design.externa.li/assets/themes/ascii/v1.0.0/`, or vendored locally.
- The share stack is known (framework, router, form library, upload flow).

## Step 1 — Load the foundation

```html
<html lang="en" data-ext-theme="ascii">
  <head>
    <link rel="preconnect" href="https://design.externa.li" crossorigin />
    <link
      rel="preload"
      href="https://design.externa.li/assets/themes/ascii/v1.0.0/fonts/ascii-mono.woff2"
      as="font"
      type="font/woff2"
      crossorigin
    />
    <link
      rel="stylesheet"
      href="https://design.externa.li/assets/themes/ascii/v1.0.0/css/externali-ascii.min.css"
      integrity="sha384-..."
      crossorigin="anonymous"
    />
  </head>
  ...
</html>
```

- Set `data-ext-theme="ascii"` on `html`.
- Add `meta name="color-scheme" content="dark"`.
- Set `meta name="theme-color" content="#000000"`.
- Do not set a different background on `body`; let the core tokens apply.

## Step 2 — App shell

Replace the existing header/footer with `components/app-shell.md`. Keep the
existing routes and labels. Add the skip link. Move the main content inside
`<main id="main" tabindex="-1">`.

## Step 3 — Migrate components in order

1. Buttons and links.
2. Form fields, inputs, selects, checkboxes.
3. Tables and file lists.
4. Dropzone and upload queue.
5. Panels, badges, alerts.
6. Modal, toast, tabs.
7. Breadcrumb and pagination.

For each component, map the existing markup to the `ext-*` classes and remove
the legacy CSS. Do not keep both visual systems on the same page.

## Step 4 — Add enhancements

- Cursor: include `externali-ascii-cursor.min.js` on desktop pages. Add
  `data-ext-cursor="off"` on admin or dense forms if needed.
- Backdrop: add `<div class="ext-backdrop" data-ext-backdrop="ambient"
  aria-hidden="true"></div>` only on pages with an opaque content surface.
  Skip it on upload, forms, and admin tables.
- Do not enable sound in 1.0.0.

## Step 5 — Page migration

Migrate in this order:

1. 404 and error pages.
2. Upload page.
3. File view page.
4. Gallery / file list.
5. Auth pages.
6. Account.
7. Admin.

## Step 6 — QA

- Run the guide’s `npm run check` against the design system.
- Run the share app’s tests.
- Add visual regression for the migrated pages.
- Test 320px, 200% zoom, keyboard, reduced motion, forced colors, no-JS.
- Verify CSP with no violations in the console.
- Verify a separate media origin is not in `script-src`.

## Do not

- Do not redesign the information architecture in the same change.
- Do not add a second theme.
- Do not keep legacy colors or fonts behind a feature flag.
- Do not use `!important` to win specificity; fix the layer order.
