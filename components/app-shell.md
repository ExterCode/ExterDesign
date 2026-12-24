---
id: component/app-shell
title: App shell
status: stable
version: 1.0.0
summary_fr: Structure de page commune : skip link, header, main, footer et fond.
tokens: [--ext-bg, --ext-surface, --ext-container-xl, --ext-z-header]
examples: [code/examples/app-shell.html]
---

# App shell

> **FR —** Le shell fournit la structure, pas le contenu. Header, main, footer,
> skip link et fond ASCII optionnel.

## Intent

Use for every page of `share.externa.li` and the guide. It guarantees the same
header/footer rhythm, focus order, and backdrop behavior.

Do not use the landing-page `.stage` layout for content pages: it locks scroll
and centers a single wordmark. The app shell scrolls normally.

## Anatomy

```text
+------------------------------------------------------+
| skip link (visually hidden until focus)              |
+------------------------------------------------------+
| header: brand / nav / account                        |
+------------------------------------------------------+
| main                                                 |
|   +------------------------------------------------+ |
|   | container                                      | |
|   +------------------------------------------------+ |
+------------------------------------------------------+
| footer: status / copyright / links                   |
+------------------------------------------------------+
```

## Markup

```html
<a class="ext-skip-link" href="#main">Skip to content</a>

<div class="ext-shell">
  <div class="ext-backdrop" data-ext-backdrop="ambient" aria-hidden="true"></div>

  <header class="ext-header">
    <a class="ext-brand" href="/">
      <span class="ext-brand__mark" aria-hidden="true">externa.li</span>
      <span class="ext-sr-only">externa.li home</span>
    </a>
    <nav class="ext-nav" aria-label="Main">
      <a class="ext-nav__link" href="/files" aria-current="page">
        <span aria-hidden="true">&gt;</span> files
      </a>
      <a class="ext-nav__link" href="/upload">upload</a>
    </nav>
    <a class="ext-header__action" href="/account">[ account ]</a>
  </header>

  <main class="ext-main" id="main" tabindex="-1">
    <div class="ext-container">...</div>
  </main>

  <footer class="ext-footer">
    <span class="ext-footer__note">2026 &copy; externa.li</span>
    <span class="ext-footer__status">[ok] operational</span>
  </footer>
</div>
```

## Layout rules

- `min-height: 100dvh` on the shell.
- Header sticky is allowed; it uses `--ext-z-header`.
- Main content uses `--ext-container-*` and `--ext-gutter`.
- Footer is not fixed; it follows content.
- The backdrop is `position: fixed`, `z-index: var(--ext-z-backdrop)`, and
  `pointer-events: none`.
- Content sits above the backdrop with an opaque surface when text overlaps it.

## Accessibility

- Skip link is the first focusable element.
- `main` has `id="main"` and `tabindex="-1"` for the skip target.
- Header navigation has `aria-label`.
- `aria-current="page"` marks the active item.
- The backdrop is `aria-hidden` and never focusable.

## Do

- Use the shell on every page.
- Keep the header height stable across routes.
- Put the page title in an `h1` inside `main`.

## Don't

- Do not use `position: fixed` for the whole page.
- Do not hide the footer on mobile.
- Do not put the animated backdrop behind forms without a surface.
