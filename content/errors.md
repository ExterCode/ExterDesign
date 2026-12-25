---
id: content/errors
title: Error messages
status: stable
version: 1.0.0
summary_fr: Structure des erreurs : glyphe, titre, cause, sécurité des données, action.
summary_en: Error structure: glyph, title, cause, data safety, and action.
---

# Error messages

> **FR —** Une erreur doit dire ce qui s’est passé, si les données sont saines,
> et quoi faire. Jamais de trace technique, jamais de blame.

## Structure

```text
[!] TITLE
What happened. Whether the data is safe. What to do next.
[ action ] [ secondary action ]
```

## Rules

- Title in uppercase, short, with `[!]`.
- Body in sentence case, one to three sentences.
- State data safety explicitly when relevant.
- Provide a recovery action.
- Do not expose stack traces, internal IDs, server paths, or SQL.
- Do not use color.
- Do not use “Oops” or exclamation marks.
- Do not blame the user.

## Examples

### Upload failed

```text
[!] UPLOAD FAILED
The file was not stored. Check your connection and try again.
[ retry ] [ cancel ]
```

### File too large

```text
[!] FILE TOO LARGE
photo.png is 32 MB. The limit is 25 MB per file.
[ choose another file ]
```

### Unsupported type

```text
[!] UNSUPPORTED TYPE
photo.heic is not supported. Use JPG, PNG, WEBP, or GIF.
[ choose another file ]
```

### Link expired

```text
[!] LINK EXPIRED
This link is no longer available. The file may have been deleted or expired.
[ upload a new file ]
```

### Rate limited

```text
[!] TOO MANY REQUESTS
Wait a minute and try again.
[ retry ]
```

### Server error

```text
[!] SOMETHING BROKE
The request failed. Your data was not changed.
[ retry ] [ status ]
```

## Form errors

- Link the message to the field with `aria-describedby`.
- Set `aria-invalid="true"`.
- Keep the message next to the field.
- For multiple errors, show a summary at the top and link each item.

## Security

- Do not reveal whether an account exists.
- Do not reveal internal IDs or file paths.
- Do not echo unsanitized user input.
- Log details server-side, not in the UI.
