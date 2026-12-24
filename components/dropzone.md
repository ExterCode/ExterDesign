---
id: component/dropzone
title: Dropzone
status: stable
version: 1.0.0
summary_fr: Zone de dépôt de fichiers, input natif, états drag, file d’attente et erreurs.
tokens: [--ext-line, --ext-line-strong, --ext-surface, --ext-space-7]
examples: [code/examples/dropzone.html]
---

# Dropzone

> **FR —** La zone de dépôt est un `<label>` qui contient un input file natif.
> Le glisser-déposer est une amélioration, pas le seul moyen.

## Intent

Use on the upload page and in the empty state of the file list. It must work
with click, keyboard, drag, and paste where relevant.

## Anatomy

```text
+------------------------------------------------------+
|                                                      |
|                    [ + ]                             |
|              DROP FILES HERE                         |
|         or click to choose from your device          |
|                                                      |
|         JPG PNG WEBP GIF  |  max 25 MB per file      |
|                                                      |
+------------------------------------------------------+
```

## Markup

```html
<label class="ext-dropzone" for="upload-input" data-ext-dropzone>
  <span class="ext-dropzone__glyph" aria-hidden="true">[ + ]</span>
  <span class="ext-dropzone__title">DROP FILES HERE</span>
  <span class="ext-dropzone__hint">or click to choose from your device</span>
  <span class="ext-dropzone__meta">
    JPG PNG WEBP GIF <span aria-hidden="true">|</span> max 25 MB per file
  </span>
  <input
    class="ext-dropzone__input"
    id="upload-input"
    name="files"
    type="file"
    multiple
    accept="image/jpeg,image/png,image/webp,image/gif"
  />
</label>

<p class="ext-dropzone__status" role="status" aria-live="polite"></p>
```

The input is visually hidden but focusable. The label provides the click target.

## States

| State | Rule |
| --- | --- |
| Default | 1px `--ext-line` border, `--ext-surface` |
| Hover | border `--ext-line-strong` |
| Focus-within | focus outline |
| Drag over | `data-ext-state="drag"`, strong border, glyph `[ + ]` |
| Uploading | `aria-busy="true"`, progress component |
| Error | alert below, `[!]` |
| Disabled | `--ext-disabled`, `disabled` |

## Behavior

- Validate type and size before upload.
- Show a queue with one row per file.
- Allow removing a queued file.
- Do not start the upload on drop without a clear indication if the page has
  settings (expiry, password).
- Announce the number of accepted files in the live region.

## Accessibility

- The label is the accessible name of the input.
- Keyboard: focus the input, press Enter/Space to open the file picker.
- Drag-and-drop is optional; the click path is mandatory.
- The status region is `aria-live="polite"`.
- Errors are specific and linked to the queue.

## Do

- Keep the target large.
- Show accepted types and size limits.
- Provide a visible “choose files” action.

## Don't

- Do not use a `div` with drag events only.
- Do not hide the file input with `display: none`.
- Do not auto-upload without confirmation if settings are required.
