# 001 — Hoist hooks above the early return in MathQuestionCard and add effect deps

- **Status**: DONE (executed in the 2026-12-11 impeccable polish pass)
- **Commit**: `eaaada1`
- **Severity**: HIGH
- **Category**: Bugs & correctness
- **Rule**: `react-doctor/rules-of-hooks` (canonical: https://www.react.doctor/prompts/rules/react-doctor/rules-of-hooks.md — "hoist the hook above all branches and move the condition inside it")
- **Estimated scope**: 1 file

## Problem

`src/features/math/MathQuestionCard.jsx:21` returns early (`if (!question) return null;`) before `useRef` (line 30) and `useEffect` (line 46). If `question` ever transitions mounted→null, hook order changes and React can attach state to the wrong hook. The effect also has no dependency array, so the keydown listener is removed/re-added on every render (hot path: every keystroke/selection in practice).

## Target

All hooks unconditional at top level; `if (!question) return null;` after the last hook; handlers wrapped in `useCallback`; effect deps `[choose, checkAnswer, onNext, picked, question]`.

## Steps (executed)

1. Moved the early return below all hooks; guarded `choose`/`checkAnswer`/effect body with `if (!question) return`.
2. `choose`/`checkAnswer` in `useCallback` with explicit deps; effect subscribes once per dep change.
3. Verified: `npm run test:engine`, `npm run build`, React Doctor re-scan (both errors cleared), browser practice flow.

## Boundaries

- No prop API changes (later `onSkip`/progress props are additive and optional).
- Do not change recording semantics (`recordPracticeAttempt` payload unchanged).
