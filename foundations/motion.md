---
id: foundation/motion
title: Motion
status: stable
version: 1.0.0
summary_fr: Mouvement court, fonctionnel, jamais décoratif au détriment du contenu.
summary_en: Short, functional motion that never competes with content.
---

# Motion

> **FR —** Le mouvement est court et fonctionnel. Le fond ASCII et le curseur
> sont les seules signatures animées. Tout doit s’arrêter avec
> `prefers-reduced-motion`.

## Durations

| Token | Value | Use |
| --- | --- | --- |
| `--ext-duration-fast` | 120ms | hover, color, opacity |
| `--ext-duration-base` | 180ms | default transition |
| `--ext-duration-slow` | 240ms | maximum UI transition |

Nothing in the UI may exceed 240ms. The backdrop and the cursor have their own
loops and are exempt, but they must still respect reduced motion.

## Easing

```css
--ext-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
```

Use linear only for progress bars and the signal ramp. Do not use bounce,
elastic, or spring easing in UI transitions.

## What may animate

- The ASCII backdrop: slow, low-contrast glyph motion.
- The glyph cursor: dot follows the pointer, ring trails with a spring. Its
  geometry uses `--ext-cursor-dot-size` and `--ext-cursor-ring-size`; the
  active ring expands to `--ext-touch-target`.
- The signal ramp under the wordmark.
- Progress bars and loading dots.
- Opacity and border color on hover/focus.

## What must not animate

- Layout properties (`width`, `height`, `top`, `left`) except the cursor ring.
- Text blocks entering on scroll.
- Parallax, scroll-jacking, and sticky reveal effects.
- Attention loops, pulsing buttons, or shaking errors.
- Background motion behind long text without a scrim.

## Reduced motion

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.001ms !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    transition-delay: 0s !important;
  }
}
```

- The backdrop draws one static frame, then stops.
- The cursor is disabled entirely.
- The signal ramp shows a static state.
- Loading indicators must still communicate progress without motion, using text
  such as `UPLOADING 42%`.

## Performance

- Animate `transform` and `opacity` only.
- Cap the backdrop at 30fps and pause when the document is hidden.
- Cap device pixel ratio and backing-store pixels.
- Do not run a `requestAnimationFrame` loop when nothing is visible.
