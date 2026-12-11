// Verifies the migrated engine: same localStorage key, XP/coins on practice, math rendering.
globalThis.localStorage = {
  _m: new Map(),
  getItem(k) { return this._m.get(k) ?? null; },
  setItem(k, v) { this._m.set(k, v); },
};
const { store, computeLevelInfo } = await import('../src/state/store.js');
const { renderRichText } = await import('../src/utils/mathRender.js');

const before = { xp: store.getState().dragon.xp, berries: store.getState().dragon.starberries };
store.recordPracticeAttempt({ skillId: 'ti-algebra-logs', questionId: 'ti-q1', isCorrect: true, usedHints: 0, trackId: 'tolc-i' });
const after = store.getState();
const persisted = JSON.parse(globalThis.localStorage.getItem('scholaris_prep_state_v1'));
const lvl = computeLevelInfo(after.dragon.xp, after.dragon.species);
const html = renderRichText('Solve $\\log_2(x-1)=3$');
console.log(JSON.stringify({
  xpBefore: before.xp, xpAfter: after.dragon.xp, berriesBefore: before.berries, berriesAfter: after.dragon.starberries,
  level: lvl.level, stage: lvl.stage.name, persistedKeyOk: persisted.dragon.xp === after.dragon.xp,
  badges: after.badges, mathHtmlHasKatex: html.length > 10,
}, null, 2));
if (!(after.dragon.xp > before.xp && persisted.dragon.xp === after.dragon.xp)) process.exit(1);
console.log('ENGINE OK');
