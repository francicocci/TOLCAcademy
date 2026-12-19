import { create } from 'zustand';
import { store } from './store.js';

/**
 * React binding layer (Zustand) over the legacy game engine in ./store.js.
 *
 * Why not rewrite the engine? src/state/store.js already encodes every rule
 * (XP curve, Effort XP, Starberries/Essence economy, badges, room layout,
 * badges/exam scoring) and persists to the SAME localStorage key
 * `scholaris_prep_state_v1`. Keeping it as the single source of truth means:
 *  - existing users keep their dragon/progress untouched after migration,
 *  - solving a math problem updates dragon XP/coins/stats through the exact
 *    same `recordPracticeAttempt` code path as the vanilla app,
 *  - this hook is a thin, replaceable adapter — a future native Zustand
 *    rewrite can swap the internals without touching components.
 */
let snapshot = store.getState();

export const usePrepStore = create(() => ({
  /** Raw legacy state object (treat as read-only; mutate via actions). */
  state: snapshot,
  // --- engine actions (delegated verbatim) ---
  toggleMode: () => store.toggleMode(),
  setMode: (m) => store.setMode(m),
  navigate: (view, opts) => store.navigate(view, opts),
  toggleAssetsDrawer: (force, tab) => store.toggleAssetsDrawer(force, tab),
  recordPracticeAttempt: (a) => store.recordPracticeAttempt(a),
  careForDragon: (a) => store.careForDragon(a),
  undoCare: () => store.undoCare(),
  completeQuestionOfTheDay: (a) => store.completeQuestionOfTheDay(a),
  markQotdChoice: (i) => store.markQotdChoice(i),
  setBannerTheme: (t) => store.setBannerTheme(t),
  setDailyGoal: (g) => store.setDailyGoal(g),
  setExamCalcLocked: (l) => store.setExamCalcLocked(l),
  setExamInProgress: (v) => store.setExamInProgress(v),
  updateDragonProfile: (p) => store.updateDragonProfile(p),
  setRoomStyle: (s) => store.setRoomStyle(s),
  toggleEverstone: () => store.toggleEverstone(),
  setPreviewStage: (s) => store.setPreviewStage(s),
  buyDragonFood: (id) => store.buyDragonFood(id),
  buyOrToggleAccessory: (id, p) => store.buyOrToggleAccessory(id, p),
  setAccessoryPalette: (id, p) => store.setAccessoryPalette(id, p),
  unlockOrSelectElement: (id) => store.unlockOrSelectElement(id),
  buyOrToggleRoomItem: (id, p) => store.buyOrToggleRoomItem(id, p),
  moveRoomItem: (id, slot) => store.moveRoomItem(id, slot),
  setRoomItemOrientation: (id, o) => store.setRoomItemOrientation(id, o),
  setRoomItemPalette: (id, p) => store.setRoomItemPalette(id, p),
  claimUnitReward: (k, t) => store.claimUnitReward(k, t),
  completeExam: (s) => store.completeExam(s),
  addCustomQuestion: (q) => store.addCustomQuestion(q),
  deleteCustomQuestion: (id) => store.deleteCustomQuestion(id),
  completePurchase: (p) => store.completePurchase(p),
  setBillingCohort: (c) => store.setBillingCohort(c),
  setDragonStage: (s) => store.setDragonStage(s),
  applyTesterPreset: (p) => store.applyTesterPreset(p),
  resetDemoProgress: () => store.resetDemoProgress(),
}));

// Single bridge: every legacy commit mirrors into Zustand so React re-renders.
const unsubscribe = store.subscribe((next) => {
  snapshot = next;
  usePrepStore.setState({ state: next });
});

export { unsubscribe };
export default usePrepStore;
