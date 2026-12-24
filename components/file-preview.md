---
id: component/file-preview
title: File preview
status: stable
version: 1.0.0
summary_fr: Aperçu de fichier avec cadre, type, taille, actions et fallback texte.
tokens: [--ext-line, --ext-surface, --ext-fg-muted, --ext-space-4]
examples: [code/examples/file-preview.html]
---

# File preview

> **FR —** L’aperçu montre le contenu utilisateur dans un cadre bordé. Les
> images et vidéos sont du contenu, pas de la décoration. Prévoir un fallback.

## Intent

Use on the file detail page and in the gallery lightbox. Use a compact variant
in lists.

## Anatomy

```text
+------------------------------------------------------+
| [ IMG ]  photo-2026-12-21.png              [x] close |
+------------------------------------------------------+
|                                                      |
|                 (user image)                         |
|                                                      |
+------------------------------------------------------+
| 2.4 MB  |  1920x1080  |  uploaded 2026-12-21         |
+------------------------------------------------------+
```

## Markup

```html
<figure class="ext-preview">
  <div class="ext-preview__frame">
    <img
      class="ext-preview__media"
      src="/media/photo-2026-12-21.png"
      alt="A cat sleeping on a keyboard"
      width="1920"
      height="1080"
      loading="lazy"
      decoding="async"
    />
  </div>
  <figcaption class="ext-preview__meta">
    <span class="ext-badge">IMG</span>
    <span>2.4 MB</span>
    <span aria-hidden="true">|</span>
    <span>1920x1080</span>
    <span aria-hidden="true">|</span>
    <time datetime="2026-12-21">2026-12-21</time>
  </figcaption>
</figure>
```

## Fallbacks

| Type | Fallback |
| --- | --- |
| Image | alt text + dimensions |
| Video | poster or text description + native controls |
| Audio | native audio element + filename |
| PDF | `[PDF]` badge + download link |
| Archive | `[ZIP]` badge + file list if available |
| Unknown | `[BIN]` badge + download link |

## Accessibility

- Every image has meaningful `alt` or empty `alt` if decorative.
- Video has captions or a transcript when it contains speech.
- Do not autoplay media with sound.
- The preview frame is not a button unless it opens a lightbox; then use a real
  button with an accessible name.
- Provide a download link next to the preview.

## Do

- Reserve the aspect ratio to avoid layout shift.
- Use `loading="lazy"` below the fold.
- Keep user content inside an opaque frame.

## Don't

- Do not use a user image as a background.
- Do not crop essential content.
- Do not overlay text on a busy image without a scrim.
