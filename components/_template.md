---
id: component/template
title: Component document template
status: stable
version: 1.0.0
summary_fr: Modèle obligatoire pour toute fiche de composant.
---

# Component document template

> **FR —** Copier ce modèle pour chaque composant. `Intent`, `Markup`,
> `Accessibility`, `Do` et `Don't` sont obligatoires. Les autres sections
> (`Anatomy`, `Variants`, `States`, `CSS`, `Content rules`, `Related`) sont
> ajoutées lorsqu’elles apportent une information propre au composant. Les
> exemples doivent être copiables et testés.

```md
---
id: component/name
title: Name
status: stable
version: 1.0.0
summary_fr: Une phrase de résumé en français.
tokens: [--ext-fg, --ext-line]
examples: [code/examples/name.html]
---

# Name

> **FR —** Résumé.

## Intent

When and why to use it. When not to use it.

## Anatomy

```text
+------------------+
| label            |
+------------------+
```

## Variants

| Variant | Class | Use |
| --- | --- | --- |
| Default | `ext-name` | ... |
| Primary | `ext-name--primary` | ... |

## States

Default, hover, active, focus-visible, disabled, loading, error.

## Markup

```html
<!-- copy-paste example -->
```

## CSS

```css
/* Extract from code/src/css or a token-based example. No raw colors. */
```

## Do

- ...

## Don't

- ...

## Accessibility

- Keyboard behavior.
- ARIA.
- Touch target.
- Reduced motion.
- Screen reader text.

## Content rules

- Label length.
- Case.
- Error copy.

## Related

- `components/...`
- `patterns/...`
```
