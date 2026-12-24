---
id: component/empty-state
title: Empty state
status: stable
version: 1.0.0
summary_fr: État vide avec glyphe ASCII, message utile et action principale.
tokens: [--ext-fg-muted, --ext-line, --ext-space-7]
examples: [code/examples/empty-state.html]
---

# Empty state

> **FR —** Un état vide explique pourquoi il n’y a rien et propose l’action
> suivante. Pas de grande illustration, pas de message vague.

## Intent

Use when a list, search, or page has no content. It is a normal state, not an
error.

## Anatomy

```text
+------------------------------------------------------+
|                                                      |
|                        [ ]                           |
|                   NO FILES YET                       |
|        Upload a file to create your first link.      |
|                                                      |
|                   [ UPLOAD ]                         |
|                                                      |
+------------------------------------------------------+
```

## Markup

```html
<section class="ext-empty" aria-labelledby="empty-title">
  <span class="ext-empty__glyph" aria-hidden="true">[ ]</span>
  <h2 class="ext-empty__title" id="empty-title">NO FILES YET</h2>
  <p class="ext-empty__copy">
    Upload a file to create your first link.
  </p>
  <a class="ext-button ext-button--primary" href="/upload">[ UPLOAD ]</a>
</section>
```

## Variants

| Variant | Message | Action |
| --- | --- | --- |
| First use | `NO FILES YET` | upload |
| Search | `NO RESULTS` | clear filters |
| Filter | `NO MATCHES` | reset filter |
| Expired | `LINK EXPIRED` | upload again |
| Error | `NOT FOUND` | back to files |

## Rules

- The glyph is decorative and `aria-hidden`.
- The title is an `h2` when the page already has an `h1`.
- The copy explains the cause in one sentence.
- The action is the next step, not “learn more”.
- Keep the state inside the normal page shell.

## Accessibility

- The section is labelled by the title.
- The action is a real link or button.
- Do not use an alert role for a normal empty state.
- Do not move focus automatically.

## Do

- Be specific: “No files yet” is better than “Nothing here”.
- Offer one clear action.
- Keep the layout stable when content arrives.

## Don't

- Do not use a giant ASCII illustration.
- Do not blame the user.
- Do not show a loading spinner for an empty state.
