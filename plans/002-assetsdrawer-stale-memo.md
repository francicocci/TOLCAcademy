# 002 — Fix stale AssetsDrawer memo in AppPage

- **Status**: DONE (executed in the 2026-12-11 impeccable polish pass)
- **Commit**: `eaaada1`
- **Severity**: HIGH
- **Category**: Bugs & correctness
- **Rule**: `react-doctor/exhaustive-deps`
- **Estimated scope**: 1 line

## Problem

`src/pages/AppPage.jsx:326` — `useMemo(() => renderAssetsDrawer(state), [state.assetsDrawerOpen, state.activeAssetTab, state.selectedTrackId])` reads the whole `state` but subscribes to three fields. Drawer content (calculator mode, custom questions, tester toggles) goes stale when other state changes.

## Target

Depend on the value actually read, matching the sibling `LegacyLeague`/`LegacyMount` memos in the same file:

```js
const html = useMemo(() => { try { return renderAssetsDrawer(state); } catch { return ''; } }, [state]);
```

## Steps (executed)

1. Replaced the dep array with `[state]`.
2. Verified build + drawer open/close and Formulas/Tools switching in the browser.

## Boundaries

- Behavior-preserving: same rendered HTML, only freshness changes.
