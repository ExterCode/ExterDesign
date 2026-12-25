---
id: foundation/principles
title: Principles
status: stable
version: 1.0.0
summary_fr: Les principes fondateurs du langage visuel ASCII d’externa.li.
summary_en: Foundational principles of the externali ascii visual language.
---

# Principles

> **FR —** Le design system est monochrome, textuel et volontairement austère.
> La lisibilité et l’accessibilité passent avant l’effet.

## 1. The interface is a terminal, not a poster

The ASCII language comes from terminals, BBSes, and text files. It is a working
surface: dense, legible, and honest. Decoration must never compete with content.
Every glyph must have a reason.

## 2. Black and white is a constraint, not a limitation

Hierarchy comes from scale, spacing, opacity, borders, uppercase labels, and
glyphs. If a design needs color to work, the design is wrong. A grayscale
screenshot must be indistinguishable from the live page.

## 3. Text is the primary material

Use real text for labels, borders, progress, states, and decoration. Avoid SVG
icons and images. The only images in the product are user content, the favicon,
and the Open Graph card.

## 4. One system, many services

`externa.li`, `share.externa.li`, and future services share the same tokens,
components, and voice. A sub-brand may change its name and content, never its
visual grammar.

## 5. Progressive enhancement is mandatory

The static HTML must be complete. JavaScript adds the cursor, the animated
backdrop, and convenience. It must never be required to read, navigate, upload,
or recover from an error.

## 6. Accessibility is part of the aesthetic

Visible focus, keyboard order, reduced motion, sufficient contrast, and clear
microcopy are not compromises. They are the style.

## 7. No invented values

Tokens are the vocabulary. Components are the grammar. If a value or pattern is
missing, the correct move is to add it to the system deliberately, not to
improvise it in a page.

## 8. Calm by default

No autoplay sound, no attention loops, no surprise modals, no forced motion.
The interface waits for the user.

## Review questions

- Would this still work in a grayscale screenshot?
- Does it work with the keyboard, without a mouse, and without JavaScript?
- Is every visible value a token?
- Is the glyph decorative, or does it carry meaning that needs a text
  alternative?
- Does it feel like the same product as `externa.li`?
