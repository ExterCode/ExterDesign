---
id: component/tabs
title: Tabs
status: stable
version: 1.0.0
summary_fr: Onglets ARIA avec navigation clavier et contenu associé.
tokens: [--ext-line, --ext-fg, --ext-fg-muted, --ext-space-4]
examples: [code/examples/tabs.html]
---

# Tabs

> **FR —** Onglets pour basculer entre des vues apparentées. Pas pour la
> navigation principale. Clavier : flèches, Home, End.

## Intent

Use when the user needs to switch between a small set of related views without
leaving the page: file details, share settings, activity. Use navigation for
routes.

## Markup

```html
<div class="ext-tabs">
  <div class="ext-tabs__list" role="tablist" aria-label="File sections">
    <button
      class="ext-tabs__tab"
      role="tab"
      id="tab-details"
      aria-selected="true"
      aria-controls="panel-details"
      tabindex="0"
    >
      details
    </button>
    <button
      class="ext-tabs__tab"
      role="tab"
      id="tab-settings"
      aria-selected="false"
      aria-controls="panel-settings"
      tabindex="-1"
    >
      settings
    </button>
  </div>

  <section
    class="ext-tabs__panel"
    role="tabpanel"
    id="panel-details"
    aria-labelledby="tab-details"
    tabindex="0"
  >
    ...
  </section>
  <section
    class="ext-tabs__panel"
    role="tabpanel"
    id="panel-settings"
    aria-labelledby="tab-settings"
    tabindex="0"
    hidden
  >
    ...
  </section>
</div>
```

## States

| State | Rule |
| --- | --- |
| Selected | `aria-selected="true"`, `--ext-fg`, underline |
| Unselected | `--ext-fg-muted` |
| Hover | `--ext-fg` |
| Focus | outline on the tab |
| Disabled | `aria-disabled="true"`, no pointer events |

## Keyboard

- `ArrowLeft` / `ArrowRight`: previous/next tab, wrap.
- `Home` / `End`: first/last tab.
- `Enter` / `Space`: activate if activation is manual.
- Only the selected tab is in the tab order (`tabindex="0"`); others `-1`.

## Accessibility

- `role="tablist"`, `role="tab"`, `role="tabpanel"`.
- `aria-controls` and `aria-labelledby` link tabs and panels.
- Do not use tabs for content that should be a link.
- Panels have `tabindex="0"` when they contain no focusable element.

## Do

- Keep labels short and lowercase.
- Use two to five tabs.
- Preserve state in the URL when it matters.

## Don't

- Do not use color for the selected tab.
- Do not auto-rotate tabs.
- Do not put a tab inside a tab.
