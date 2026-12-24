---
id: component/link
title: Link
status: stable
version: 1.0.0
summary_fr: Liens inline et navigation, affordance par soulignement et flèche ASCII.
tokens: [--ext-fg, --ext-fg-muted, --ext-line-strong]
examples: [code/examples/link.html]
---

# Link

> **FR —** Un lien se reconnaît au soulignement et au contexte, jamais à une
> couleur. Les liens externes utilisent `->`.

## Intent

Use for navigation. Use a button for actions.

## Variants

| Variant | Class | Use |
| --- | --- | --- |
| Inline | `ext-link` | link inside prose |
| Quiet | `ext-link ext-link--quiet` | footer, metadata |
| External | `ext-link ext-link--external` | leaves the service |
| Back | `ext-link ext-link--back` | returns to a parent page |

## Markup

```html
<p>
  Read the <a class="ext-link" href="/help">upload guide</a>.
</p>

<a class="ext-link ext-link--external" href="https://example.com" rel="noreferrer">
  documentation <span aria-hidden="true">-&gt;</span>
</a>

<a class="ext-link ext-link--back" href="/files">
  <span aria-hidden="true">&lt;-</span> files
</a>
```

## States

| State | Rule |
| --- | --- |
| Default | `--ext-fg`, underline, `--ext-underline-offset` |
| Hover | underline thickness increases, no color change |
| Focus-visible | outline, 4px offset |
| Visited | same as default; no color change |
| Disabled | not applicable; remove the link instead |

## Accessibility

- Link text must make sense out of context. Never use “click here”.
- External links use `rel="noreferrer"` when appropriate.
- Do not open new windows without warning the user.
- The `->` glyph is `aria-hidden`.
- Touch targets at least 44×44px when the link is a standalone action.

## Do

- Use descriptive link text.
- Keep the underline.
- Use `->` only as a decorative suffix.

## Don't

- Do not use blue or any hue.
- Do not remove the underline from inline links.
- Do not use a link for an action that changes state.
