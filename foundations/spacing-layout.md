---
id: foundation/spacing-layout
title: Spacing and layout
status: stable
version: 1.0.0
summary_fr: Échelle d’espacement 4px, conteneurs, grille et points de rupture.
summary_en: 4px spacing scale, containers, grid, and breakpoints.
---

# Spacing and layout

> **FR —** L’espacement suit une échelle de 4px. Les conteneurs et les points de
> rupture sont fixes. Aucune valeur magique.

## Spacing scale

| Token | Value | Use |
| --- | --- | --- |
| `--ext-space-1` | 2px | hairline adjustment |
| `--ext-space-2` | 4px | tight inline gap |
| `--ext-space-3` | 8px | default inline gap |
| `--ext-space-4` | 12px | compact block gap |
| `--ext-space-5` | 16px | default block gap |
| `--ext-space-6` | 24px | section gap |
| `--ext-space-7` | 32px | large section gap |
| `--ext-space-8` | 48px | page section gap |
| `--ext-space-9` | 64px | hero gap |
| `--ext-space-10` | 96px | maximum vertical rhythm |

Do not use 6px, 10px, 18px, 28px, or any other value. If the scale is missing a
step, add a token deliberately.

## Component geometry

| Token | Value | Use |
| --- | --- | --- |
| `--ext-touch-target` | 44px | minimum interactive target |
| `--ext-modal-width` | 32rem | modal dialog maximum width |
| `--ext-toast-width` | 24rem | toast region maximum width |
| `--ext-dropzone-min-height` | 220px | upload dropzone |
| `--ext-preview-min-height` | 240px | file preview frame |
| `--ext-progress-height` | 8px | native progress bar |
| `--ext-grid-min` | 220px | card and preview grid track |

Component geometry is part of the token contract: do not repeat these values as
literals in component CSS.

## Containers

| Token | Width | Use |
| --- | --- | --- |
| `--ext-container-sm` | 36rem | narrow form, docs column |
| `--ext-container-md` | 56rem | default content |
| `--ext-container-lg` | 72rem | wide content |
| `--ext-container-xl` | 90rem | application shell |

```css
.ext-container {
  width: min(100% - (2 * var(--ext-gutter)), var(--ext-container-md));
  margin-inline: auto;
}
```

## Breakpoints

| Name | Width | Behavior |
| --- | --- | --- |
| `xs` | 480px | compact phone |
| `sm` | 640px | phone landscape |
| `md` | 768px | tablet |
| `lg` | 1024px | desktop |
| `xl` | 1280px | wide desktop |

Use `min-width` queries. The base styles are mobile-first.

## Application shell

```text
+------------------------------------------------------+
| header: brand / nav / actions                        |
+------------------------------------------------------+
|                                                      |
| main: container, sections, panels                    |
|                                                      |
+------------------------------------------------------+
| footer: status / copyright / links                   |
+------------------------------------------------------+
```

- Header height: `--ext-header-height` (56px), 64px on wide screens if needed.
- Footer height: `--ext-footer-height` (48px).
- Gutters: 20px mobile, 24px tablet, 32px desktop.
- Main content starts below the header with at least `--ext-space-6`.
- Use `min-height: 100dvh` for full-height pages, not `100vh`.
- Respect `env(safe-area-inset-*)` on mobile.

## Readability

- Body line length: maximum `--ext-line-length` (72ch).
- Forms: maximum `--ext-container-sm` (36rem).
- Tables: allow horizontal scroll inside a bordered container; never shrink
  text below 11px.
- Empty states: center the glyph and the message, left-align the action list.

## Responsive rules

- Do not hide essential actions on mobile. Move them into a visible action row.
- Do not rely on hover. Every hover affordance has a focus and touch equivalent.
- At 320px width, the page must not scroll horizontally.
- At 200% zoom, content must reflow without clipping.
- Use `clamp()` only with token values, for display type or gutters.
