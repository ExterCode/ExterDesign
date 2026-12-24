---
id: prompt/implement-component
title: Prompt — implement a component
status: stable
version: 1.0.0
summary_fr: Prompt pour implémenter un composant à partir de sa fiche et des règles.
---

# Prompt — implement a component

> **FR —** Prompt pour implémenter un composant à partir de sa fiche.

```text
Implement the component <id> from design/components/<id>.md.

Read:
1. design/components/_template.md
2. design/components/<id>.md
3. design/rules/must.md
4. design/rules/forbidden.md
5. design/foundations/accessibility.md
6. design/code/examples/<id>.html (if it exists)

Rules:
- Use the exact ext-* classes and --ext-* tokens from the spec.
- Do not add a new token or class without updating tokens.json and the spec.
- Use semantic HTML.
- Include all states: default, hover, active, focus-visible, disabled,
  loading/error where applicable.
- Add an example page and a visual check.
- Add the component to the guide index and to manifest.json.

Deliver:
- the CSS and/or JS changes;
- the example;
- the doc updates;
- the commands run and their result.

If the spec and the existing code disagree, report the conflict and ask. Do not
silently choose one.
```
