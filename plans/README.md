# improve-react audit — PrepDragon PWA

- **Commit audited**: `eaaada1` (branch `bionic/alternative`)
- **Scan**: `npx react-doctor@latest --json` v0.9.23 (React 19.3, Vite, Zustand; no TS, no compiler) — 34 diagnostics (5 errors, 29 warnings) before; **24 after** the 2026-12-11 follow-up pass (plans 001–004 executed; 1 error remains: LandingPage `effect-needs-cleanup` — cleanup IS present (`clearTimeout(blinkTimer.current)`), the analyzer cannot see timers scheduled inside the interval callback; accepted, see plan 005). Report deleted after vetting; this file is the durable record. Note: a `useEffectEvent` variant of plan 001 was tried and reverted — Doctor 0.9.23 flags it with spurious `rules-of-hooks`/`no-effect-event-in-deps` errors; the `useCallback` form only draws `prefer-use-effect-event` warnings. Browser verification also caught a latent bug fixed in passing: Enter was swallowed by the A–F letter branch (`'ENTER'` compares within `'A'..'F'`), so keyboard Check never fired.
- **Workflow note**: `improve-react` is read-only — it produced this audit + plans. Execution of the UI-relevant plans happened in the same session via the `impeccable` polish pass (marked DONE below); remaining plans are TODO for a follow-up executor.

## Vetted findings (ordered by leverage)

| # | Sev | Category | Location | Rule | Finding | Fix |
|---|---|---|---|---|---|---|
| 1 | HIGH | Bugs | `src/features/math/MathQuestionCard.jsx:21,30,46` | `rules-of-hooks` (error) | Early return before `useRef`/`useEffect` → hook order changes if `question` goes null; effect also has no dep array (re-subscribes every render) | Plan 001 — **DONE** (polish pass) |
| 2 | HIGH | Bugs | `src/pages/AppPage.jsx:326` | `exhaustive-deps` | Assets drawer `useMemo` depends on 3 fields but renders full `state` → stale drawer content | Plan 002 — **DONE** (polish pass) |
| 3 | MEDIUM | Bugs | MathQuestionCard:78,96 · LearnView:105,115 · AppPage:57,295 | `no-array-index-as-key` | Index keys on hot lists (options, hints, key points, exam history) | Plan 003 — **PARTIAL** (hot lists fixed; LandingPage/DragonCarePanel remain) |
| 4 | MEDIUM | Security | `src/components/AssetsDrawer.js:306`, `src/utils/gdcMath.js:237` (`new Function`), `src/components/MathText.jsx:6` (`dangerouslySetInnerHTML`) | `no-eval`, `dangerous-html-sink` | Calculator evaluates expression strings via `new Function`; MathText injects KaTeX HTML. Local-only app, inputs are the user's own + bundled bank — bounded, but a real sink if bank/custom questions become untrusted | Plan 004 — TODO |
| 5 | LOW | Maintainability | ExamRunner (29 cyc.), AppPage (29), LearnView (20), LandingPage giant | `no-giant-component`, `no-high-complexity-react-function` | Legacy bridge components are large; splitting is valuable but not user-visible | Plan 005 — TODO |
| 6 | LOW | Accessibility | DragonStage:41 (click w/o key handler), ExamRunner:353,373 (`prefer-html-dialog`), LandingPage:61 (effect timer w/o cleanup — error), :210 | various | Bounded a11y/robustness nits outside the practice hot path | Plan 005 — TODO (grouped) |

Rejected/noise: `js-set-map-lookups` warnings are in cold legacy paths (Sanctuary/Dashboard filters over ≤60 items) — premature to churn. `only-export-components` in LearnView — by-design constant export; leave.

## Missed opportunities (beyond the scan)

1. **Error boundary around legacy string-template mounts** (`LegacyMount`/`AssetsDrawer` in AppPage): render is try/caught, but a throw inside `wire*Events` or a legacy renderer white-screens the app shell. One class boundary in AppPage would contain it.
2. **First-run placement onboarding** (Duolingo pattern, see `docs/ux-references/firecrawl-extract/learning-environment/`): track → reason → level → daily goal → start-or-test. Additive capability; do as an `impeccable onboard` pass, not as a React fix.
3. **Question-bank search/filter memoization in LearnView** — `questions` filter is already `useMemo`d; no action until bank grows past ~1k.

## Execution order

001 → 002 → 003 (done items) → 004 (security, needs its own session) → 005.
