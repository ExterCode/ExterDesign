---
id: pattern/upload
title: Upload pattern
status: stable
version: 1.0.0
summary_fr: Parcours d’upload complet : dépôt, file d’attente, options, progression, lien.
summary_en: End-to-end upload flow: drop, queue, options, progress, and link.
---

# Upload pattern

> **FR —** Le parcours d’upload doit être utilisable au clavier, sans glisser-
> déposer, et doit annoncer chaque étape. Le lien final est copiable.

## Flow

```text
[ choose files ] -> [ queue ] -> [ options ] -> [ upload ] -> [ link ]
```

1. The user chooses one or more files by click, keyboard, or drag.
2. The queue shows name, type, size, and remove action.
3. Options: expiry, password, download limit, visibility.
4. The primary action starts the upload.
5. Progress is shown per file and globally.
6. On success, show the share link with a copy button.
7. On failure, keep the queue and offer retry.

## Layout

```text
+------------------------------------------------------+
| UPLOAD                                               |
|                                                      |
| +--------------------------------------------------+ |
| | [ + ] DROP FILES HERE                            | |
| | or click to choose from your device              | |
| +--------------------------------------------------+ |
|                                                      |
| QUEUE                                                |
| +--------------------------------------------------+ |
| | photo.png   IMG  2.4 MB                  [x]     | |
| | notes.txt   TXT  1.2 KB                  [x]     | |
| +--------------------------------------------------+ |
|                                                      |
| OPTIONS                                              |
| EXPIRES [ 7 days v ]   PASSWORD [ optional ]         |
|                                                      |
| [ UPLOAD 2 FILES ]                                   |
+------------------------------------------------------+
```

## Components

- `dropzone.md`
- `progress.md`
- `form-field.md`
- `select.md`
- `input.md`
- `button.md`
- `alert.md`
- `toast.md`

## States

| State | UI |
| --- | --- |
| Empty | dropzone only |
| Queued | queue + options + primary action |
| Uploading | progress, primary disabled, cancel available |
| Partial failure | per-file error, retry failed files |
| Success | link panel, copy button, “upload more” |
| Offline | alert with retry; do not lose the queue |

## Copy

```text
[ + ] DROP FILES HERE
or click to choose from your device
JPG PNG WEBP GIF | max 25 MB per file

UPLOAD 2 FILES
UPLOADING 1 OF 2
[ok] 2 FILES UPLOADED
[!] 1 FILE FAILED
```

## Accessibility

- The dropzone is a label with a focusable file input.
- The queue is a list; each item has a remove button with an accessible name.
- Progress is announced at reasonable intervals, not every percent.
- The success link is a readonly input or a text block with a copy button.
- Errors are inline and linked to the file.
- The primary action is reachable by keyboard after the options.

## Security and privacy

- Validate type and size on the client for UX, and on the server for truth.
- Do not render file names as HTML.
- Do not put the share link in the page title until it exists.
- Never log file contents or passwords.
