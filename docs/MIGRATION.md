# Vanilla → React + Vite + PWA migration (branch `bionic/alternative`)

Canonical pre-migration snapshots: `docs/legacy/index-vanilla.html`, `app-vanilla.html`, `about-vanilla.html`.
Run/verify: `npm run dev` · `npm run build` · `npm run preview` · `npm run test:engine`
Skill: `.agents/skills/progressive-web-app/SKILL.md`

## Preserved verbatim (no logic/styling loss)

| Asset | Where it lives now |
|---|---|
| Game engine: XP curve, Effort XP, Starberry/Essence economy, badges, room rules, exam scoring | `src/state/store.js` (unchanged) |
| Persistence | same key `scholaris_prep_state_v1` — existing progress carries over |
| Curriculum / question bank / QOTD / reference data | `src/data/*` (unchanged) |
| Iso projection, room grid, GDC math, stats analytics, billing utils | `src/utils/*` (unchanged; `mathRender.js` only swaps CDN KaTeX → npm `katex`) |
| App stylesheet (5818 lines) | `src/styles/app.css` (unchanged) |
| Landing stylesheet | extracted verbatim from old `index.html` `<style>` → `src/styles/landing.css` |
| Sprites / scenes / brand art | `public/assets/` (copy of `assets/`) |
| Iso sanctuary room renderer + animations | `src/components/DragonArt.js`, mounted by `DragonStage.jsx` |

## Ported to React components

- Landing page (hero, dual-mode preview + pet, carousel with blink/pet, parents, exams, tutoring inquiry form with same `prepdragon_tutor_inquiry_v1` payload + mailto, pricing, FAQ, reveal-on-scroll) → `src/pages/LandingPage.jsx`
- About page → `src/pages/AboutPage.jsx`
- App shell (header, nav pills, mobile tab bar, Exam Mode switch, Formulas/Tools) → `src/pages/AppPage.jsx`
- Dashboard (QOTD with legacy `completeQuestionOfTheDay` 25/5 XP, dragon stage) → `AppPage.jsx`
- Learn: tracks → skills → lesson (summary/key points/worked example) → practice engine → `src/features/math/LearnView.jsx`, `MathQuestionCard.jsx`
- Exam: timed runner, TOLC +1/−0.25/0, auto-submit, `completeExam()` → `src/features/math/ExamRunner.jsx`
- Sanctuary: stats (level/bond/energy/streak), care actions (feed/treat/train/pet/sleep), Everstone, room shop & inventory (buy/toggle, palettes, rugs, element) → `src/features/dragon/DragonCarePanel.jsx`
- Stats: readiness snapshot (`computeStatsSnapshot`), mastery list, badges, exam history → `AppPage.jsx`
- Global state: Zustand binding over legacy engine → `src/state/usePrepStore.js`; Alt+M shortcut preserved in `App.jsx`
- PWA: `vite.config.js` (autoUpdate, standalone, artwork/media/fonts runtime caches), icons in `public/icons/`, registration + install prompt in `src/pwa/registerPWA.js`

## Bridged (legacy renderer mounted inside React — replace incrementally)

| View | Bridge | Follow-up |
|---|---|---|
| Iso room interior | `DragonStage` mounts `renderDragonRoom` + `wireDragonRoomAnimations` | Pure-JSX room + drag/edit-grid |
| Assets drawer (formulas/periodic/calculator/scratchpad) | `AppPage.AssetsDrawer` mounts `renderAssetsDrawer` | Port tabs to React; GraphingCalc canvas is the big one |
| League | `LegacyLeague` mounts `renderLeagueView` | Port to JSX (pure display, easy) |

## Phase 2 TODO (files exist, logic intact, UI not yet ported)

- `src/components/BillingView.js` + `src/utils/billing.js` → Plans & checkout UI
- `src/components/ModuleBuilder.js` → custom question builder UI
- `src/components/TesterBar.js` → beta tester presets bar (`store.applyTesterPreset` already exposed)
- `src/components/GraphingCalc.js` → React GDC (canvas; `src/utils/gdcMath.js` ready)
- `src/components/LessonDiagrams.js` → SVG diagrams in LearnView
- Full legacy ExamSimulator section flow (multi-section, scratchpad integration) beyond the seeded-question runner
- Strip legacy `?v=N` cache-bust query strings from asset URLs in `store.js`/`DragonArt.js` as files are touched

## Language decision

**JavaScript** (not TypeScript): the entire existing engine/data layer is plain ESM;
TS would mean typing ~14k lines before migration value. Revisit per-feature later.
