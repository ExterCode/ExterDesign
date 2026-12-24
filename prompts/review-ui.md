---
id: prompt/review-ui
title: Prompt — review a UI
status: stable
version: 1.0.0
summary_fr: Prompt d’audit d’une page ou d’un composant contre les règles du système.
---

# Prompt — review a UI

> **FR —** Prompt d’audit d’une page ou d’un composant contre les règles.

```text
Review the following UI against the externali ascii design system.

Read:
1. design/AI-CONTEXT.md
2. design/rules/must.md
3. design/rules/forbidden.md
4. design/rules/review-checklist.md
5. design/foundations/accessibility.md
6. the relevant component/pattern specs.

Output a table with one row per violation:

| Rule id | Severity | File/line | Evidence | Fix |
| --- | --- | --- | --- | --- |

Severity:
- blocker: accessibility, security, or a hard forbidden rule;
- major: visual inconsistency or missing state;
- minor: documentation or polish.

Also report:
- what passes;
- what could not be checked and why;
- screenshots at 1440x900, 390x844, 320x568;
- keyboard, reduced-motion, forced-colors, and no-JS results.

Do not redesign the page. Do not suggest a second theme. Do not propose color.
If a rule is ambiguous, cite it and ask for clarification.
```
