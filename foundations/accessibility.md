---
id: foundation/accessibility
title: Accessibility
status: stable
version: 1.0.0
summary_fr: Exigences d’accessibilité pour tous les composants et toutes les pages.
summary_en: Accessibility requirements for every component and page.
---

# Accessibility

> **FR —** L’accessibilité fait partie du design. Focus visible, clavier,
> contrastes, mouvement réduit et alternatives textuelles sont obligatoires.

## Baseline

- WCAG 2.2 AA minimum. Target AAA for body text where possible.
- The page works without JavaScript and without Canvas.
- The page works at 200% zoom and at 320px width.
- The page works in forced-colors mode.
- The page works with a keyboard only.
- The page declares the correct `lang`.

## Contrast

| Content | Minimum |
| --- | --- |
| Body text | 7:1 |
| Large text (≥24px or ≥19px bold, but bold is forbidden) | 4.5:1 |
| UI labels and metadata | 4.5:1 |
| Borders and decorative glyphs | 3:1 against adjacent colors |
| Focus indicator | 3:1 against adjacent colors |

`--ext-fg-faint` and `--ext-disabled` are not for essential text.

## Focus

```css
:focus-visible {
  outline: var(--ext-outline-width) solid var(--ext-focus);
  outline-offset: var(--ext-outline-offset);
}
```

- Never remove the outline without an equivalent visible replacement.
- Focus order follows the DOM order.
- The skip link is the first focusable element.
- The custom cursor never receives focus and never traps the pointer.

## Keyboard

- `Tab` / `Shift+Tab`: move focus.
- `Enter` / `Space`: activate buttons and links.
- `Escape`: close modal, drawer, menu, or cancel an inline edit.
- Arrow keys: navigate tabs, menus, and radio groups.
- `Home` / `End`: first/last item in a list or tab set.
- Do not implement keyboard shortcuts that conflict with browser or screen
  reader shortcuts without a way to disable them.

## Forms

- Every control has a visible `<label>` or an `aria-label` when the design
  intentionally hides the label.
- Hints use `aria-describedby`.
- Errors use `aria-invalid="true"` and link to the message with
  `aria-describedby`.
- Error summary at the top of the form links to each invalid field.
- Do not use placeholder as a label.
- Required fields use `*` plus `aria-required="true"` and a legend.

## Images and ASCII art

- Decorative ASCII art: `aria-hidden="true"`.
- Meaningful ASCII art: provide adjacent text or an accessible name.
- User images: meaningful `alt`, or empty `alt` if decorative.
- The wordmark: `h1` with accessible name, art hidden.

## Motion and sound

- Respect `prefers-reduced-motion`.
- No autoplay audio.
- Sound is off by default and requires a user gesture.
- Provide a visible mute control when sound is available.

## Touch

- Targets at least `--ext-touch-target` (44×44px).
- At least `--ext-space-3` (8px) between adjacent targets.
- Do not rely on hover.
- Do not use swipe-only interactions.

## Testing

- Keyboard-only pass.
- Screen reader spot check (NVDA, VoiceOver, or Orca).
- 200% zoom and 320px viewport.
- `prefers-reduced-motion: reduce`.
- `forced-colors: active`.
- No-JavaScript pass.
- Automated axe scan with zero serious or critical violations.
