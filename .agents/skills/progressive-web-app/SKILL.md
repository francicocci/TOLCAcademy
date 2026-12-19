---
name: progressive-web-app
description: "Build and migrate Progressive Web Apps with React, Vite, and vite-plugin-pwa: offline support, installability, Workbox caching, and modular feature architecture. Trigger whenever the user mentions PWA, service workers, web app manifests, Workbox, vite-plugin-pwa, 'add to home screen', migrating a vanilla site to React/Vite, or wants their web app to work offline, feel native, or be installable. Specialized for the PrepDragon codebase (TOLC & IB prep, dragon Tamagotchi)."
risk: critical
source: community (specialized in-repo for PrepDragon, 2026-12-11)
date_added: "2026-03-17"
tags: [pwa, react, vite, vite-plugin-pwa, workbox, service-worker, frontend, offline, caching, zustand]
tools: [gemini, cursor, claude]
---

# Progressive Web Apps — React + Vite + vite-plugin-pwa (PrepDragon specialization)

A PWA needs: **HTTPS** (or localhost) for service workers, a **web app manifest**
(installability/appearance), and a **service worker** (offline caching).
With Vite, don't hand-roll `sw.js` — use **`vite-plugin-pwa`** (Workbox generateSW).

For PrepDragon the migrated app lives on branch `bionic/alternative`; vanilla
sources are preserved in `docs/legacy/`. See `docs/MIGRATION.md` for the parity log.

## When to use

- User asks for PWA / offline / installable / "add to home screen".
- Migrating vanilla HTML/CSS/JS to React + Vite with full PWA support.
- Setting up `vite.config.js`, manifest icons, runtime caching for sprites/audio.

Not for: pure static pages with no offline need, backend APIs, or native apps.

## 1. Scaffold (existing repo — do NOT run create-vite over it)

```bash
npm install react react-dom zustand katex
npm install -D vite @vitejs/plugin-react vite-plugin-pwa workbox-window
npm install -D tailwindcss                                                  # only if requested; PrepDragon keeps legacy CSS
```

**JavaScript vs TypeScript — recommendation for this codebase: JavaScript.**
All existing logic (`src/state/store.js`, `src/data/*`, `src/utils/*`) is plain
ESM with JSDoc-free data modules. TS would force typing ~14k lines before any
migration benefit; add types incrementally per-feature if ever needed.

Scripts in `package.json`: `dev` → `vite`, `build` → `vite build`,
`preview` → `vite preview`, `test:engine` → `node scripts/test-engine.mjs`.

## 2. Folder architecture (modular, feature-separated)

```
index.html                  Vite entry (#root, theme-color, iOS meta, fonts)
vite.config.js              react() + VitePWA(autoUpdate, standalone, runtime caches)
public/
  icons/                    icon-192/512.png + maskable-192/512.png (generated from assets/brand/prepdragon-logo.png)
  assets/                   copied sprites/scenes (~7 MB) — runtime-cached, NOT precached
src/
  main.jsx                  root + KaTeX CSS + landing.css + app.css + registerPWA()
  App.jsx                   tiny history router: / landing · /app app · /about about; Alt+M exam-mode key
  pages/                    LandingPage.jsx · AppPage.jsx (shell/tabs) · AboutPage.jsx
  features/
    math/                   MathQuestionCard.jsx (practice engine) · LearnView.jsx (lessons) · ExamRunner.jsx (timed, −0.25)
    dragon/                 DragonStage.jsx (iso room) · DragonShopModal.jsx (box-free carousel overlay) · DragonCarePanel.jsx (legacy stats)
    path/                   PathRoadmap.jsx (visual Duolingo-style roadmap with tap-to-expand popovers)
  components/               MathText.jsx ($…$ renderer) + legacy string-template views (bridge, see §4)
  state/
    store.js                LEGACY ENGINE — single source of truth, localStorage `scholaris_prep_state_v1`
    usePrepStore.js         Zustand binding layer over store.js (delegates every action verbatim)
  data/                     curriculum.js · questions.js · qotd.js · referenceAssets.js (unchanged)
  utils/                    mathRender.js (KaTeX npm import + fallback) · roomGrid · habboIsoEngine · statsAnalytics · gdcMath · billing
  styles/                   landing.css (extracted verbatim from old index.html) · app.css (verbatim legacy)
  pwa/registerPWA.js        virtual:pwa-register + beforeinstallprompt handling
docs/legacy/                index-vanilla.html · app-vanilla.html · about-vanilla.html (pre-migration snapshots)
docs/MIGRATION.md           parity checklist: ported vs bridged vs TODO
scripts/test-engine.mjs     engine regression check (XP/coins/persistence/KaTeX)
```

## 3. PWA configuration (`vite.config.js` — canonical values)

