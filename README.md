<p align="center">
  <a href="https://abdullah-alam-dev.github.io/"><img src="docs/hero.svg" alt="Abdullah Alam — Building AI that can be verified" width="900"></a>
</p>

<p align="center">
  <a href="https://abdullah-alam-dev.github.io/"><b>▶ Live site: abdullah-alam-dev.github.io</b></a> ·
  <a href="https://github.com/abdullah-alam-dev">GitHub</a> ·
  <a href="https://www.linkedin.com/in/abdullah-alam-dev">LinkedIn</a> ·
  <a href="mailto:abdullahalamcs@gmail.com">Email</a>
</p>

<p align="center">
  <a href="https://github.com/abdullah-alam-dev/abdullah-alam-dev.github.io/actions/workflows/deploy.yml"><img alt="Build, check & deploy" src="https://github.com/abdullah-alam-dev/abdullah-alam-dev.github.io/actions/workflows/deploy.yml/badge.svg"></a>
  <a href="https://github.com/abdullah-alam-dev/abdullah-alam-dev.github.io/actions/workflows/links.yml"><img alt="Link check" src="https://github.com/abdullah-alam-dev/abdullah-alam-dev.github.io/actions/workflows/links.yml/badge.svg"></a>
  <img alt="Zero dependencies" src="https://img.shields.io/badge/dependencies-0-34d399">
  <img alt="Static" src="https://img.shields.io/badge/hosting-GitHub%20Pages-a78bfa">
</p>

My personal site: a single cinematic page with a deep-space hero, orbiting flagship demos, animated proof dashboards, and a section on how I help local small businesses in Faisalabad use AI in English and Urdu.

Every number on the page comes from the projects' own test suites and eval sets. The automated check suite (`npm test`, 208 checks) fails the build if any of them drift.

<p align="center"><img src="docs/hero.jpg" alt="Hero: name in animated gradient type, five flagship orbs orbiting a pulsing core" width="860"></p>

## What's on the page

| Section | What it shows |
|---|---|
| **Hero** | Canvas starfield, aurora, shooting stars, gradient name with a shine sweep, 5 flagship orbs on energy wires around a pulsing core (each opens its live demo), typing taglines, magnetic buttons |
| **Ticker** | Scrolling ribbon of project names + proof numbers |
| **OpenWorks reviewer strip** | Each partner criterion linked to the section that proves it (I'm an OpenWorks Partner *applicant*) |
| **Flagship constellation** | 5 tilt-and-glow cards, each with its own animated scene: alien eye, radar + REC, citation beams, latency waterfall, crisis map |
| **Trophy room** | Counters (5 · 408 · 235 · 1.000 · 22 · 3) with the arithmetic shown, quality rings, tests-per-project bars |
| **AI for small businesses** | Case studies for Aria, MCP Business Assistant, and FlowBooks: business type → pain → solution → measurable result |
| **How I'd work with you** | Listen-first process, a first community-day plan for Faisalabad, monthly workshop topics, 4+ days/month + 1 workshop/month |
| **Skills map** | The 7 OpenWorks focus areas, each linked to a real project |
| **AI products** | CausaAI, MCP Business Assistant, Aria, FlowBooks, GeoTaskPro, each with an animated scene |
| **How I build** | Grounded · Governed · Verifiable, as an animated pipeline |
| **Journey** | Timeline that draws itself as you scroll: GCUF → SMIT → Deaimer → 5 live flagships |
| **Toolbox** | Skill planets orbiting a glowing core |
| **About + contact** | Signal-tower scene, local-business call to action, email / copy-email / LinkedIn / GitHub, honest notes |

Easter egg: type **`verify`** anywhere (or enter the Konami code).

<p align="center">
  <img src="docs/flagships.jpg" alt="Flagship cards with animated mini-scenes" width="49%">
  <img src="docs/proof.jpg" alt="Trophy room with counters, rings and bars" width="49%">
</p>
<p align="center">
  <img src="docs/small-business.jpg" alt="AI for small businesses case studies" width="49%">
  <img src="docs/work-with-me.jpg" alt="How I'd work with you: process, community day plan, workshops" width="49%">
</p>
<p align="center"><img src="docs/mobile-hero.jpg" alt="Mobile layout of the hero" width="260"></p>

## Stack

Plain **HTML + CSS + vanilla JavaScript**, with zero runtime and zero build dependencies, chosen to keep it light.

- About 110 KB of HTML/CSS/JS before compression. No fonts, frameworks or images to download apart from the favicon.
- Canvas and orbit animations pause when off-screen or when the tab is hidden.
- `prefers-reduced-motion` is respected: animations stop and content shows in its final state.
- Dark and light themes, keyboard accessible (skip link, visible focus, logical tab order), responsive from 320 px up.
- SEO: title, description, canonical, Open Graph/Twitter card with a generated 1200×630 image, JSON-LD `Person`, sitemap, robots.
- PWA-lite: a service worker caches only this site's own files, so it works offline after the first visit and never touches the other project sites on the same domain.

## Run locally

```bash
npm test          # build to dist/ + 200+ content, a11y and SEO checks
npm run serve     # http://localhost:4173
npm run links     # every external link must return HTTP 200
```

Node 18+ is the only requirement; nothing to install.

## Deploy

Deployment is automated with GitHub Actions: pushing to `main` runs `deploy.yml`, which builds the site, runs the 208 checks (`npm test`), and publishes `dist/` to the `gh-pages` branch that GitHub Pages serves. A separate `links.yml` workflow verifies every external link returns HTTP 200 on each push and weekly (Mondays).

## Updating content

All content lives in [`site/index.html`](site/index.html), with one clearly commented block per section (`<!-- ===== FLAGSHIPS ===== -->` and so on).

1. **Change a number:** edit it in `site/index.html` (card chips, trophy `data-count`, ring `data-value` + label, bar `--v` + label), then update the expected value in [`scripts/check.mjs`](scripts/check.mjs). The checks fail if the two disagree.
2. **Add a project:** copy an `<article class="pcard …">` block, then add its repo to the link list in `scripts/check.mjs`.
3. **Preview:** `npm test && npm run serve`.
4. **Publish:** `git commit` and `git push` to `main` — GitHub Actions builds, checks, and deploys automatically (see Deploy above). The site is live about a minute later.

To regenerate the social preview image, edit `scripts/og.html` and screenshot it at 1200×630 into `site/assets/og.png`.

## Layout

```
site/            the website (deployed)
  index.html     all content
  css/style.css  design system, scenes, themes, reduced motion
  js/main.js     starfield, orbit, typer, counters, tilt, magnetic buttons, easter egg
  sw.js          offline cache (own files only)
scripts/         build, checks, link checker, local server, screenshot helper
docs/            README images
```

---

<p align="center">Faisalabad, Pakistan · Building AI that can be verified.</p>
