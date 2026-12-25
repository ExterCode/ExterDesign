---
id: component/checkbox-radio
title: Checkbox and radio
status: stable
version: 1.0.0
summary_fr: Cases et boutons radio avec glyphes `[ ]` / `[x]`, cibles tactiles complètes.
summary_en: Checkboxes and radio buttons with [ ] / [x] glyphs and full touch targets.
tokens: [--ext-fg, --ext-line, --ext-space-3, --ext-fg-subtle]
examples: [code/examples/checkbox-radio.html]
---

# Checkbox and radio

> **FR —** Cases et radios natifs, visuellement rendus avec `[ ]` et `[x]`.
> Le label est cliquable, la cible fait au moins 44px.

## Intent

- Checkbox: independent on/off choices, multi-select lists.
- Radio: one choice in a small set.
- Switch: immediate setting with instant effect. Do not use a switch in a form
  that requires a submit.

## Markup

```html
<label class="ext-check">
  <input class="ext-check__input" type="checkbox" name="remember" />
  <span class="ext-check__box" aria-hidden="true"></span>
  <span class="ext-check__label">Remember this device</span>
</label>

<fieldset class="ext-fieldset">
  <legend class="ext-fieldset__legend">EXPIRY</legend>
  <label class="ext-check">
    <input class="ext-check__input" type="radio" name="expiry" value="7" checked />
    <span class="ext-check__box" aria-hidden="true"></span>
    <span class="ext-check__label">7 days</span>
  </label>
  <label class="ext-check">
    <input class="ext-check__input" type="radio" name="expiry" value="30" />
    <span class="ext-check__box" aria-hidden="true"></span>
    <span class="ext-check__label">30 days</span>
  </label>
</fieldset>
```

## CSS

```css
.ext-check {
  display: inline-flex;
  align-items: center;
  gap: var(--ext-space-3);
  min-height: var(--ext-touch-target);
  cursor: pointer;
}

.ext-check__input {
  position: absolute;
  opacity: 0;
  width: var(--ext-border-width);
  height: var(--ext-border-width);
}

.ext-check__box::before {
  content: "[ ]";
  font-family: var(--ext-font-mono);
}

.ext-check__input:checked + .ext-check__box::before {
  content: "[x]";
}

.ext-check__input:focus-visible + .ext-check__box {
  outline: var(--ext-outline-width) solid var(--ext-focus);
  outline-offset: var(--ext-outline-offset);
}
```

The hidden input must remain focusable and must not be `display: none`.

## Accessibility

- The label wraps the input and the visible glyph.
- Use `<fieldset>` and `<legend>` for a radio group.
- Focus is visible on the glyph, not only on the hidden input.
- Do not use color for checked state.
- Touch target includes the label, at least 44px high.

## Do

- Put the label after the glyph.
- Use sentence case for labels.
- Keep the glyph and label on one line.

## Don't

- Do not build a checkbox from a `div`.
- Do not use `display: none` on the input.
- Do not use a switch for a choice that requires a submit.
