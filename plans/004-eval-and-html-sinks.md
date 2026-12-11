# 004 — Replace `new Function` evaluation and audit HTML sinks

- **Status**: DONE (2026-12-11) — `src/utils/safeMathEval.js` parser replaces both `new Function` sites; `scripts/test-safe-math.mjs` corpus passes. Browser pass also exposed+fixed a legacy bridge bug: calc keypad clicks updated globals but never the display (no-op rerender) — handler now updates `.calc-expr`/`.calc-val` directly. `2+3=` → `5` verified in-app.
- **Commit**: `eaaada1`
- **Severity**: MEDIUM
- **Category**: Security
- **Rule**: `react-doctor/no-eval`, `react-doctor/dangerous-html-sink`
- **Estimated scope**: 3 files + a small expression parser

## Problem

- `src/components/AssetsDrawer.js:306` and `src/utils/gdcMath.js:237`: the calculator/GDC evaluates display strings with `new Function(...)`. Input is the local user's own typing in a local-only PWA, so today this is self-input only — but it becomes code execution if custom questions (Question Builder) or shared banks ever feed expressions into the calculator.
- `src/components/MathText.jsx:6`: KaTeX HTML via `dangerouslySetInnerHTML`. KaTeX output from the bundled bank is trusted; custom question text goes through the same renderer — verify KaTeX escaping covers `$…$` segments from user-authored questions.

## Target

1. Replace `new Function` with a tokenizer + recursive-descent evaluator for the calculator's existing grammar (numbers, `+ - * / ^`, parentheses, `%`, unary minus, the existing function names in `gdcMath.js`). No `eval`/`Function` anywhere in `src/`.
2. Add a regression test: expression corpus (valid + hostile strings like `1;globalThis.x=1`, `constructor`, template literals) — valid ones evaluate identically, hostile ones are rejected.
3. Confirm MathText only ever hands KaTeX-rendered strings (already true) and that non-math text is React-escaped (it is — rendered as `{text}` children).

## Boundaries

- Do NOT touch the documented legacy `dangerouslySetInnerHTML` bridges (`LegacyMount`, `DragonArt` room) in this plan — they render bundled templates, tracked in `docs/MIGRATION.md`.
- Calculator UX/results must be byte-identical for the existing corpus.

## Verification

- `grep -rn "new Function\|eval(" src/` returns nothing.
- `npm run test:engine` + calculator manual pass (open Tools in-app, run the corpus).
