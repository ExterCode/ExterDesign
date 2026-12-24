---
id: contract/agents
title: Agent contract
status: stable
version: 1.0.0
summary_fr: Contrat de lecture, contraintes absolues et ordre de priorité pour tout agent IA.
---

# Agent contract

> **FR —** Contrat destiné à tout agent IA qui utilise ce dossier. Lire dans
> l’ordre indiqué, ne jamais inventer de token ou de composant, et valider avec
> `npm run check` avant de rendre le travail.

You are working with the **externali ascii design system**. This folder is the
source of truth. Do not redesign it, do not import another visual language, and
do not infer missing values.

## Read order

1. `AI-CONTEXT.md`
2. `tokens/tokens.json`
3. `rules/forbidden.md`
4. `rules/must.md`
5. The task-specific file:
   - new guide site: `guide-site/BRIEF.md`
   - component work: `components/_template.md` + the component file
   - page work: the relevant `patterns/*.md`
   - review: `rules/review-checklist.md`

## Hard constraints

- Use `ext-*` classes, `--ext-*` tokens, `data-ext-*` attributes, and
  `externali-*` file names. Never introduce an `externa-*` prefix.
- Use only black, white, and neutral grays from `tokens/tokens.json`.
- Use one font family and one weight: `Ascii Mono`, 400.
- No `border-radius`, `box-shadow`, `text-shadow`, gradients, glow, blur, or
  colored focus.
- No emoji, Unicode icons, icon fonts, or decorative images.
- Use semantic HTML first. A `div` is never a button.
- Every interactive element must be keyboard reachable and have a visible
  `:focus-visible` state.
- Respect `prefers-reduced-motion`, `forced-colors`, touch pointers, and the
  no-JavaScript baseline.
- Never hardcode a color, spacing, font size, duration, or z-index outside
  `tokens/tokens.json` and generated `tokens.css`.
- Never add a dependency to the runtime CSS or JavaScript.
- Never copy secrets, deployment tokens, or user content into this folder.

## Source-of-truth order

If two files disagree, use this order:

1. `tokens/tokens.json`
2. `rules/forbidden.md` and `rules/must.md`
3. component/pattern specification
4. code example
5. prose explanation

When you change a token, regenerate `tokens.css`; never edit generated files.

## Output contract

When implementing a page or component, return:

- the files changed, with paths;
- the exact commands run;
- the checks that passed;
- any rule that could not be satisfied, with its rule id;
- no silent invention. If a value or component is missing, stop and ask.

For documentation changes:

- keep one concept per file;
- add YAML frontmatter with `id`, `title`, `status`, `version`, `summary_fr`;
- use RFC 2119 keywords (`MUST`, `SHOULD`, `MAY`) for normative statements;
- include a copy-paste example and a short accessibility note;
- link related files with relative paths.

## Validation

Run from `design/`:

```bash
npm run check
```

The check MUST pass before the work is considered complete. If the check cannot
run, report the exact error and do not claim success.

## If you are building `design.externa.li`

Read `guide-site/BRIEF.md` completely. Use Astro static output, no client
framework, and the local `code/src/css/externali-ascii.css` during development.
The guide must dogfood the same tokens, cursor, and backdrop. Do not create a
guide-only palette or a second component library.

## If you are migrating a page in `share.externa.li`

Read `implementation/integration-share.md` and the relevant pattern. Preserve
the page’s information architecture and behavior. This is a visual and
structural migration, not a redesign. Do not remove features to make the page
fit the theme.
