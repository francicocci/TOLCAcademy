import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import usePrepStore from '../state/usePrepStore.js';
import { computeLevelInfo, BADGE_DEFS, getDragonSpecies, isSpeciesUnlocked } from '../state/store.js';
import { EXAM_TRACKS, getAllSkills, getTrackById } from '../data/curriculum.js';
import { getQuestionOfTheDay, qotdCompletedToday, buildQotdBoard, BANNER_THEMES, getUnlockedBannerThemes } from '../data/qotd.js';
import { ROOM_DECOR_ITEMS, OBJECT_PALETTES, OBJECT_ORIENTATIONS } from '../state/store.js';
import { GRID_COLS, GRID_ROWS, CEILING_HOOKS, isFloorTileBlocked } from '../utils/roomGrid.js';
import { computeStatsSnapshot } from '../utils/statsAnalytics.js';
import { renderAssetsDrawer, wireAssetsEvents } from '../components/AssetsDrawer.js';
import { renderLeagueView } from '../components/LeagueView.js';
import { renderBillingView, wireBillingEvents } from '../components/BillingView.js';
import { renderBuilderView, wireBuilderEvents } from '../components/ModuleBuilder.js';
import { isTesterModeEnabled, renderTesterBar, wireTesterBarEvents, toggleTesterBar } from '../components/TesterBar.js';
import DragonStage from '../features/dragon/DragonStage.jsx';
import DragonCarePanel from '../features/dragon/DragonCarePanel.jsx';
import LearnView from '../features/math/LearnView.jsx';
import ExamRunner from '../features/math/ExamRunner.jsx';
import MathText from '../components/MathText.jsx';
import { shuffleOptions } from '../utils/shuffleOptions.js';
import OnboardingWizard from '../features/onboarding/OnboardingWizard.jsx';
import NavTour from '../features/onboarding/NavTour.jsx';
import AnimatedDragon from '../components/AnimatedDragon.jsx';
import PathRoadmap from '../features/path/PathRoadmap.jsx';
import StatsView from '../features/stats/StatsView.jsx';
import { SLIDES as DRAGON_SLIDES } from './LandingPage.jsx';

const TABS = [
  ['dashboard', 'Home', './assets/sprites/icon-dragon-head-cut.png?v=1', 'home'],
  ['learn', 'Learn', './assets/sprites/icon-books-pi.png?v=3', 'menu_book'],
  ['sanctuary', 'Room', './assets/sprites/icon-sanctuary.png?v=3', 'pets'],
  ['exam', 'Exam', './assets/sprites/icon-exam.png?v=3', 'hourglass'],
  ['stats', 'Stats', './assets/sprites/icon-abacus.png?v=3', 'bar_chart'],
];

