---
id: checklist/release
title: Checklist — release
status: stable
version: 1.0.0
summary_fr: Vérifications avant publication d’une version immuable sur assets.externa.li.
---

# Checklist — release

> **FR —** À vérifier avant de publier une version sur `assets.externa.li`.

- [ ] `VERSION`, `tokens.json`, and `manifest.json` agree.
- [ ] `CHANGELOG.md` has an entry with the date and change type.
- [ ] `npm run build` succeeds.
- [ ] `npm run check` succeeds.
- [ ] All examples render at 1440×900, 390×844, and 320×568.
- [ ] Screenshots are strictly grayscale.
- [ ] Axe reports zero serious or critical issues.
- [ ] No-JS, reduced-motion, forced-colors pass.
- [ ] CSS and JS sizes are within budget.
- [ ] SRI hashes are generated.
- [ ] The font and license are included.
- [ ] No `externa-*` identifier was introduced.
- [ ] `assets.externa.li` CORS allows the intended origins.
- [ ] Cache headers are immutable on the version path.
- [ ] Unknown paths return 404, no directory listing.
- [ ] `cdn.externa.li` is not in `script-src`.
- [ ] A rollback version is documented.
- [ ] The guide repository is pinned to the new tag.
