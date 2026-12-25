---
id: content/voice
title: Voice and tone
status: stable
version: 1.0.0
summary_fr: Ton rédactionnel, casse, ponctuation et règles de clarté.
summary_en: Editorial tone, case, punctuation, and clarity rules.
---

# Voice and tone

> **FR —** Direct, calme, factuel. Une idée par phrase. Pas d’emoji, pas
> d’exclamations, pas de jargon inutile.

## Principles

- Say what happened, what it means, and what to do next.
- Prefer concrete nouns and verbs over abstractions.
- Use the user’s words: file, link, upload, expire, password, delete.
- Do not blame the user.
- Do not use humor in error paths.
- Do not promise more than the system does.

## Case

| Element | Case | Example |
| --- | --- | --- |
| Page title | sentence case | `Upload files` |
| Section label | UPPERCASE | `QUEUE` |
| Button primary | UPPERCASE in brackets | `[ UPLOAD ]` |
| Button secondary | lowercase in brackets | `[ cancel ]` |
| Field label | UPPERCASE | `FILE NAME` |
| Status | UPPERCASE | `[ok] READY` |
| Link | lowercase | `view files` |
| Body | sentence case | `The link expires in 7 days.` |

## Punctuation

- One space after a period.
- No exclamation marks.
- Use the serial comma only when it clarifies.
- Use `...` for loading, not `…` (the font supports it, but the ASCII style
  prefers three periods).
- Use straight quotes in code and file names; typographic quotes are allowed in
  prose if the font supports them.
- Use `-` for ranges in dense UI (`1-7 days`); use “to” in prose.

## Numbers and units

- File sizes: `1.2 MB`, `12 KB`, binary units.
- Dimensions: `1920x1080`.
- Dates: `2026-12-21` in tables; `21 December 2026` in prose.
- Times: `14:30 UTC` or the user’s locale with a time zone.
- Percentages: `42%`.
- Counts: `1 file`, `2 files`.

## Avoid

- “Oops”, “Whoops”, “Uh oh”.
- “Simply”, “just”, “easy”.
- “Please” in every sentence; once is enough.
- “Invalid input” without saying what is invalid.
- “Error 500” without a human explanation.
- Marketing language.
