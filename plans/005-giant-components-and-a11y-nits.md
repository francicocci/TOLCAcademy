# 005 — Split giant components and clear bounded a11y diagnostics

- **Status**: PARTIAL (2026-12-11) — DONE: LandingPage timer cleanup (ref-held inner timeout; Doctor still flags nested scheduling — accepted false positive, cleanup verified in code) and carousel `role="group"`; ExamRunner confirm/leave converted to native `<dialog open>` with in-flow CSS. BY-DESIGN: DragonStage canvas clicks keep the existing keyboard/SR move-controls in SanctuarySection (F4) instead of adding a tab stop to the room. TODO remains: giant-component splits (ExamRunner/AppPage/LandingPage).
- **Commit**: `eaaada1`
- **Severity**: LOW
- **Category**: Maintainability & architecture (+ Accessibility)
- **Rule**: `react-doctor/no-giant-component`, `no-high-complexity-react-function`, `prefer-html-dialog`, `click-events-have-key-events`, `no-static-element-interactions`, `effect-needs-cleanup`
- **Estimated scope**: ExamRunner, AppPage, LandingPage, DragonStage (behavior-preserving extraction only)

## Problem

ExamRunner (complexity 29, >300 lines), AppPage (29), LearnView (20), LandingPage (19, >300 lines) concentrate most app logic. Bounded a11y items: DragonStage canvas click at `:41` has no keyboard path; two ExamRunner overlays (`:353`, `:373`) should be native `<dialog>`; LandingPage `:61` starts a `setTimeout` in an effect with no cleanup (error) and `:210` has a click handler on a static element.

## Steps

1. Extract pure helpers/hooks first (no JSX moves): ExamRunner question selection/timer logic; AppPage `QotdCard`/`StatsView` already separate — extract `SanctuarySection` and `LegacyMount` helpers.
2. Convert ExamRunner overlays to `<dialog>` with `showModal()`/close on Escape; verify focus returns to the invoking control.
3. DragonStage: mirror the furniture click with the existing keyboard move controls (already in SanctuarySection) — add `tabIndex`/`role`/`onKeyDown` only if the canvas element itself stays interactive.
4. LandingPage timer effect: return `() => clearTimeout(id)`.
5. Re-run React Doctor full scan; complexity warnings should drop without behavior change (manual pass of exam brief → flash → submit).

## Boundaries

- No visual redesign in this plan (that is `impeccable` work); preserve class names and copy.
- If a split risks the legacy engine wiring, stop at step 1 for that file and note it.
