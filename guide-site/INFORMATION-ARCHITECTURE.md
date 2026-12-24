---
id: guide-site/information-architecture
title: Guide information architecture
status: stable
version: 1.0.0
summary_fr: Arborescence, navigation et modèle de contenu du site design.externa.li.
---

# Information architecture

> **FR —** Une navigation à trois niveaux : sections, pages, ancres. La recherche
> couvre les titres et le corps. Chaque page a un sommaire.

## Tree

```text
design.externa.li
├── Overview
├── Foundations
│   ├── Principles
│   ├── Brand and voice
│   ├── Color
│   ├── Typography
│   ├── Spacing and layout
│   ├── Borders and surfaces
│   ├── ASCII glyphs
│   ├── Motion
│   └── Accessibility
├── Components
│   ├── App shell
│   ├── Wordmark
│   ├── Navigation
│   ├── Footer
│   ├── Button
│   ├── Link
│   ├── Form field
│   ├── Input
│   ├── Select
│   ├── Checkbox and radio
│   ├── Table
│   ├── Card and panel
│   ├── Badge and status
│   ├── Alert
│   ├── Modal
│   ├── Toast
│   ├── Tabs
│   ├── Breadcrumb
│   ├── Pagination
│   ├── Dropzone
│   ├── Progress
│   ├── File preview
│   └── Empty state
├── Patterns
│   ├── Upload
│   ├── File view
│   ├── Gallery
│   ├── Auth
│   ├── Admin
│   └── Error pages
├── Resources
│   ├── CDN
│   ├── CSP and SRI
│   ├── Changelog
│   └── Downloads
├── AI usage
└── About
```

## Navigation

- Desktop: fixed left sidebar, 260px, scrollable, grouped by section.
- Mobile: a `[ menu ]` button opens a drawer; the current page is always
  visible.
- Top bar: brand `externa.li/design`, search, version badge.
- Right side: table of contents on pages with `h2`/`h3`, sticky below the top
  bar.
- Breadcrumbs on component and pattern pages.

## URL rules

- Lowercase, hyphenated.
- Trailing slash on every route (`/components/button/`); the root is `/`.
- Component pages: `/components/<id>/`.
- Pattern pages: `/patterns/<id>/`.
- Foundation pages: `/foundations/<id>/`.
- Anchors are stable and derived from the heading slug.

## Content model

Each page has frontmatter:

```yaml
---
title: Button
description: One-sentence summary.
section: components
status: stable
since: 1.0.0
related: [link, form-field]
---
```

The guide adds:

- `summary_fr` from the source doc;
- `source` path in the design folder;
- `examples` list;
- `tokens` list;
- `rules` list.

## Search

- Build-time index of title, description, headings, and body text.
- Client-side search, no server.
- Results show section, title, and a short excerpt.
- Keyboard: `/` focuses search, arrows move, Enter opens, Escape closes.
- Empty state: `NO RESULTS` + clear action.

## Page layout

```text
+------------------------------------------------------+
| top bar: brand / search / version                    |
+----------+-------------------------------------------+
| sidebar  | h1 + summary                              |
|          | content                                   |
|          |                                           |
|          | table of contents (desktop)               |
+----------+-------------------------------------------+
| footer                                               |
+------------------------------------------------------+
```

## Content ordering

1. Summary and French summary.
2. Status and version.
3. Anatomy or example.
4. Usage rules.
5. Markup and CSS.
6. Do/don’t.
7. Accessibility.
8. Related links.
