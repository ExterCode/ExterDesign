---
id: foundation/brand-and-voice
title: Brand and voice
status: stable
version: 1.0.0
summary_fr: Identité de marque, nommage des sous-domaines et ton rédactionnel.
summary_en: Brand identity, subdomain naming, and editorial voice.
---

# Brand and voice

> **FR —** La marque est une seule famille de services. Le ton est direct,
> technique, calme et utile. Pas d’emoji, pas d’exclamations, pas de jargon
> inutile.

## Brand architecture

- Master brand: `externa.li`.
- Service brands: `share.externa.li` and future services.
- Display form: `externa.li/share` in prose and breadcrumbs, not
  `share.externa.li` inside the product UI unless the URL matters.
- The ASCII wordmark belongs to the master brand. Service pages use a compact
  text lockup, for example:

```text
externa.li/share
[ upload ] [ files ] [ account ]
```

Do not redraw the master wordmark for every subdomain. Use the text lockup and
keep the ASCII art for landing pages, empty states, and error pages.

## Voice

- Direct, factual, and calm.
- Short sentences. One idea per sentence.
- Technical when it helps; plain when it does not.
- No emoji, no exclamation marks, no jokes in error paths.
- No marketing superlatives. Say what the service does.
- Use the user’s vocabulary: file, link, upload, expire, password, delete.

## Case and punctuation

| Context | Case | Example |
| --- | --- | --- |
| Action button | UPPERCASE in brackets | `[ UPLOAD ]` |
| Secondary action | lowercase in brackets | `[ cancel ]` |
| Label | UPPERCASE, tracked | `FILE NAME` |
| Body | sentence case | `The link expires in 7 days.` |
| Status | UPPERCASE glyph + text | `[!] UPLOAD FAILED` |
| Breadcrumb | lowercase | `externa.li / share / files` |

Brackets are part of the interaction language. Do not use them in body copy
unless they are literal.

## Naming rules

- Use `externali` in code, package names, and file names.
- Use `externa.li` in prose, URLs, and metadata.
- Never use `externa-` as a code prefix.
- Service names are lowercase: `share`, `cdn`, `games`.
- File type labels are uppercase three-letter codes: `IMG`, `VID`, `ZIP`,
  `TXT`, `PDF`, `AUD`, `BIN`.

## Error voice

An error message must answer three questions:

1. What happened?
2. Is the user’s data safe?
3. What can the user do now?

```text
[!] UPLOAD FAILED
The file was not stored. Check your connection and try again.
[ retry ] [ cancel ]
```

Never blame the user. Never expose stack traces, internal IDs, or server paths.