```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './', // GitHub Pages project sub-path + static previews
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false, // register in src/pwa/registerPWA.js via virtual:pwa-register
      includeAssets: ['icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-192.png', 'icons/maskable-512.png'],
      manifest: {
        name: 'PrepDragon — TOLC & IB Exam Prep', short_name: 'PrepDragon',
        id: './', start_url: './', scope: './',
        display: 'standalone', orientation: 'portrait-primary',
        background_color: '#1c1518', theme_color: '#1c1518',
        categories: ['education'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        navigateFallback: 'index.html',          // /app, /about deep links → shell
        cleanupOutdatedCaches: true,
        globPatterns: ['**/*.{js,css,html,woff2}'], // precache shell only (~1 MB)
        runtimeCaching: [
          { urlPattern: ({ url }) => url.pathname.includes('/assets/sprites/') || url.pathname.includes('/assets/scenes/'),
            handler: 'CacheFirst',
            options: { cacheName: 'prepdragon-artwork', expiration: { maxEntries: 240, maxAgeSeconds: 2592000 }, cacheableResponse: { statuses: [0, 200] } } },
          { urlPattern: ({ request }) => request.destination === 'audio' || request.destination === 'video',
            handler: 'CacheFirst',
            options: { cacheName: 'prepdragon-media', expiration: { maxEntries: 40, maxAgeSeconds: 2592000 }, rangeRequests: true } },
          { urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'prepdragon-fonts', expiration: { maxEntries: 24, maxAgeSeconds: 31536000 } } },
        ],
      },
    }),
  ],
});
```

**Icons:** generate from `assets/brand/prepdragon-logo.png` (512×512) with PIL —
center on `#1c1518`; maskable versions need content inside the center ~60% safe zone.
**Registration:** `registerSW({ immediate: true })` from `virtual:pwa-register`;
re-check `registration.update()` hourly. Capture `beforeinstallprompt` for a custom
Install button; iOS Safari has no such event (Share → Add to Home Screen + apple meta tags).

## 4. State: Zustand over the legacy engine (solving math updates the dragon)

Do **not** rewrite game rules during migration. `src/state/usePrepStore.js` wraps
`src/state/store.js` with Zustand and delegates every action
(`recordPracticeAttempt`, `careForDragon`, `completeExam`, `buyOrToggleRoomItem`, …).
Consequences that must hold:

- Same localStorage key **`scholaris_prep_state_v1`** → existing users keep dragon/XP/coins/badges.
- Correct answer: streak-scaled XP (`max(10, 25 − 5·hints) + min(15, streak·3)`), +1 Starberry,
  daily-goal bonus (+2 berries, +1 essence), essence every 3-streak. Miss: +5 Effort XP, streak reset.
- Exam submit → `store.completeExam(summary)` handles XD/essence/badges/mastery exactly as vanilla.
- Complex legacy DOM renderers (iso room `DragonArt.renderDragonRoom`, AssetsDrawer, League)
  are mounted via `dangerouslySetInnerHTML` + their `wire*Events` functions inside React
  components, then replaced feature-by-feature. Track each replacement in `docs/MIGRATION.md`.

KaTeX: `import katex from 'katex'` + `import 'katex/dist/katex.min.css'` (replaces CDN script).
Legacy `?v=N` asset URLs still work from `public/`; drop them per-feature as you touch files.

## 5. Verification (always run before claiming done)

```bash
npm run test:engine   # XP 200→225, +1 berry, badge first-step, persisted under same key, KaTeX renders
npm run build         # precache ≈28 entries; dist/sw.js + dist/manifest.webmanifest generated
npm run preview       # curl /, /app (200), /manifest.webmanifest, /sw.js, /icons/icon-192.png
```

Manual: DevTools → Application → Service Workers (activated, no errors);
Network → Offline → reload (shell + visited sprites load);
Lighthouse installability; iOS Safari manual install flow.

## 6. Visual-First UI Rules (PrepDragon)

- **Visuals over prose:** Use approved sprites, crisp icons, colour swatches, and progress bars instead of explanatory subtitles or micro-badges.
- **No super-small text:** Minimum permanent UI font size is `0.85rem` (`~14px`). Remove redundant captions under icons, portraits, and roadmap nodes rather than shrinking text (keep `aria-label` / `title`).
- **Progressive disclosure:** Keep roadmap node titles in tap-to-expand popovers, unit topics under the banner book button, and rules/settings/skill breakdowns inside collapsed `<details>` disclosures.
- **Box-free overlays:** Open sheets (like `DragonShopModal.jsx` next to Profile) use underline tabs, spotlight carousels, live palette swatches, and open spacing — never nested bordered cards.

## Pitfalls specific to this repo

- `base: './'` is required for the GH Pages sub-path; absolute `/assets/...` paths break there.
- Precache only the shell — `public/assets` is ~7 MB of sprites; runtime-cache it instead.
- Two global stylesheets (`landing.css`, `app.css`) share class names by design (legacy);
  don't "clean up" selectors without a visual regression check.
- `body[data-theme]` (landing) vs `body[data-mode]` (app) vs `body[data-device]` — keep all three in sync.
- Exam Mode (`serious`) must hide sanctuary/dragon visuals everywhere — enforced in `DragonStage` and tab filtering.
- Never cache authenticated/user HTML by URL; PrepDragon is local-only, but keep shell-only precache discipline.

## Checklist before shipping

- [ ] Served over HTTPS (or localhost); SW registers without errors
- [ ] Manifest: name/short_name/start_url/scope/display=standalone + 192/512 any+maskable icons
- [ ] Offline reload works (shell + cached artwork/fonts); audio/video CacheFirst with range requests
- [ ] `npm run test:engine` + `npm run build` pass; preview routes return 200
- [ ] Existing localStorage progress (`scholaris_prep_state_v1`) loads unchanged
- [ ] Tested Android Chrome install prompt and iOS Safari Add to Home Screen
- [ ] Visual-first check: no visible text `< 0.85rem`, redundant captions removed, secondary lists collapsible
- [ ] `docs/MIGRATION.md` parity list updated for every ported/bridged/TODO view