function QotdCard() {
  const state = usePrepStore((s) => s.state);
  const complete = usePrepStore((s) => s.completeQuestionOfTheDay);
  const mark = usePrepStore((s) => s.markQotdChoice);
  const qotd = useMemo(() => getQuestionOfTheDay(), []);
  // Seeded shuffle (stable for this QOTD across reloads — answeredIdx is a display index).
  const displayed = useMemo(
    () => shuffleOptions(qotd.options.map(String), qotd.answerIdx, `qotd:${qotd.id || qotd.question}`),
    [qotd],
  );
  const [picked, setPicked] = useState(state.qotd?.answeredIdx ?? null);
  const [sel, setSel] = useState(state.qotd?.answeredIdx ?? null);
  const done = qotdCompletedToday(state.qotd);
  const timedOut = done && !state.qotd?.correct && (state.qotd?.solveSecs ?? 0) >= 30;
  // 30s timer; solving in ≤15s hits the quota for +50 XP (vs +25 correct).
  const TOTAL_SECS = 30;
  const [left, setLeft] = useState(TOTAL_SECS);
  const finishRound = (finalPick, elapsed) => {
    const correct = finalPick !== null && finalPick !== -1 && finalPick === displayed.correctIndex;
    const xpAwarded = correct ? (elapsed <= 15 ? 50 : 25) : (finalPick !== null && finalPick !== -1 ? 5 : 0);
    const freshBoard = buildQotdBoard(new Date().toDateString(), { time: elapsed, correct });
    const rank = freshBoard.find((r) => r.isSelf)?.rank ?? null;
    const first = rank === 1;
    complete({ correct, xpAwarded, solveSecs: elapsed, rank, bonusBerries: first ? 3 : 0, boostNext: first });
  };
  useEffect(() => {
    if (done || picked !== null) return undefined;
    const id = setInterval(() => setLeft((v) => Math.max(0, +(v - 0.1).toFixed(1))), 100);
    return () => clearInterval(id);
  }, [done, picked !== null]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (done || picked !== null || left > 0) return;
    const finalPick = sel;
    setPicked(finalPick ?? -1);
    if (finalPick !== null) mark(finalPick);
    finishRound(finalPick, TOTAL_SECS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);
  // Select-then-Check (F6): tap selects, Check records — no misclick locks.
  const choose = (i) => {
    if (done || picked !== null) return;
    setSel(i);
  };
  const checkAnswer = () => {
    if (done || picked !== null || sel === null) return;
    const elapsed = Math.max(0.1, +(TOTAL_SECS - left).toFixed(1));
    setPicked(sel);
    mark(sel);
    finishRound(sel, elapsed);
  };
  const board = useMemo(
    () => (done ? buildQotdBoard(new Date().toDateString(), { time: state.qotd?.solveSecs ?? TOTAL_SECS, correct: !!state.qotd?.correct }) : []),
    [done, state.qotd?.solveSecs, state.qotd?.correct], // eslint-disable-line react-hooks/exhaustive-deps
  );
  return (
    <article className="card" style={{ marginBottom: 16 }}>
      <span className="card-tag" title="Timed 30s · correct +25 XP, solve in ≤15s for +50 · refreshes at midnight">Question of the Day {done ? (state.qotd?.correct ? `· +${state.qotd?.xpAwarded ?? 0} XP earned` : `· +${state.qotd?.xpAwarded ?? 5} Effort XP earned`) : ''}</span>
      {!done && <p className="muted-sm" style={{ margin: '0 0 8px' }}>30 seconds · correct +25 XP (solve in ≤15s for +50) · refreshes at midnight</p>}
      {!done && picked === null && (
        <div className="qotd-timer-row">
          <span className="qotd-timer-readout" aria-label={`${Math.floor(left)} seconds remaining`}>⏱ {left.toFixed(1)}s</span>
          <div className="qotd-timer-track" role="progressbar" aria-label="Time remaining" aria-valuemin="0" aria-valuemax={TOTAL_SECS} aria-valuenow={left}>
            <div className="qotd-timer-fill" style={{ width: `${(left / TOTAL_SECS) * 100}%`, background: left <= 10 ? 'var(--danger)' : undefined }} />
          </div>
          <span className="muted-sm">{TOTAL_SECS - left <= 15 ? 'Quota +50 XP' : '+25 XP'}</span>
        </div>
      )}
      <MathText as="p">{qotd.question}</MathText>
      <div className="options-grid">
        {displayed.options.map((opt, i) => {
          const revealed = done || picked !== null;
          const isRight = revealed && i === displayed.correctIndex;
          const isWrongPick = revealed && picked === i && i !== displayed.correctIndex;
          return (
            <button key={String(opt)} type="button" className={`opt-chip ${isRight ? 'is-correct' : ''} ${isWrongPick ? 'is-wrong-pick' : ''} ${!revealed && sel === i ? 'selected' : ''}`}
              aria-pressed={!revealed && sel === i}
              disabled={done || picked !== null} onClick={() => choose(i)}>
              <span className="opt-letter" aria-hidden="true">{'ABCD'[i]}</span>
              <MathText>{String(opt)}</MathText>
              {isRight && <strong> — Correct</strong>}
              {isWrongPick && <span> — Wrong, your answer</span>}
            </button>
          );
        })}
      </div>
      {!done && picked === null && (
        <>
          <span title={sel === null ? 'Select an option first' : undefined}>
            <button type="button" className="btn btn-primary btn-sm qotd-check" disabled={sel === null} aria-label={sel === null ? 'Check answer (select an option first)' : 'Check answer'} onClick={checkAnswer}>Check answer</button>
          </span>
          {sel === null && <span className="muted-sm" style={{ marginLeft: 8 }}>Select an option first.</span>}
        </>
      )}
      {(done || picked !== null) && (
        <div className={`mq-feedback ${picked === displayed.correctIndex || (done && state.qotd?.correct) ? 'is-correct' : 'is-wrong'}`}>
          <div style={{ minWidth: 0 }}>
            <p style={{ margin: 0, fontWeight: 700 }}>
              {timedOut ? "Time's up." : picked === displayed.correctIndex || (done && state.qotd?.correct) ? 'Correct.' : 'Not quite. Effort XP earned.'}
            </p>
            {done && state.qotd?.correct && (state.qotd?.solveSecs ?? 99) <= 15 && <p className="qotd-quota-line">Quota hit in {state.qotd.solveSecs}s — +50 XP</p>}
            {done && state.qotd?.rank === 1 && <p className="qotd-gift-line">First place! Gift: +3 Starberries · 2× XP on your next Learn answer</p>}
            <MathText as="p" style={{ margin: '6px 0 0' }}>{qotd.explanation}</MathText>
          </div>
        </div>
      )}
      {done && board.length > 0 && (
        <div className="qotd-board" aria-label="Today's leaderboard">
          <div className="qotd-board-head">
            <strong>Today's leaderboard</strong>
            <span className="tool-pill">Rank #{board.find((r) => r.isSelf)?.rank}</span>
          </div>
          <ol>
            {board.map((r) => (
              <li key={r.name} className={`qotd-board-row${r.isSelf ? ' is-self' : ''}`}>
                <span className="qotd-board-rank">{r.rank}</span>
                <span className="qotd-board-name">{r.name}{r.isSelf && state.dragon?.name ? ` (${state.dragon.name})` : ''}</span>
                <span className="muted-sm">{r.correct ? `${r.time.toFixed(1)}s` : 'Missed'}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </article>
  );
}

const CARE_ICONS = {
  berry: <><circle cx="12" cy="14" r="6" /><path d="M12 8c0-3 1.8-4.5 4.5-4.5C16.5 6.5 14.8 8.2 12 8Z" /><path d="M12 8c0-2-.8-3.5-2.5-4.5" /></>,
  cup: <><path d="M4 10h13v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z" /><path d="M17 11h1.8a2.7 2.7 0 0 1 0 5.4H17" /><path d="M8 3.5c0 1.2-1 1.4-1 2.8M12 3.5c0 1.2-1 1.4-1 2.8" /></>,
  flame: <><path d="M12 3c.9 2.8-2.2 4.3-2.2 7a4.4 4.4 0 0 0 8.8 0c0-1.6-.6-2.7-1.2-4.2-.7 1-1.3 1.4-1.9 1.2C15.8 5.2 14.7 3.8 12 3Z" /><path d="M12 21a2.4 2.4 0 0 0 2.4-2.4c0-1.6-1.2-2.4-2.4-3.6-1.2 1.2-2.4 2-2.4 3.6A2.4 2.4 0 0 0 12 21Z" /></>,
  heart: <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />,
  moon: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />,
  gem: <><path d="M6 3h12l4 6-10 12L2 9Z" /><path d="M2 9h20M12 21 8 9l1.5-6M12 21l4-12L14.5 3M8 9l4 12 4-12" /></>,
  bag: <><path d="M6 8h12l1 12H5L6 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
  move: <><path d="M12 3v18M3 12h18M12 3l-2.5 2.5M12 3l2.5 2.5M12 21l-2.5-2.5M12 21l2.5-2.5M3 12l2.5-2.5M3 12l2.5 2.5M21 12l-2.5-2.5M21 12l2.5 2.5" /></>,
  undo: <><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></>,
};
function CareIcon({ name }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}>{CARE_ICONS[name]}</svg>
  );
}

/** Interactive dragon evolution carousel (Sanctuary): tap a form to preview
 *  it in the room above; species switches go through the engine's unlock gate. */
function DragonCarousel({ previewForm, onPreview, onSwitchSpecies }) {
  const state = usePrepStore((s) => s.state);
  const d = state.dragon;
  const lvl = computeLevelInfo(d.xp, d.species, d.everstoneEquipped ? d.everstoneStageId : null);
  const [hoverIdx, setHoverIdx] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const tap = (species, stage) => {
    setConfirming(false);
    onPreview(previewForm?.species === species && previewForm.stage === stage ? null : { species, stage });
    document.querySelector('.sanctuary-stage-frame')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const previewSpecies = previewForm?.species;
  const speciesUnlocked = previewSpecies ? isSpeciesUnlocked(previewSpecies, d.xp) : false;
  return (
    <section className="dragon-carousel" aria-label="Dragon evolution preview">
      <div className="dragon-carousel-row">
        {DRAGON_SLIDES.map((s, i) => {
          const species = s.lineage.includes('Electro') ? 'volt' : 'ember';
          const stage = s.name.includes('Wyvern') ? 'wyvern' : s.name.includes('Drake') ? 'drake' : 'hatchling';
          const stageDef = getDragonSpecies(species).stages.find((st) => st.id === stage);
          const speciesUnlockedCard = isSpeciesUnlocked(species, d.xp);
          const unlockLevel = species === 'volt' ? Math.max(5, stageDef?.minLevel ?? 1) : (stageDef?.minLevel ?? 0);
          const locked = !speciesUnlockedCard || lvl.level < (stageDef?.minLevel ?? 0);
          const isCurrent = d.species === species && lvl.stage.id === stage;
          const isPreview = previewForm ? (previewForm.species === species && previewForm.stage === stage) : isCurrent;
          return (
            <button
              key={s.name}
              type="button"
              className={`dragon-carousel-card${isCurrent ? ' is-current' : ''}`}
              aria-pressed={isPreview}
              aria-label={`${s.name} — ${s.unlock}${isCurrent ? ' (current form)' : locked ? ' (preview only)' : ''}. Tap to preview in the room.`}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              onFocus={() => setHoverIdx(i)}
              onBlur={() => setHoverIdx(null)}
              onClick={() => tap(species, stage)}
              title={`${s.name} — ${s.unlock}`}
            >
              <img src={hoverIdx === i ? s.blink : s.idle} alt="" />
              <strong>{s.name}</strong>
              {isCurrent && <span className="chip">Current form</span>}
              {!isCurrent && locked && <span className="chip">Preview only · Lv {unlockLevel}</span>}
            </button>
          );
        })}
      </div>
      {previewForm && previewSpecies !== d.species ? (
        <p className="muted-sm" style={{ margin: '2px 0 0' }}>
          Preview — dragon unchanged.{' '}
          {speciesUnlocked ? (
            confirming ? (
              <>
                Switch lineage to {previewSpecies === 'volt' ? 'Volt' : 'Ember'}?{' '}
                <button type="button" className="btn btn-sm btn-primary" onClick={() => { onSwitchSpecies(previewSpecies); setConfirming(false); }}>Switch</button>{' '}
                <button type="button" className="btn btn-sm" onClick={() => setConfirming(false)}>Cancel</button>
              </>
            ) : (
              <button type="button" className="btn btn-sm" onClick={() => setConfirming(true)}>Switch lineage</button>
            )
          ) : (
            <span>Unlocks at Lv {previewSpecies === 'volt' ? 5 : 1}.</span>
          )}
        </p>
      ) : null}
    </section>
  );
}

/** Sanctuary with native edit-grid (legacy SanctuaryView interaction, React-owned state). */
function SanctuarySection() {
  const state = usePrepStore((s) => s.state);
  const { moveRoomItem, setRoomItemOrientation, setRoomItemPalette, careForDragon, undoCare, setBannerTheme, updateDragonProfile } = usePrepStore.getState();
  const [previewForm, setPreviewForm] = useState(null); // render-only carousel preview (never writes profile)
  const unlockedThemes = getUnlockedBannerThemes(state);
  const activeTheme = BANNER_THEMES.find((t) => t.id === state.bannerTheme) || BANNER_THEMES[0];
  const [showUndo, setShowUndo] = useState(false);
  const [pulseAction, setPulseAction] = useState(null);
  const undoTimer = useRef(null);
  const pulseTimer = useRef(null);
  const handleCare = (action) => {
    careForDragon(action);
    setShowUndo(true);
    setPulseAction(action);
    clearTimeout(undoTimer.current);
    clearTimeout(pulseTimer.current);
    undoTimer.current = setTimeout(() => setShowUndo(false), 6000);
    pulseTimer.current = setTimeout(() => setPulseAction(null), 350);
  };
  const lvl = computeLevelInfo(state.dragon.xp, state.dragon.species, state.dragon.everstoneEquipped ? state.dragon.everstoneStageId : null);
  const [editMode, setEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [moveTarget, setMoveTarget] = useState(''); // "col,row" floor tile or ceiling hook id
  const d = state.dragon;
  const selectedDef = ROOM_DECOR_ITEMS.find((i) => i.id === selectedId);
  const placedItems = ROOM_DECOR_ITEMS.filter((i) => d.room.placedItems?.includes(i.id));

  const careBtns = [
    { action: 'feed', icon: 'berry', label: 'Feed', sub: '−1 Starberry', disabled: d.starberries < 1 },
    { action: 'treat', icon: 'cup', label: 'Honey Tea', sub: '−2 Starberries', disabled: d.starberries < 2 },
    { action: 'train', icon: 'flame', label: 'Train', sub: '−1 Essence', disabled: d.essence < 1 },
    { action: 'pet', icon: 'heart', label: 'Pet', sub: 'Free', disabled: false },
    { action: 'sleep', icon: 'moon', label: d.isSleeping ? 'Wake up' : 'Sleep', sub: d.isSleeping ? 'Rise' : '+20% energy', disabled: false },
  ];

  return (
    <>
      {/* Immersive stage: the room fills the frame edge-to-edge; HUD + care
          dock float over it so you are always inside the room with the dragon. */}
      <div className={`sanctuary-stage-frame${d.isSleeping ? ' is-sleeping' : ''}${editMode ? ' is-editing' : ''}`}>
        <div className="sanctuary-hud-top">
          <span className="sanctuary-pill"><strong>{d.name}</strong><span>Lv {lvl.level} · {lvl.stage.name}</span></span>
          <span className="sanctuary-hud-right">
            <span className="sanctuary-pill" title="Starberries — earned from correct answers, spent on food and decor"><CareIcon name="berry" />{d.starberries} Starberries</span>
            <span className="sanctuary-pill" title="Essence — earned from daily quests and streaks, spent on training"><CareIcon name="gem" />{d.essence} Essence</span>
            <span className="sanctuary-pill sanctuary-hud-optional" title="Answer streak — consecutive correct answers"><CareIcon name="flame" />{d.streak} streak</span>
            <span className="sanctuary-pill" title="Bond — grows when you care for your dragon"><CareIcon name="heart" />{Math.round(d.bond)}% bond</span>
          </span>
        </div>
        <DragonStage dragon={previewForm ? { ...d, species: previewForm.species, previewStage: previewForm.stage } : d} mode={state.mode} sanctuary editGrid={editMode} selectedItemId={selectedId}
          onSelectItem={(id) => setSelectedId(id)}
          onMoveFloor={(col, row) => { if (selectedId) moveRoomItem(selectedId, { zone: 'floor', col, row }); }}
          onMoveCeiling={(hook) => { if (selectedId) moveRoomItem(selectedId, { zone: 'ceiling', hook }); }} />
        {editMode && (
          <div className="sanctuary-edit-bar" role="status">
            <span>{selectedDef ? `${selectedDef.name} selected — tap a highlighted tile or hook to move it.` : 'Tap furniture to select it, then tap a glowing tile or hook.'}</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => { setEditMode(false); setSelectedId(null); }}>Done arranging</button>
          </div>
        )}
        {!editMode && (
          <div className="sanctuary-dock" role="toolbar" aria-label="Sanctuary actions">
            <span className="sr-only" role="status" aria-live="polite">{d.lastCareText || ''}</span>
            <div className="sanctuary-dock-row">
              <button
                type="button"
                className="sanctuary-cta"
                aria-label="Room shop"
                title="Room shop"
                onClick={() => document.getElementById('sanctuary-shop')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              >
                <CareIcon name="bag" />
              </button>
              <button
                type="button"
                className="sanctuary-cta"
                aria-pressed={editMode}
                aria-label="Arrange furniture"
                title="Arrange furniture"
                onClick={() => { setEditMode((v) => !v); setSelectedId(null); }}
              >
                <CareIcon name="move" />
              </button>
              <span className="sanctuary-dock-divider" aria-hidden="true" />
              {careBtns.map((b, i) => {
                const reason = b.action === 'train' ? 'needs 1 Essence' : b.action === 'treat' ? 'needs 2 Starberries' : 'needs 1 Starberry';
                const tooltip = `${b.label} (${b.sub})`;
                const btn = (
                  <button
                    key={b.action}
                    type="button"
                    className={`sanctuary-cta${i === 3 ? ' sanctuary-cta--primary' : ''}${pulseAction === b.action ? ' is-pulsing' : ''}`}
                    disabled={b.disabled}
                    aria-label={b.disabled ? `${b.label} unavailable — ${reason}` : tooltip}
                    title={b.disabled ? `${b.label} unavailable — ${reason}` : tooltip}
                    onClick={() => handleCare(b.action)}
                  >
                    <CareIcon name={b.icon} />
                  </button>
                );
                return b.disabled ? <span key={b.action} title={`${b.label} unavailable — ${reason}`} style={{ display: 'contents' }}>{btn}</span> : btn;
              })}
              {showUndo && (
                <button
                  type="button"
                  className="sanctuary-cta sanctuary-cta--undo"
                  aria-label="Undo last care action"
                  title="Undo last care action"
                  onClick={() => { undoCare(); setShowUndo(false); clearTimeout(undoTimer.current); }}
                >
                  <CareIcon name="undo" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <DragonCarousel previewForm={previewForm} onPreview={setPreviewForm} onSwitchSpecies={(species) => updateDragonProfile({ species })} />

      {editMode && selectedDef && (
        <article className="card" style={{ marginTop: 12 }}>
          <span className="card-tag">Selected furniture</span>
          <h2 style={{ marginTop: 0 }} title={selectedDef.desc}>{selectedDef.name}</h2>
          {selectedDef.wallHugging && (
            <p style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="muted-sm">Facing:</span>
              {OBJECT_ORIENTATIONS.map((o) => (
                <button key={o.id} type="button" className={`btn btn-sm ${(d.room.orientations?.[selectedDef.id] || 'se') === o.id ? 'btn-primary' : ''}`}
                  onClick={() => setRoomItemOrientation(selectedDef.id, o.id)}>{o.label}</button>
              ))}
            </p>
          )}
          <label className="muted-sm">Colour palette{' '}
            <select className="lp-select" value={d.room.palettes?.[selectedDef.id] || 'default'}
              onChange={(e) => setRoomItemPalette(selectedDef.id, e.target.value)}>
              {OBJECT_PALETTES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          {selectedDef.zone !== 'ceiling' && (() => {
            const cur = d.room.placements?.[selectedDef.id] || selectedDef.defaultSlot || {};
            const col = Math.round(cur.col ?? 0);
            const row = Math.round(cur.row ?? 0);
            const blocked = (dc, dr) => { const c = col + dc; const r = row + dr; return c < 0 || r < 0 || c > GRID_COLS - 1 || r > GRID_ROWS - 1 || isFloorTileBlocked(c, r); };
            const move = (dc, dr) => moveRoomItem(selectedDef.id, { zone: 'floor', col: col + dc, row: row + dr });
            const arrow = (rot) => (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: `rotate(${rot}deg)` }}><path d="m6 15 6-6 6 6" /></svg>
            );
            return (
              <div style={{ marginTop: 10 }}>
                <span className="muted-sm">Move: </span>
                <span className="furniture-nudge" role="group" aria-label="Move furniture one tile">
                  <button type="button" className="btn btn-sm" disabled={blocked(0, -1)} aria-label="Move north" onClick={() => move(0, -1)}>{arrow(0)}</button>
                  <button type="button" className="btn btn-sm" disabled={blocked(-1, 0)} aria-label="Move west" onClick={() => move(-1, 0)}>{arrow(270)}</button>
                  <button type="button" className="btn btn-sm" disabled={blocked(1, 0)} aria-label="Move east" onClick={() => move(1, 0)}>{arrow(90)}</button>
                  <button type="button" className="btn btn-sm" disabled={blocked(0, 1)} aria-label="Move south" onClick={() => move(0, 1)}>{arrow(180)}</button>
                </span>
              </div>
            );
          })()}
          {/* Keyboard/SR path (F4): explicit move controls mirroring the SVG tiles */}
          <form style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: 10 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!moveTarget) return;
              if (selectedDef.zone === 'ceiling') moveRoomItem(selectedDef.id, { zone: 'ceiling', hook: moveTarget });
              else { const [col, row] = moveTarget.split(',').map(Number); moveRoomItem(selectedDef.id, { zone: 'floor', col, row }); }
            }}>
            <label className="muted-sm">Move {selectedDef.name} to{' '}
              <select className="lp-select" value={moveTarget} onChange={(e) => setMoveTarget(e.target.value)} required>
                <option value="" disabled>Choose destination…</option>
                {selectedDef.zone === 'ceiling'
                  ? CEILING_HOOKS.map((h) => <option key={h.id} value={h.id}>Ceiling hook {h.id}</option>)
                  : Array.from({ length: GRID_COLS }, (_, c) => Array.from({ length: GRID_ROWS }, (_, r) => [c, r]))
                      .flat().filter(([c, r]) => !isFloorTileBlocked(c, r))
                      .map(([c, r]) => <option key={`${c},${r}`} value={`${c},${r}`}>Floor tile column {c + 1}, row {r + 1}</option>)}
              </select>
            </label>
            <button type="submit" className="btn btn-sm btn-primary" disabled={!moveTarget}>Move</button>
          </form>
        </article>
      )}

      {editMode && !selectedDef && (
        <div style={{ marginTop: 8 }}>
          <p className="muted-sm" style={{ margin: '0 0 6px' }} title="Select one to move or restyle it with the keyboard.">Placed items</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {placedItems.length === 0 && <span className="muted-sm">None yet — buy decor in the shop below.</span>}
            {placedItems.map((i) => (
              <button key={i.id} type="button" className="btn btn-sm" onClick={() => setSelectedId(i.id)}>{i.name}</button>
            ))}
          </div>
        </div>
      )}

      <article className="card" style={{ marginTop: 16 }}>
        <span className="card-tag">Haven theme</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }} role="group" aria-label="Haven themes">
          {BANNER_THEMES.map((t) => {
            const unlocked = unlockedThemes.includes(t.id);
            return (
              <button key={t.id} type="button" disabled={!unlocked} aria-pressed={state.bannerTheme === t.id}
                className="btn btn-sm" title={unlocked ? t.tagline.split('.')[0] : `Locked — ${t.unlockHint.split('.')[0]}`}
                style={state.bannerTheme === t.id ? { borderColor: t.accent, color: t.accent } : undefined}
                onClick={() => setBannerTheme(t.id)}>
                {t.name}{unlocked ? '' : ' 🔒'}
              </button>
            );
          })}
        </div>
      </article>

      <DragonCarePanel showShop showCare={false} />
    </>
  );
}

/** Compact dragon card for Overview (Stitch home pattern): name + level,
 *  XP bar, bond/currency stats, tap-the-dragon pet button, one primary
 *  Continue CTA, and four quick-action tiles. */
function DragonGlance({ onBlitz }) {
  const state = usePrepStore((s) => s.state);
  const { navigate, careForDragon } = usePrepStore.getState();
  const d = state.dragon;
  const lvl = computeLevelInfo(d.xp, d.species, d.everstoneEquipped ? d.everstoneStageId : null);
  const next = getAllSkills(state.selectedTrackId).find((sk) => state.mastery[sk.id]?.level !== 'mastered');
  const [petFx, setPetFx] = useState(false);
  const petTimer = useRef(null);
  const pet = () => {
    careForDragon('pet');
    setPetFx(true);
    clearTimeout(petTimer.current);
    petTimer.current = setTimeout(() => setPetFx(false), 1100);
  };
  const tiles = [
    { label: 'Blitz', icon: 'bolt', title: '5-minute timed flash practice', onClick: () => (onBlitz ? onBlitz() : navigate('exam')) },
    { label: 'Feed', icon: 'nutrition', sub: '−1', title: d.starberries < 1 ? 'Feed needs 1 Starberry' : 'Feed your dragon · −1 Starberry', disabled: d.starberries < 1, onClick: () => careForDragon('feed') },
    { label: 'Exam', icon: 'timer', title: 'Timed exam practice', onClick: () => navigate('exam') },
    { label: 'League', icon: 'emoji_events', title: 'Weekly XP league', onClick: () => navigate('league') },
  ];
  return (
    <article className="card overview-status glance-card">
      <div className="glance-top">
        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="glance-name-row">
            <h2 style={{ margin: 0 }}>{d.name}</h2>
            <span className="glance-lv" title={`${lvl.stage.name} stage`}>Lv {lvl.level}</span>
          </div>
          <div className="glance-xp-row">
            <div className="xp-bar glance-xp" role="progressbar" aria-label="Level progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(lvl.pct)}><div className="xp-fill" style={{ width: `${lvl.pct}%` }} /></div>
            <span className="glance-xp-num">{lvl.currentInLevel}/{lvl.nextStep} XP</span>
          </div>
          <div className="glance-stats">
            <span title="Bond — grows when you care for your dragon"><CareIcon name="heart" />Bond {Math.round(d.bond)}%</span>
            <span title="Starberries — earned from correct answers, spent on food and decor"><CareIcon name="berry" />{d.starberries} Starberries</span>
            <span title="Essence — earned from daily quests and streaks, spent on training"><CareIcon name="gem" />{d.essence} Essence</span>
          </div>
        </div>
        <button type="button" className="glance-pet" onClick={pet} aria-label={`Pet ${d.name}`} title="Pet your dragon · +Bond">
          <AnimatedDragon species={d.species} stageId={lvl.stage.id} className="glance-pet-img" />
          {petFx && <span className="glance-pet-heart" aria-hidden="true">+Bond</span>}
        </button>
      </div>
      {next && (
        <button type="button" className="btn btn-primary glance-cta" onClick={() => navigate('learn', { trackId: state.selectedTrackId, skillId: next.id })}>
          Continue · {next.title} →
        </button>
      )}
      <div className="glance-tiles">
        {tiles.map((t) => (
          <button key={t.label} type="button" className="glance-tile" disabled={t.disabled} title={t.title} onClick={t.onClick}>
            <span className="material-symbols-outlined glance-tile-icon" aria-hidden="true">{t.icon}</span>
            <span className="glance-tile-label">{t.label}</span>
            {t.sub && <span className="glance-tile-sub">{t.sub}</span>}
          </button>
        ))}
      </div>
    </article>
  );
}

function LegacyLeague() {
  const state = usePrepStore((s) => s.state);
  const html = useMemo(() => { try { return renderLeagueView(state); } catch { return ''; } }, [state]);
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Mounts a legacy string-template view (Billing/Builder) and wires its events after each render. */
function LegacyMount({ render, wire, label, emptyOk = false }) {
  const state = usePrepStore((s) => s.state);
  const ref = useRef(null);
  const html = useMemo(() => { try { return render(state); } catch { return ''; } }, [state, render]);
  useEffect(() => {
    if (ref.current) { try { wire(ref.current, () => {}); } catch { /* legacy wire best-effort */ } }
  }, [html, wire]);
  if (!html) return emptyOk ? null : <p className="muted-sm">This screen could not be loaded. Your progress is safe — try reloading.</p>;
  return <section aria-label={label} ref={ref} dangerouslySetInnerHTML={{ __html: html }} />;
}

function AssetsDrawer() {
  const state = usePrepStore((s) => s.state);
  const ref = useRef(null);
  const [, forceUpdate] = useState(0);
  const html = useMemo(() => { try { return renderAssetsDrawer(state); } catch { return ''; } }, [state, forceUpdate]);
  useEffect(() => {
    if (ref.current && state.assetsDrawerOpen) wireAssetsEvents(ref.current, () => forceUpdate(n => n + 1));
  }, [html, state.assetsDrawerOpen]);
  if (!state.assetsDrawerOpen) return null;
  return (
    <div
      className="assets-drawer-host"
      ref={ref}
      onClick={(e) => {
        // Legacy close button (✕) was only wired in the old global handler — wire it here so X closes the drawer/calculator.
        if (e.target.closest?.('[data-action="close-assets"]')) usePrepStore.getState().toggleAssetsDrawer(false);
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export default function AppPage({ goLanding, goAbout }) {
  const state = usePrepStore((s) => s.state);
  const [, setTesterTick] = useState(0);
  const { navigate, toggleMode, setMode, toggleAssetsDrawer, setDailyGoal } = usePrepStore.getState();
  const serious = state.mode === 'serious';
  const isIb = String(state.selectedTrackId || '').startsWith('ib-');
  const lvl = computeLevelInfo(state.dragon.xp, state.dragon.species);
  const nextSkill = getAllSkills(state.selectedTrackId).find((sk) => state.mastery[sk.id]?.level !== 'mastered');
  const [profileOpen, setProfileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [wizardActive, setWizardActive] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [avatar, setAvatar] = useState(() => {
    try { return JSON.parse(localStorage.getItem('prepdragon-avatar:v1') || 'null') || { src: './assets/sprites/icon-dragon-head-cut.png?v=1', name: 'Your dragon' }; }
    catch { return { src: './assets/sprites/icon-dragon-head-cut.png?v=1', name: 'Your dragon' }; }
  });
  const [planMsg, setPlanMsg] = useState('');
  const chooseAvatar = (slide) => {
    const next = { src: slide.idle, name: slide.name };
    setAvatar(next);
    try { localStorage.setItem('prepdragon-avatar:v1', JSON.stringify(next)); } catch { /* private mode */ }
  };
  const latestReceipt = state.billing?.receipts?.length ? state.billing.receipts[state.billing.receipts.length - 1] : null;
  const hasPreviewAccess = !latestReceipt && (state.billing?.unlockedBundles?.length ?? 0) > 1;
  const dailyGoal = state.dragon.daily?.goal ?? 5;
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [examAutoFlash, setExamAutoFlash] = useState(false);
  const profileRef = useRef(null);
  const overlayRef = useRef(null); // profile sheet is portaled to <body> (header backdrop-filter would trap fixed positioning)
  const moreRef = useRef(null);
  const profileBtnRef = useRef(null);
  const moreBtnRef = useRef(null);

  // Header menus: close on outside click; Escape closes and refocuses the button.
  useEffect(() => {
    if (!profileOpen && !moreOpen && !mobileMoreOpen) return undefined;
    const onDown = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target) && !overlayRef.current?.contains(e.target)) setProfileOpen(false);
      if (moreRef.current && !moreRef.current.contains(e.target)) setMoreOpen(false);
    };
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (profileOpen) { setProfileOpen(false); profileBtnRef.current?.focus(); }
      if (moreOpen) { setMoreOpen(false); moreBtnRef.current?.focus(); }
      if (mobileMoreOpen) setMobileMoreOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [profileOpen, moreOpen, mobileMoreOpen]);

  useEffect(() => { document.body.setAttribute('data-mode', state.mode); }, [state.mode]);
  useEffect(() => {
    const onResize = () => { document.body.dataset.device = window.matchMedia('(pointer: coarse)').matches || /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'mobile' : 'desktop'; };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const view = state.activeView;
  const effectiveView = view === 'sanctuary' && serious ? 'exam' : view;
  const visibleTabs = TABS.filter(([v]) => !(serious && v === 'sanctuary'));
  // New view opens at the top (exam-internal question changes don't change the view).
  useEffect(() => { window.scrollTo({ top: 0 }); }, [effectiveView]);
  // While the onboarding wizard is up, hide the tabbar/FAB layer under it (F2).
  useEffect(() => {
    document.body.classList.toggle('wizard-active', wizardActive);
    return () => document.body.classList.remove('wizard-active');
  }, [wizardActive]);
  // Kid navigation tour: starts after the placement wizard (pending flag /
  // event from OnboardingWizard) and from the profile "App tour" button.
  useEffect(() => {
    const start = () => setTourOpen(true);
    window.addEventListener('prepdragon:start-tour', start);
    try {
      if (localStorage.getItem('prepdragon-nav-tour-pending') === '1') {
        localStorage.removeItem('prepdragon-nav-tour-pending');
        setTourOpen(true);
      }
    } catch { /* private mode */ }
    return () => window.removeEventListener('prepdragon:start-tour', start);
  }, []);
  const inExam = effectiveView === 'exam';
  // Tester tools are QA-only: never render them on the production host (F25).
  const testerEnabled = isTesterModeEnabled() && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {!inExam && <div className="profile-menu-wrap" ref={profileRef}>
              <button ref={profileBtnRef} type="button" className="profile-avatar-btn" aria-haspopup="menu" aria-expanded={profileOpen}
                aria-label={serious ? 'Profile — Serious Exam Mode' : `Your dragon ${state.dragon.name}, level ${lvl.level} — open profile`}
                onClick={() => { setProfileOpen((v) => !v); setMoreOpen(false); }}>
                {serious ? (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" /></svg>
                ) : (
                  <img className="profile-avatar-img" src={avatar.src} alt="" />
                )}
                {!serious && <span className="profile-level-badge" aria-hidden="true">{lvl.level}</span>}
              </button>
              <span className="profile-avatar-label" aria-hidden="true">Profile</span>
              {profileOpen && createPortal((
                <div className="profile-overlay" ref={overlayRef} onClick={(e) => { if (e.target === e.currentTarget) setProfileOpen(false); }}>
                <div className="card profile-sheet" role="dialog" aria-modal="true" aria-label="Your profile">
                  {serious ? (
                    <>
                      <div className="profile-panel-head">
                        <div>
                          <strong>Serious Exam Mode</strong>
                          <div className="muted-sm">{state.selectedTrackId ? String(state.selectedTrackId).toUpperCase() : ''} · distraction-free</div>
                        </div>
                        <button type="button" className="btn btn-sm profile-close" aria-label="Close profile" onClick={() => setProfileOpen(false)}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
                        </button>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 10 }}>
                        <button type="button" className="profile-action profile-action--primary" onClick={() => { setProfileOpen(false); navigate('learn', { trackId: state.selectedTrackId, skillId: nextSkill?.id }); }}>Continue learning</button>
                        <button type="button" className="profile-action" onClick={() => { setProfileOpen(false); navigate('stats'); }}>View statistics</button>
                        <button type="button" className="profile-action" onClick={() => { setProfileOpen(false); navigate('exam'); }}>Take an exam</button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="profile-panel-head">
                        <img className="profile-panel-avatar" src={avatar.src} alt="" />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div className="glance-name-row">
                            <strong style={{ fontSize: '1.1rem' }}>{state.dragon.name}</strong>
                            <span className="profile-plan-badge">{latestReceipt ? 'PLUS' : hasPreviewAccess ? 'PREVIEW' : 'FREE'}</span>
                          </div>
                          <div className="muted-sm">Lv {lvl.level} · {lvl.stage.name} · {state.dragon.xp} XP total</div>
                        </div>
                        <button type="button" className="btn btn-sm profile-close" aria-label="Close profile" onClick={() => setProfileOpen(false)}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
                        </button>
                      </div>
                      <div className="xp-bar" style={{ marginTop: 12 }} role="progressbar" aria-label="Level progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(lvl.pct)}><div className="xp-fill" style={{ width: `${lvl.pct}%` }} /></div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 10 }}>
                        {[['Bond', state.dragon.bond], ['Energy', state.dragon.energy]].map(([label, v]) => (
                          <div key={label}>
                            <div className="progress-meta"><span>{label}</span><strong>{Math.round(v)}%</strong></div>
                            <div className="progress-track" role="progressbar" aria-label={label} aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(v)} style={{ height: 8 }}>
                              <div className="progress-fill" style={{ width: `${Math.min(100, v)}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                        <span className="tool-pill" title="Starberries — earned from correct answers, spent on food and decor">{state.dragon.starberries} Starberries</span>
                        <span className="tool-pill" title="Essence — earned from daily quests and streaks, spent on training">{state.dragon.essence} Essence</span>
                        <span className="tool-pill" title="Consecutive correct answers">Streak {state.dragon.streak}</span>
                        <span className="tool-pill" title="Daily quest progress">Daily {state.dragon.daily?.solved ?? 0}/{state.dragon.daily?.goal ?? 5}</span>
                      </div>
                      <div className="profile-section">
                        <div className="profile-section-head"><span className="profile-section-label">Choose avatar</span><span className="muted-sm">{avatar.name}</span></div>
                        <div className="profile-avatar-grid" role="group" aria-label="Choose avatar">
                          {DRAGON_SLIDES.map((s, idx) => {
                            const sp = idx < 3 ? 'ember' : 'volt';
                            const stg = ['hatchling', 'wyvern', 'drake'][idx % 3];
                            const minLevel = getDragonSpecies(sp).stages.find((st) => st.id === stg)?.minLevel ?? 0;
                            const unlockLevel = sp === 'volt' ? Math.max(5, minLevel) : minLevel;
                            const locked = !isSpeciesUnlocked(sp, state.dragon.xp) || lvl.level < minLevel;
                            const selected = avatar.src === s.idle;
                            return (
                              <button key={s.name} type="button" className={`profile-avatar-opt${selected ? ' is-selected' : ''}${locked ? ' is-locked' : ''}`} aria-pressed={selected} aria-label={`${s.name} avatar${locked ? `, unlocks at level ${unlockLevel}` : ''}${selected ? ', current' : ''}`} title={locked ? `${s.name} — unlocks at Lv ${unlockLevel}` : s.name} onClick={() => chooseAvatar(s)}>
                                <img src={s.idle} alt="" />
                                {selected && <span className="profile-avatar-tag">Current</span>}
                                {!selected && locked && <span className="profile-avatar-tag">Lv {unlockLevel}</span>}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div className="profile-plan-card">
                        <div className="profile-plan-row">
                          <div style={{ minWidth: 0 }}>
                            <strong>{latestReceipt ? latestReceipt.planName : hasPreviewAccess ? 'Preview access' : 'Free plan'}</strong>
                            <div className="muted-sm">{latestReceipt ? `${latestReceipt.cycle || ''}${latestReceipt.last4 ? ` · •• ${latestReceipt.last4}` : ''}${latestReceipt.email ? ` · ${latestReceipt.email}` : ''}` : hasPreviewAccess ? 'All bundles unlocked in preview' : 'Upgrade for unlimited exams & stats'}</div>
                          </div>
                          <span className="material-symbols-outlined profile-plan-icon" aria-hidden="true">verified</span>
                        </div>
                        <div className="profile-plan-actions">
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => { setProfileOpen(false); navigate('billing'); }}>{latestReceipt ? 'Manage plan' : 'View plans'}</button>
                          <button type="button" className="btn btn-sm" onClick={() => setPlanMsg(latestReceipt ? 'Plan active on this device.' : hasPreviewAccess ? 'Preview access is active on this device.' : 'No purchase found on this device.')}>Restore</button>
                        </div>
                        {planMsg && <p className="muted-sm" role="status" style={{ margin: 0 }}>{planMsg}</p>}
                      </div>
                      <div className="profile-section">
                        <span className="profile-section-label">Exam &amp; daily goal</span>
                        <div className="profile-chip-row" role="group" aria-label="Exam track">
                          {EXAM_TRACKS.map((t) => (
                            <button key={t.id} type="button" className={`btn btn-sm${state.selectedTrackId === t.id ? ' btn-primary' : ''}`} aria-pressed={state.selectedTrackId === t.id} onClick={() => { setProfileOpen(false); navigate('learn', { trackId: t.id, skillId: getAllSkills(t.id)[0]?.id }); }}>{t.shortName || t.name}</button>
                          ))}
                        </div>
                        <div className="profile-chip-row" role="group" aria-label="Daily goal">
                          {[5, 10, 15, 20].map((g) => (
                            <button key={g} type="button" className={`btn btn-sm${dailyGoal === g ? ' btn-primary' : ''}`} aria-pressed={dailyGoal === g} title={`${g} questions a day`} onClick={() => setDailyGoal(g)}>{g}/day</button>
                          ))}
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 16 }}>
                        <button type="button" className="profile-action" onClick={() => { setProfileOpen(false); setTourOpen(true); }}>App tour</button>
                        <button type="button" className="profile-action" onClick={() => { try { localStorage.removeItem('onboarding-completed:v1:prepdragon'); } catch { /* private mode */ } setProfileOpen(false); navigate('dashboard'); window.location.reload(); }}>Replay tutorial</button>
                        <button type="button" className="profile-action" onClick={async () => { try { const r = await navigator.serviceWorker?.getRegistration(); if (r) await r.update(); } catch { /* offline */ } window.location.reload(); }}>Reload app (get latest version)</button>
                      </div>
                      <div className="profile-footer">
                        <div style={{ display: 'flex', gap: 14 }}>
                          <button type="button" className="profile-footer-link" onClick={() => { setProfileOpen(false); goAbout(); }}>Privacy</button>
                          <button type="button" className="profile-footer-link" onClick={() => { setProfileOpen(false); goAbout(); }}>Terms</button>
                          <button type="button" className="profile-footer-link" onClick={() => { setProfileOpen(false); goAbout(); }}>Support</button>
                        </div>
                        <button type="button" className="profile-footer-link" onClick={() => setProfileOpen(false)}>Close</button>
                      </div>
                    </>
                  )}
                </div>
                </div>
              ), document.body)}
            </div>}
            {testerEnabled && !inExam && (
              <button type="button" className="tester-header-badge" title="Open Beta Tester Tools"
                onClick={() => { toggleTesterBar(); setTesterTick((n) => n + 1); }}>BETA</button>
            )}
          </div>
          {!state.examInProgress && <nav className="nav-pills" aria-label="Main Navigation">
            {visibleTabs.map(([v, label, icon]) => (
              <button key={v} type="button" aria-current={effectiveView === v ? 'page' : undefined} className={`nav-btn ${effectiveView === v ? 'active' : ''}`} onClick={() => navigate(v)}>
                <img className="ui-icon ui-icon-gamified" src={icon} alt="" aria-hidden="true" />
                <span className="material-symbols-outlined ui-icon-symbol" aria-hidden="true">{TABS.find((t) => t[0] === v)[3]}</span>
                {label}
              </button>
            ))}
            <div className="nav-more-wrap" ref={moreRef}>
              <button ref={moreBtnRef} type="button" className={`nav-btn ${['billing', 'builder', 'league'].includes(view) || moreOpen ? 'active' : ''}`} aria-haspopup="menu" aria-expanded={moreOpen}
                onClick={() => { setMoreOpen((v) => !v); setProfileOpen(false); }}>
                More
                <svg className={`nav-more-chevron${moreOpen ? ' is-open' : ''}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
              </button>
              {moreOpen && (
                <div className="nav-more-dropdown" role="menu" aria-label="More navigation">
                  <button type="button" className="nav-more-item" onClick={() => { setMoreOpen(false); goLanding(); }}>Landing Page</button>
                  <button type="button" className="nav-more-item" onClick={() => { setMoreOpen(false); goAbout(); }}>About Us</button>
                  <button type="button" className="nav-more-item" onClick={() => { setMoreOpen(false); navigate('league'); }}>League</button>
                  <button type="button" className="nav-more-item" onClick={() => { setMoreOpen(false); navigate('qotd'); }}>Question of the Day</button>
                  <button type="button" className="nav-more-item" onClick={() => { setMoreOpen(false); navigate('billing'); }}>Plans &amp; Tracks</button>
                  <button type="button" className="nav-more-item" onClick={() => { setMoreOpen(false); navigate('builder'); }}>Add Questions</button>
                  <span className="nav-more-item" style={{ cursor: 'default' }}>A–F answer · Enter check · Alt+M mode</span>
                </div>
              )}
            </div>
          </nav>}
          <div className="header-actions">
            <div className="exam-mode-toggle mode-segmented" role="group" aria-label="Exam mode">
              <button type="button" className={`mode-seg${!serious ? ' is-active' : ''}`} aria-pressed={!serious} disabled={state.examInProgress} title={state.examInProgress ? 'Locked until you submit or leave the exam' : 'Dragon Mode (Alt+M)'} onClick={() => setMode('gamified')}>Dragon</button>
              <button type="button" className={`mode-seg${serious ? ' is-active' : ''}`} aria-pressed={serious} disabled={state.examInProgress} title={state.examInProgress ? 'Locked until you submit or leave the exam' : 'Serious Exam Mode (Alt+M)'} onClick={() => setMode('serious')}>Serious</button>
            </div>
          </div>
        </div>
      </header>

      <main className={`main-wrap ${state.assetsDrawerOpen ? 'with-drawer' : ''}`} data-view={effectiveView}>
        <h1 style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>
          {{ dashboard: 'Overview', learn: 'Learn', sanctuary: 'Room', exam: 'Exam', stats: 'Stats', league: 'League', billing: 'Plans', builder: 'Question Builder', qotd: 'Question of the Day' }[effectiveView] || 'PrepDragon'}
        </h1>
        <div>
          {effectiveView === 'dashboard' && (
            <>
              {!serious && <OnboardingWizard onActiveChange={setWizardActive} />}
              <div inert={wizardActive || undefined} aria-hidden={wizardActive || undefined}>
                {serious && (
                  <article className="card serious-home-card" style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <div>
                        <span className="card-tag">Serious Exam Workspace</span>
                        <h2 style={{ margin: '4px 0 2px' }}>{getTrackById(state.selectedTrackId)?.name || 'Exam Prep'}</h2>
                        <p className="muted-sm" style={{ margin: 0 }}>{nextSkill ? `Next recommended skill: ${nextSkill.title}` : 'All skills mastered in this track'}</p>
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {nextSkill && (
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('learn', { trackId: state.selectedTrackId, skillId: nextSkill.id })}>
                            Resume practice →
                          </button>
                        )}
                        <button type="button" className="btn btn-sm" onClick={() => navigate('exam', { trackId: state.selectedTrackId })}>
                          Start timed exam →
                        </button>
                      </div>
                    </div>
                  </article>
                )}
                {!serious && <div style={{ marginBottom: 16 }}><DragonGlance onBlitz={() => { setExamAutoFlash(true); navigate('exam', { trackId: state.selectedTrackId }); }} /></div>}
                {!serious && (
                  <div style={{ marginBottom: 16 }}>
                    <button type="button" className="qotd-home-row" onClick={() => navigate('qotd')}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        <span className="material-symbols-outlined" aria-hidden="true">auto_awesome</span>
                        <span>
                          <strong>Question of the Day</strong>
                          <span className="muted-sm" style={{ display: 'block' }}>{qotdCompletedToday(state.qotd) ? `Done today · +${state.qotd?.xpAwarded || 0} XP` : '30s timed · solve in ≤15s for +50 XP'}</span>
                        </span>
                      </span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                )}
                <div style={{ marginBottom: 20 }}><PathRoadmap /></div>
              </div>
            </>
          )}
          {effectiveView === 'qotd' && (
            <div>
              <h2 style={{ marginTop: 0 }} title="Correct earns +25 XP · any attempt earns Effort XP · refreshes at midnight">Question of the Day</h2>
              <QotdCard />
            </div>
          )}
          {effectiveView === 'learn' && <LearnView />}
          {effectiveView === 'sanctuary' && !serious && <SanctuarySection />}
          {effectiveView === 'exam' && <ExamRunner autoFlash={examAutoFlash} onConsumedAutoFlash={() => setExamAutoFlash(false)} />}
          {effectiveView === 'stats' && <StatsView />}
          {effectiveView === 'league' && <LegacyLeague />}
          {effectiveView === 'billing' && <LegacyMount render={renderBillingView} wire={wireBillingEvents} label="Plans and billing" />}
          {effectiveView === 'builder' && <LegacyMount render={renderBuilderView} wire={wireBuilderEvents} label="Add questions" />}
        </div>
        <AssetsDrawer />
      </main>
      {(effectiveView === 'learn' || effectiveView === 'qotd') && (
        <button
          type="button"
          className="fab-tools"
          aria-expanded={state.assetsDrawerOpen}
          aria-label={state.assetsDrawerOpen ? 'Close calculator and formulas' : state.examCalcLocked ? 'Open formulas (calculator locked in this section)' : 'Open calculator and formulas'}
          title={state.examCalcLocked ? 'Formulas (calculator locked)' : 'Calculator & formulas'}
          onClick={() => (state.assetsDrawerOpen ? toggleAssetsDrawer(false) : toggleAssetsDrawer(true, state.examCalcLocked ? 'formulas' : 'calculator'))}
        >
          {state.assetsDrawerOpen ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8.5 7.5h7" /><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01" /></svg>
          )}
        </button>
      )}
      {testerEnabled && !inExam && (
        <LegacyMount emptyOk render={renderTesterBar} wire={(root) => wireTesterBarEvents(root, () => setTesterTick((n) => n + 1))} label="Beta tester tools" />
      )}

      {!state.examInProgress && mobileMoreOpen && (
        <>
          <div className="mobile-more-backdrop" onClick={() => setMobileMoreOpen(false)} aria-hidden="true" />
          <div className="mobile-more-sheet" role="menu" aria-label="More navigation">
            <button type="button" className="mobile-more-item" onClick={() => { setMobileMoreOpen(false); navigate('league'); }}>League</button>
            <button type="button" className="mobile-more-item" onClick={() => { setMobileMoreOpen(false); navigate('billing'); }}>Plans &amp; Tracks</button>
            <button type="button" className="mobile-more-item" onClick={() => { setMobileMoreOpen(false); navigate('builder'); }}>Add Questions</button>
            <button type="button" className="mobile-more-item" onClick={() => { setMobileMoreOpen(false); navigate('qotd'); }}>Question of the Day</button>
            <button type="button" className="mobile-more-item" onClick={() => { setMobileMoreOpen(false); goLanding(); }}>Landing Page</button>
            <button type="button" className="mobile-more-item" onClick={() => { setMobileMoreOpen(false); goAbout(); }}>About Us</button>
          </div>
        </>
      )}
      {!state.examInProgress && <nav className="mobile-tabbar" style={{ gridTemplateColumns: `repeat(${visibleTabs.length + 1}, minmax(0, 1fr))` }} aria-label="Quick navigation">
        {visibleTabs.map(([v, label, icon, symbol]) => (
          <button key={v} type="button" aria-current={effectiveView === v ? 'page' : undefined} className={`tab-item ${!mobileMoreOpen && effectiveView === v ? 'active' : ''} ${v === 'learn' ? 'tab-item-learn-pill' : ''}`} onClick={() => { setMobileMoreOpen(false); navigate(v); }}>
            {serious
              ? <span className="material-symbols-outlined tab-item-symbol" aria-hidden="true">{symbol}</span>
              : <img className="tab-item-icon" src={icon} alt="" aria-hidden="true" />}
            <span className="tab-item-label">{label}</span>
          </button>
        ))}
        <button type="button" className={`tab-item ${mobileMoreOpen ? 'active' : ''}`} aria-haspopup="menu" aria-expanded={mobileMoreOpen} aria-label="More navigation" onClick={() => setMobileMoreOpen((v) => !v)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
          <span className="tab-item-label">More</span>
        </button>
      </nav>}
      {tourOpen && <NavTour onClose={() => setTourOpen(false)} onNavigate={(v) => navigate(v)} />}
    </div>
  );
}
