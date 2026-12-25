---
id: guide/qa
title: Guide QA and evidence
status: stable
version: 1.0.0
summary_fr: Matrice de validation, commandes reproductibles et preuves QA pour design.externa.li.
---

# Guide QA and evidence

> **FR —** Ce document récapitule les contrôles exécutés sur le guide statique
> `design.externa.li`, les résultats obtenus, les commandes reproductibles et
> les preuves jointes sous `guide/qa/`.

## Release identity

| Field | Value |
| --- | --- |
| Site | <https://design.externa.li> |
| Design-system version | `1.0.0` (`VERSION` and `guide/DESIGN_SYSTEM_VERSION` match) |
| Verified implementation commit | `5340418da780a47abde493f3158fcd46578be85f` — workflow run [51817928978](https://github.com/ExterCode/ExterDesign/actions/runs/51817928978) deployed this build |
| Guide output | Static Astro build in ignored `guide/dist/` (109 HTML files: 62 site pages including 404, 23 examples, 24 source views; 198 files total) |
| Publication workflow | [`.github/workflows/pages.yml`](../.github/workflows/pages.yml) pushes `guide/dist/` to `gh-pages` |
| Hosting markers | [`guide/public/CNAME`](public/CNAME), [`guide/public/.nojekyll`](public/.nojekyll) |

## Result summary

| Check | Result | Evidence |
| --- | --- | --- |
| Root build and check | PASS - `css: 33.7 KB source, 26.4 KB minified`; docs, CSS, examples, and tokens checks pass (`179 files checked`) | `qa/build-log.txt` |
| Guide build and output check | PASS - 62 pages built, 15,203 output checks pass | `qa/build-log.txt` |
| Routes and status codes | PASS - 86 routes, 14 assets, 1 redirect, 0 failures | [`routes.txt`](qa/routes.txt), [`routes.json`](qa/routes.json) |
| Live GitHub Pages verification | PASS - 86 routes, 14 assets, 1 redirect, 0 failures; HTTPS custom domain, English-only output, `ExterDesign` branding, versioned asset paths, and custom 404 verified | [`live-verification.json`](qa/live-verification.json) |
| Axe accessibility audit | PASS - 85 pages, 0 serious/critical violations, 0 total violation nodes | [`axe-report.json`](qa/axe-report.json) |
| Keyboard-only audit | PASS - 15/15 representative templates, 0 focus-ring issues | [`keyboard-touch-report.json`](qa/keyboard-touch-report.json) |
| Touch-target audit | PASS - 85/85 routes at 390x844 coarse pointer, 0 standalone targets below 44x44px | [`keyboard-touch-report.json`](qa/keyboard-touch-report.json) |
| Component interactions | PASS - 16/16 checks for tabs, modal, and toast | [`interactions-report.json`](qa/interactions-report.json) |
| Browser smoke suite | PASS - 46/46 checks | [`smoke-report.json`](qa/smoke-report.json) |
| Lighthouse (4 routes x mobile/desktop) | PASS - 8/8 reports meet all thresholds | `qa/lighthouse/*.json` |
| Visual/monochrome screenshots | PASS - 8 screenshots at 1440x900, 390x844, 320x568, print, and 200% zoom; 0 non-gray pixels | [`screenshots/`](qa/screenshots/) |
| Design-system budgets | PASS - guide CSS 42.3 KB / 60 KB; guide JS 5.3 KB gzip / 20 KB | `qa/build-log.txt` |

All checks are green for the local static build and the live GitHub Pages
deployment. `qa/report.json` is the machine-readable aggregate of the evidence
files, and `qa/build-log.txt` records the final build commands and versions.

## Build and content verification

The root package and the guide MUST be built in order so `code/dist/` and
`manifest.json` exist before Astro copies them into the guide output:

```bash
# from the repository root
npm ci
npm run build
npm run check

# from guide/
npm ci
npm run build
npm run check
```

Observed results from the final run:

- Root build: `css: 33.7 KB source, 26.4 KB minified`; cursor and backdrop
  scripts built; `manifest.json` generated.
- Guide generation: `61 pages, 23 examples, 60 search entries, 79 tokens`.
- Astro build: `62 page(s) built` (`output: "static"`, no adapter, no client
  framework).
- Guide output check: `ok: 61 pages, 23 examples, 8334 internal links, 66
  external links, 62 HTML pages, 15203 checks`.
- Budget check: `guide CSS 42.3 KB / 60 KB, guide JS 5.3 KB gzip / 20 KB`.
- Root check reports `ok: 179 files checked`; it verifies frontmatter, token
  references, forbidden values, `ext-*`/`--ext-*` naming, example markup, and
  relative documentation links. The guide output check verifies routes,
  canonical URLs, OG/Twitter metadata, CSP meta, SRI hashes against
  `manifest.json`, self-hosted theme assets under
  `/assets/themes/ascii/v1.0.0/`, English-only output, `ExterDesign` branding,
  examples, sitemap, robots, search index, and budgets.

Content acceptance is enforced at build time and checked by the root/guide
checks: every foundation, component, and pattern page is emitted; every page
has an English summary and English-only rendered content, metadata, search
index, and public raw source copies; component pages follow
`components/_template.md`; code blocks are exact copies of real example files;
token references resolve against [`tokens/tokens.json`](../tokens/tokens.json);
internal links resolve; no placeholder text is emitted. The guide emits
versioned asset URLs under `/assets/themes/ascii/v1.0.0/`, uses `ExterDesign`
homepage and metadata branding with the `design.externa.li` header brand, and
rejects `lang="fr"`, French accented text, and legacy host/header mentions. The
route-to-source mapping is in [`CONTENT_MAP.md`](CONTENT_MAP.md).

## Routes and status codes

The local preview server mirrors GitHub Pages directory behavior (trailing-slash
redirects, custom 404 with HTTP 404). Results are in [`routes.txt`](qa/routes.txt)
and [`routes.json`](qa/routes.json):

- 61 guide pages: `200`.
- 23 standalone example pages under `/examples/<id>/`: `200`.
- `/404.html`: `200` static file with the custom 404 document.
- `/definitely-missing-route/`: `404` with the custom `404 / NOT FOUND` body
  and `robots` `noindex`.
- 14 checked assets (`/CNAME`, `/.nojekyll`, `/robots.txt`, `/sitemap.xml`,
  `/search-index.json`, guide CSS/JS, versioned theme CSS/JS/font under
  `/assets/themes/ascii/v1.0.0/`, brand icons/OG image): `200`.
- `/components/button` -> `/components/button/`: `301`.

Summary: `86 routes + 14 assets + 1 redirect checked; failed=0`.

## Accessibility and interaction verification

### Axe

Axe-core 4.14.1 ran in headless Microsoft Edge 159 against the local preview on
all 85 rendered targets: 61 guide pages, 23 example pages, and the custom 404.
Results in [`axe-report.json`](qa/axe-report.json):

- Audited pages: `85`.
- Serious/critical violations: `0`.
- Pages with serious/critical violations: `0`.
- Total violation nodes across all impacts: `0`.
- CSP violations: `0`; page errors: `0`.
- Incomplete nodes: `593` (axe manual-review heuristics; these are not
  violations and are supplemented by the keyboard, touch, contrast, and visual
  checks below).

### Keyboard-only pass

The keyboard harness visited 15 representative templates (home, section index,
foundation, component, pattern, rule, content, resource, changelog, tokens, AI,
about, search fallback, 404, and a standalone example). Each template is
keyboard reachable from the skip link through a complete focus cycle, the skip
link is first and visible on focus, and every focused control has a visible
focus ring. Results: `15/15` passed, `0` ring issues; focus stops per template
and full records are in [`keyboard-touch-report.json`](qa/keyboard-touch-report.json).

### Touch targets

Touch targets were audited at `390x844` CSS px with coarse-pointer emulation on
all 85 routes (all 61 guide pages, all 23 examples, and the custom 404). Every
standalone control, card/navigation/footer/breadcrumb/token/tab/table target is
at least `44x44` CSS px; `85/85` routes pass with zero standalone violations.
Inline prose and source-reference links inside sentences or table cells follow
the WCAG 2.5.8 inline-link exception and are counted separately in
[`keyboard-touch-report.json`](qa/keyboard-touch-report.json).

### Component interactions

[`interactions-report.json`](qa/interactions-report.json) records `16/16`
passing checks with no console errors or CSP violations:

- Tabs: initial state, ArrowRight moves focus/selection/panel, End jumps to the
  last tab, pointer click selects the expected tab.
- Modal: starts closed; opens as a native modal dialog; autofocus lands on the
  safe cancel action (not the destructive delete action); Escape and cancel
  close it and restore focus to the opener.
- Toast: polite live region; dynamic toast appears without stealing focus;
  dynamic and static close buttons dismiss; stack is capped at three; toasts
  auto-dismiss after five seconds.

### Smoke, responsive, and no-JavaScript checks

[`smoke-report.json`](qa/smoke-report.json) records `46/46` passing checks,
including:

- Home wordmark, ambient backdrop canvas, versioned theme CSS/font loading,
  one `h1`, and no 1440x900 overflow.
- Search dialog keyboard open/close and static `/search/` fallback; copy button
  with announced success and disabled no-JS state; mobile drawer modal focus
  trap, Tab/Shift+Tab containment, Escape close, and focus return.
- No horizontal overflow at 320x568 or 390x844 on home, components, tokens, AI,
  search, 404, and examples; 200% zoom (640x450 CSS px) has no overflow on home,
  button, tokens, and AI. The header brand uses the small token size below
  381px so the 320px header fits without horizontal scroll.
- Custom 404 HTTP status and noindex; print media hides navigation and uses
  black-on-white system colors; `prefers-reduced-motion: reduce` disables smooth
  scroll while keeping content; `forced-colors: active` remains usable.
- Without JavaScript, home, component code, search fallback link, and mobile
  footer navigation remain readable and styled.
- Strict monochrome screenshots; no CSP violations; one expected 404 network
  console error; no unexpected console errors; all 26 distinct network requests
  are same-origin.

## Lighthouse

Lighthouse 13.9.1 ran against the local preview on four representative routes
in mobile and desktop modes. All 8 reports meet the required thresholds
(performance >=95, accessibility 100, best practices >=95, SEO 100):

| Route | Mode | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | mobile | 100 | 100 | 100 | 100 | 1.5 s | 0 | 0 ms |
| `/` | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0 | 0 ms |
| `/components/button/` | mobile | 100 | 100 | 100 | 100 | 1.4 s | 0 | 0 ms |
| `/components/button/` | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0 | 0 ms |
| `/resources/tokens/` | mobile | 98 | 100 | 100 | 100 | 1.8 s | 0 | 20 ms |
| `/resources/tokens/` | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0 | 0 ms |
| `/ai/` | mobile | 100 | 100 | 100 | 100 | 1.4 s | 0 | 0 ms |
| `/ai/` | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0 | 0 ms |

The complete Lighthouse JSON files are in [`qa/lighthouse/`](qa/lighthouse/).
Each report records LCP below 2.5 s, CLS below 0.1, and a clean document.

## Visual verification

Screenshots in [`qa/screenshots/`](qa/screenshots/) were captured with headless
Microsoft Edge using `--disable-lcd-text` so Windows ClearType subpixel
antialiasing cannot introduce colored fringes. Every PNG was decoded and checked
for colored pixels:

| File | Viewport / state | Non-gray pixels |
| --- | --- | --- |
| `home-1440x900.png` | Home overview, 1440x900 | 0 |
| `copy-success-1440x900.png` | Copy-success state, 1440x900 | 0 |
| `components-320x568.png` | Components index, 320x568 | 0 |
| `ai-390x844.png` | AI page, 390x844 | 0 |
| `tokens-320x568.png` | Token viewer, 320x568 | 0 |
| `404-390x844.png` | Custom 404, 390x844 | 0 |
| `print-button.png` | Button page in print media, 1440x900 | 0 |
| `button-zoom200-640x450.png` | Button page at 200% zoom (1280x900 capture) | 0 |

All screenshots report `nonGray: 0`, `maxDiff: 0`, and `transparent: 0` in
[`smoke-report.json`](qa/smoke-report.json). Visual acceptance is also enforced
structurally: strictly monochrome tokens, one font family/weight (`Ascii Mono`,
400), radius 0, no shadows/gradients/glow/blur/emoji, ExterDesign ASCII wordmark
on the overview and 404, ambient backdrop on the overview only, and opaque
content surfaces.

## Security and serving

- CSP is delivered through `<meta http-equiv="Content-Security-Policy">` on
  every generated page and the 404; the smoke and interaction runs observed
  zero CSP violations.
- No inline scripts; page scripts are served from the site origin. The guide
  output check verifies SRI hashes for versioned theme CSS/JS against
  `manifest.json`.
- All CSS, JS, fonts, example assets, and brand files are self-hosted under
  `https://design.externa.li`; the CSP uses `script-src 'self'` and contains no
  external script origin.
- All 26 distinct network requests in the smoke run were same-origin; there
  were no external asset requests.
- External links use `rel="noreferrer"` where appropriate; no external link
  is required for the guide to render.

GitHub Pages serves static files and cannot set custom response headers.
Accordingly, CSP uses the meta `http-equiv` form, while `frame-ancestors`, HSTS,
and custom `Cache-Control` remain zone/proxy responsibilities. External media
origins and R2 publishing are outside this deployment; the guide ships its own
copy of the versioned theme assets under `/assets/themes/ascii/v1.0.0/`. See
[`implementation/csp.md`](../implementation/csp.md) and
[`implementation/deployment.md`](../implementation/deployment.md).

## Deployment and live verification

The workflow in [`.github/workflows/pages.yml`](../.github/workflows/pages.yml)
runs on every push to `main` (and manual dispatch): Node 22, `npm ci`, root
`npm run build` and `npm run check`, guide `npm ci`, `npm run build`, and
`npm run check`, then force-pushes `guide/dist/` to the generated `gh-pages`
branch. GitHub Pages repository settings are a one-time repository-admin
configuration (the workflow `GITHUB_TOKEN` cannot create or administer the
Pages site): **Source:** Deploy from a branch -> `gh-pages` / `/ (root)`,
**Custom domain:** `design.externa.li`, and **Enforce HTTPS** once DNS
validation completes. The tracked [`CNAME`](public/CNAME) contains
`design.externa.li`; [`guide/public/.nojekyll`](public/.nojekyll) keeps GitHub
Pages from running Jekyll.

Pages was enabled once by the repository admin with source `gh-pages` at `/`
and custom domain `design.externa.li`; the successful workflow run
[51817928978](https://github.com/ExterCode/ExterDesign/actions/runs/51817928978)
published `guide/dist/` for commit
`5340418da780a47abde493f3158fcd46578be85f`. Live verification in
[`qa/live-verification.json`](qa/live-verification.json) passed at
`2026-12-25T17:07:06.285Z`: 61 guide pages, 23 examples, `/404.html`,
`/definitely-missing-route/` (HTTP `404` custom page with `noindex`), 14 assets
(`/CNAME`, `/.nojekyll`, `robots.txt`, `sitemap.xml`, search index, guide
CSS/JS, versioned theme CSS/JS/font under `/assets/themes/ascii/v1.0.0/`, and
brand icons/OG image), and `/components/button` ->
`/components/button/` (`301`), with `0` failures. Home checks confirmed the
`ExterDesign` title, header brand `design.externa.li`, footer `(c) ExterDesign`,
CSP meta, canonical URL, versioned theme CSS under
`/assets/themes/ascii/v1.0.0/`, English-only markup, no legacy host/header
mentions, custom-domain CNAME, and `.nojekyll`. The follow-up QA-evidence commit
only updates `guide/QA.md` and `guide/qa/` and produces the same static output.

## Commands run

Build and verification commands from the repository root and `guide/`:

```bash
node --version                 # v26.13.1 in the local run; workflow uses Node 22
npm --version                  # 11.20.0
npm ci
npm run build
npm run check
cd guide
npm ci
npm run build
npm run check
node scripts/preview.mjs --port 4330
```

The local QA harnesses were installed outside the repository under the session
temporary directory (`qa-tools`) and run against the preview server. Their
commands were:

```powershell
node "$env:TEMP\opencode\a11y-audit.cjs"      # keyboard + touch -> guide/qa/keyboard-touch-report.json
node "$env:TEMP\opencode\axe.cjs"             # axe-core 4.14.1 -> guide/qa/axe-report.json
node "$env:TEMP\opencode\interactions.cjs"    # tabs/modal/toast -> guide/qa/interactions-report.json
node "$env:TEMP\opencode\smoke2.cjs"          # smoke + screenshots -> guide/qa/smoke-report.json
node "$env:TEMP\opencode\routes-check.cjs"    # routes/status -> guide/qa/routes.json, routes.txt
powershell -NoProfile -ExecutionPolicy Bypass -File "$env:TEMP\opencode\run-lighthouse.ps1"
node "$env:TEMP\opencode\live-verify.cjs" 5340418da780a47abde493f3158fcd46578be85f
```

The harnesses are not runtime dependencies and are not part of the published
site; the JSON, text, and PNG artifacts under `guide/qa/` are the committed
evidence.

## Accessibility note

This document uses semantic headings, tables with header cells, and relative
links; all commands are copyable plain text. The guide itself MUST keep semantic
HTML first, keyboard reachability, visible `:focus-visible` states, reduced
motion and forced-colors support, and a readable no-JavaScript baseline.
Validation evidence MUST be regenerated when guide markup, CSS, JavaScript,
tokens, or routes change.

## Limitations

- GitHub Pages cannot provide custom response headers; CSP is meta-delivered, and
  `frame-ancestors`, HSTS, and custom `Cache-Control` are not set by this site.
- External media origins and R2 publishing are outside this deployment; theme
  assets are self-hosted under `/assets/themes/ascii/v1.0.0/`.
- Lighthouse audits four representative routes rather than all 61 pages; the
  smoke and output checks cover the full route set.
- Axe incomplete nodes are manual-review heuristics rather than violations;
  keyboard, touch, token/contrast, and monochrome checks supplement the audit.
- Inline prose and source-reference links rely on the WCAG 2.5.8 inline-link
  exception; standalone controls and navigation targets are audited at
  `44x44` CSS px.
- Screenshots use Edge `--disable-lcd-text` to avoid ClearType color fringing;
  the strict monochrome pixel check depends on that flag.

## Evidence index

- [`qa/report.json`](qa/report.json) - machine-readable QA aggregate.
- `qa/build-log.txt` - final root and guide build/check log.
- [`qa/axe-report.json`](qa/axe-report.json)
- [`qa/keyboard-touch-report.json`](qa/keyboard-touch-report.json)
- [`qa/interactions-report.json`](qa/interactions-report.json)
- [`qa/smoke-report.json`](qa/smoke-report.json)
- [`qa/routes.json`](qa/routes.json) and [`qa/routes.txt`](qa/routes.txt)
- [`qa/live-verification.json`](qa/live-verification.json) - live GitHub Pages
  route, asset, redirect, CNAME, CSP, branding, English-only, and custom-404
  verification
- [`qa/lighthouse/`](qa/lighthouse/) - 8 Lighthouse JSON reports
- [`qa/screenshots/`](qa/screenshots/) - 8 strictly monochrome PNG captures
- [`guide-site/ACCEPTANCE.md`](../guide-site/ACCEPTANCE.md),
  [`guide-site/PAGES.md`](../guide-site/PAGES.md), and
  [`rules/review-checklist.md`](../rules/review-checklist.md)
