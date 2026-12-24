---
id: prompt/migrate-page
title: Prompt — migrate a share page
status: stable
version: 1.0.0
summary_fr: Prompt pour migrer une page de share.externa.li sans changer sa logique.
---

# Prompt — migrate a share page

> **FR —** Prompt pour migrer une page de `share.externa.li` sans changer sa
> logique.

```text
Migrate the page <route> of share.externa.li to the externali ascii design
system.

Read:
1. design/implementation/integration-share.md
2. design/patterns/<pattern>.md
3. the component specs used by the page
4. design/rules/forbidden.md
5. design/foundations/accessibility.md

Constraints:
- Preserve the information architecture, routes, copy meaning, and behavior.
- Do not remove features to make the page fit.
- Replace legacy styles; do not keep two visual systems.
- Use ext-* classes and --ext-* tokens only.
- Add the app shell, skip link, focus states, and responsive behavior.
- Add the cursor only if the page is not a dense form/admin table.
- Do not add the backdrop behind forms or tables.
- Keep the existing API and form names.

Deliver:
- the migrated page;
- a diff summary;
- before/after screenshots at 1440x900 and 390x844;
- keyboard, reduced-motion, no-JS, and CSP results;
- any rule that could not be satisfied.

Do not redesign the page. If the pattern does not cover a state, stop and ask.
```
