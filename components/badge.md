---
id: component/badge
title: Badge and status
status: stable
version: 1.0.0
summary_fr: Badge compact avec glyphe et texte, jamais une couleur seule.
tokens: [--ext-fg, --ext-fg-muted, --ext-line, --ext-font-size-xs]
examples: [code/examples/badge.html]
---

# Badge and status

> **FR —** Un badge est un mot court avec un glyphe. Il ne porte jamais
> d’information uniquement par la couleur.

## Intent

Use for file type, state, role, or count. Use an alert for a message that
requires action.

## Variants

| Variant | Class | Example |
| --- | --- | --- |
| Type | `ext-badge` | `IMG`, `VID`, `ZIP` |
| Status | `ext-badge ext-badge--status` | `[ok] READY` |
| Warning | `ext-badge ext-badge--warning` | `[!] EXPIRED` |
| Count | `ext-badge ext-badge--count` | `12` |
| Muted | `ext-badge ext-badge--muted` | `private` |

## Markup

```html
<span class="ext-badge">IMG</span>

<span class="ext-badge ext-badge--status">
  <span aria-hidden="true">[ok]</span> READY
</span>

<span class="ext-badge ext-badge--warning">
  <span aria-hidden="true">[!]</span> EXPIRED
</span>

<span class="ext-badge ext-badge--count" aria-label="12 files">12</span>
```

## CSS

```css
.ext-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--ext-space-2);
  padding: var(--ext-space-1) var(--ext-space-3);
  border: var(--ext-border-width) solid var(--ext-line);
  border-radius: var(--ext-radius);
  font-size: var(--ext-font-size-xs);
  letter-spacing: var(--ext-tracking-caps);
  line-height: var(--ext-line-tight);
  text-transform: uppercase;
  white-space: nowrap;
}
```

## Accessibility

- The glyph is `aria-hidden`; the text carries the meaning.
- A count badge has an accessible label if the number alone is ambiguous.
- Do not use a badge as the only error message.
- Do not use color for state.

## Do

- Keep labels to one or two words.
- Use uppercase for type and status.
- Use the same badge for the same meaning across pages.

## Don't

- Do not use a badge for a long sentence.
- Do not use a badge as a button.
- Do not animate a badge to attract attention.
