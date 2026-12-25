---
id: content/microcopy
title: Microcopy
status: stable
version: 1.0.0
summary_fr: Libellés, boutons, états et messages courts prêts à l’emploi.
summary_en: Ready-to-use labels, buttons, states, and short messages.
---

# Microcopy

> **FR —** Bibliothèque de libellés courts. Réutiliser les mêmes mots pour les
> mêmes actions dans toute la famille externa.li.

## Actions

| Context | Label |
| --- | --- |
| Primary upload | `[ UPLOAD ]` |
| Multiple files | `[ UPLOAD 2 FILES ]` |
| Cancel | `[ cancel ]` |
| Retry | `[ retry ]` |
| Copy link | `[ copy link ]` |
| Copied | `[ok] LINK COPIED` |
| Delete | `[!] delete` |
| Confirm delete | `[ delete 2 files ]` |
| Close | `[x]` + accessible name |
| Show password | `[ show ]` |
| Hide password | `[ hide ]` |
| Download | `[ download ]` |
| Report | `[ report ]` |
| Back | `<- back` |
| Next | `next ->` |

## States

| State | Copy |
| --- | --- |
| Loading | `UPLOADING...` |
| Determinate | `UPLOADING 42%` |
| Success | `[ok] UPLOAD COMPLETE` |
| Partial | `[!] 1 OF 2 FILES FAILED` |
| Error | `[!] UPLOAD FAILED` |
| Empty | `NO FILES YET` |
| No results | `NO RESULTS` |
| Expired | `[!] LINK EXPIRED` |
| Offline | `[!] NO CONNECTION` |
| Rate limit | `[!] TOO MANY REQUESTS` |

## Field labels

| Field | Label | Hint |
| --- | --- | --- |
| File name | `FILE NAME` | `Shown on the share page.` |
| Expiry | `EXPIRES` | `The link stops working after this date.` |
| Password | `PASSWORD` | `Optional. Required to view the file.` |
| Download limit | `DOWNLOADS` | `0 means unlimited.` |
| Search | `SEARCH` | `File name or type.` |

## Empty states

```text
NO FILES YET
Upload a file to create your first link.
[ UPLOAD ]

NO RESULTS
No file matches “photo”.
[ clear search ]

LINK EXPIRED
This link is no longer available.
[ upload a new file ]
```

## Toast messages

```text
[ok] LINK COPIED
[ok] SETTINGS SAVED
[ok] FILE DELETED
[!] COPY FAILED
```

## Rules

- Keep labels to one or two words.
- Use the same verb for the same action everywhere.
- Do not use synonyms for variety in UI.
- Do not put a period at the end of a button label.
- Do not use a question mark in a button label.
