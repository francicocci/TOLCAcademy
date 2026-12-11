# 003 — Replace index keys on hot lists

- **Status**: PARTIAL — hot practice lists DONE in polish pass; remaining sites TODO
- **Commit**: `eaaada1`
- **Severity**: MEDIUM
- **Category**: Bugs & correctness
- **Rule**: `react-doctor/no-array-index-as-key`
- **Estimated scope**: 6 sites, 3 files

## Problem

`key={i}` in `MathQuestionCard.jsx:78,96` (options/hints), `LearnView.jsx:105,115` (key points/worked steps), `AppPage.jsx:57` (QOTD options), `AppPage.jsx:295` (exam history). Lists are currently static per mount, so impact is latent — but a future filter/reorder (e.g. shuffled options) would attach selection state to the wrong row.

## Steps

1. DONE — `MathQuestionCard`: `key={opt}` options (MC options are unique strings), `key={h}` hints.
2. DONE — `LearnView`: `key={kp}` / `key={step}` for lesson lists.
3. DONE — `AppPage` QOTD: `key={String(opt)}`.
4. TODO — `AppPage.jsx:295` exam history: key by `${ex.dateLabel}-${ex.trackName}-${i}` still uses i; use a stored exam id if present, else the composite.
5. TODO — sweep `LandingPage.jsx` / `DragonCarePanel.jsx` for the same pattern when next touched.

## Verification

- React Doctor re-scan: targeted diagnostics cleared at the DONE sites.
- Practice flow: selecting/checking answers still highlights the intended option.
