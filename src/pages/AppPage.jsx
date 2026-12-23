import '../styles/app.css';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import usePrepStore from '../state/usePrepStore.js';
import { computeLevelInfo, BADGE_DEFS, getDragonSpecies, isSpeciesUnlocked } from '../state/store.js';
import { EXAM_TRACKS, getAllSkills, getTrackById } from '../data/curriculum.js';
import { qotdCompletedToday } from '../data/qotd.js';
import { ROOM_DECOR_ITEMS, OBJECT_PALETTES, OBJECT_ORIENTATIONS } from '../state/store.js';
import { GRID_COLS, GRID_ROWS, CEILING_HOOKS, isFloorTileBlocked } from '../utils/roomGrid.js';
import { isTesterModeEnabled, renderTesterBar, wireTesterBarEvents, toggleTesterBar } from '../components/TesterBar.js';
import OnboardingWizard from '../features/onboarding/OnboardingWizard.jsx';
import NavTour from '../features/onboarding/NavTour.jsx';
import PathRoadmap from '../features/path/PathRoadmap.jsx';
import { SLIDES as DRAGON_SLIDES } from '../data/dragonSlides.js';
import useFocusTrap from '../utils/useFocusTrap.js';
import { playSfx, isSoundMuted, toggleSoundMuted, subscribeSoundMuted } from '../utils/soundEngine.js';

const DragonStage = lazy(() => import('../features/dragon/DragonStage.jsx'));
const DragonShopModal = lazy(() => import('../features/dragon/DragonShopModal.jsx'));
const LearnView = lazy(() => import('../features/math/LearnView.jsx'));
const ExamRunner = lazy(() => import('../features/math/ExamRunner.jsx'));
const StatsView = lazy(() => import('../features/stats/StatsView.jsx'));
const QotdCard = lazy(() => import('../features/qotd/QotdCard.jsx'));
const AssetsDrawerHost = lazy(() => import('../features/tools/AssetsDrawerHost.jsx'));
const LeagueViewHost = lazy(() => import('../features/legacy/LegacyViews.jsx').then((m) => ({ default: m.LeagueViewHost })));
const BillingViewHost = lazy(() => import('../features/legacy/LegacyViews.jsx').then((m) => ({ default: m.BillingViewHost })));
const BuilderViewHost = lazy(() => import('../features/legacy/LegacyViews.jsx').then((m) => ({ default: m.BuilderViewHost })));
const VIEW_FALLBACK = <div className="card" style={{ minHeight: 220 }} aria-busy="true" />;

const VERIFIED_ICON = (
  <svg className="profile-plan-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3l2.4 1.6 2.9-.2 1.2 2.6 2.6 1.2-.2 2.9L22.5 12l-1.6 2.4.2 2.9-2.6 1.2-1.2 2.6-2.9-.2L12 22.5l-2.4-1.6-2.9.2-1.2-2.6-2.6-1.2.2-2.9L1.5 12l1.6-2.4-.2-2.9 2.6-1.2 1.2-2.6 2.9.2z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

const SERIOUS_TAB_ICONS = {
  home: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5" /><path d="M5 10v10h14V10" /></svg>,
  menu_book: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 5h6a4 4 0 0 1 4 4v11a3 3 0 0 0-3-3H2z" /><path d="M22 5h-6a4 4 0 0 0-4 4v11a3 3 0 0 1 3-3h7z" /></svg>,
  pets: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="14" r="4" /><circle cx="7" cy="9" r="1.5" /><circle cx="12" cy="7" r="1.5" /><circle cx="17" cy="9" r="1.5" /></svg>,
  hourglass: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 3h14M5 21h14" /><path d="M7 3v4l5 5 5-5V3M7 21v-4l5-5 5 5v4" /></svg>,
  bar_chart: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>,
};

const TABS = [
  ['dashboard', 'Home', './assets/sprites/icon-dragon-head-cut.png?v=1', 'home'],
  ['learn', 'Learn', './assets/sprites/icon-books-pi.png?v=3', 'menu_book'],
  ['sanctuary', 'Room', './assets/sprites/icon-sanctuary.png?v=3', 'pets'],
  ['exam', 'Exam', './assets/sprites/icon-exam.png?v=3', 'hourglass'],
  ['stats', 'Stats', './assets/sprites/icon-abacus.png?v=3', 'bar_chart'],
];

const USER_AVATARS = [
  { name: 'Dragon Hoodie', src: './assets/sprites/avatar-dragon-hoodie.webp' },
  { name: 'Scholar Witch', src: './assets/sprites/avatar-scholar-witch.webp' },
  { name: 'Cozy Scholar', src: './assets/sprites/avatar-cozy-scholar.webp' },
  { name: 'Star Cat', src: './assets/sprites/avatar-star-cat.webp' },
  { name: 'Ember Fox', src: './assets/sprites/avatar-ember-fox.webp' },
  { name: 'Scholar Owl', src: './assets/sprites/avatar-scholar-owl.webp' },
  { name: 'Red Panda', src: './assets/sprites/avatar-red-panda.webp' },
  { name: 'Leaf-Hat Frog', src: './assets/sprites/avatar-leaf-frog.webp' },
];

const CARE_ICONS = {
  berry: <><circle cx="12" cy="14" r="6" /><path d="M12 8c0-3 1.8-4.5 4.5-4.5C16.5 6.5 14.8 8.2 12 8Z" /><path d="M12 8c0-2-.8-3.5-2.5-4.5" /></>,
  cup: <><path d="M4 10h13v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z" /><path d="M17 11h1.8a2.7 2.7 0 0 1 0 5.4H17" /><path d="M8 3.5c0 1.2-1 1.4-1 2.8M12 3.5c0 1.2-1 1.4-1 2.8" /></>,
  flame: <><path d="M12 3c.9 2.8-2.2 4.3-2.2 7a4.4 4.4 0 0 0 8.8 0c0-1.6-.6-2.7-1.2-4.2-.7 1-1.3 1.4-1.9 1.2C15.8 5.2 14.7 3.8 12 3Z" /><path d="M12 21a2.4 2.4 0 0 0 2.4-2.4c0-1.6-1.2-2.4-2.4-3.6-1.2 1.2-2.4 2-2.4 3.6A2.4 2.4 0 0 0 12 21Z" /></>,
  heart: <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />,
  moon: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />,
  gem: <><path d="M6 3h12l4 6-10 12L2 9Z" /><path d="M2 9h20M12 21 8 9l1.5-6M12 21l4-12L14.5 3M8 9l4 12 4-12" /></>,
  bag: <><path d="M6 8h12l1 12H5L6 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
  spark: <path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9L12 3Z" />,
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
              {!isCurrent && locked && <span className="chip">🔒 Lv {unlockLevel}</span>}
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
function SanctuarySection({ onOpenShop }) {
  const state = usePrepStore((s) => s.state);
  const { moveRoomItem, setRoomItemOrientation, setRoomItemPalette, careForDragon, undoCare, updateDragonProfile } = usePrepStore.getState();
  const [previewForm, setPreviewForm] = useState(null); // render-only carousel preview (never writes profile)
  const [showUndo, setShowUndo] = useState(false);
  const [pulseAction, setPulseAction] = useState(null);
  const [dockHint, setDockHint] = useState('');
  const undoTimer = useRef(null);
  const pulseTimer = useRef(null);
  const hintTimer = useRef(null);
  const showDockHint = (msg) => {
    setDockHint(msg);
    clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setDockHint(''), 2800);
  };
  useEffect(() => () => {
    clearTimeout(undoTimer.current);
    clearTimeout(pulseTimer.current);
    clearTimeout(hintTimer.current);
  }, []);
  const handleCare = (b) => {
    const wasSleeping = state.dragon.isSleeping;
    careForDragon(b.action);
    const careSfx = b.action === 'feed' || b.action === 'treat'
      ? 'dragonEat'
      : b.action === 'train'
        ? 'dragonTrain'
        : b.action === 'pet'
          ? 'dragonPet'
          : b.action === 'sleep'
            ? (wasSleeping ? 'dragonWake' : 'dragonSleep')
            : 'tap';
    playSfx(careSfx, { species: state.dragon.species });
    setShowUndo(true);
    setPulseAction(b.action);
    showDockHint(`${b.label} · ${b.sub}`);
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
    { action: 'train', icon: 'spark', label: 'Train', sub: '−1 Essence', disabled: d.essence < 1 },
    { action: 'pet', icon: 'heart', label: 'Pet', sub: 'Free', disabled: false },
    { action: 'sleep', icon: 'moon', label: d.isSleeping ? 'Wake up' : 'Sleep', sub: d.isSleeping ? 'Rise' : '+20% energy', disabled: false },
  ];

  return (
    <>
      {/* Immersive stage: the room fills the frame edge-to-edge; HUD + care
          dock float over it so you are always inside the room with the dragon. */}
      <div className={`sanctuary-stage-frame${d.isSleeping ? ' is-sleeping' : ''}${editMode ? ' is-editing' : ''}`}>
        <div className="sanctuary-hud-top">
          <span className="sanctuary-pill"><strong>{d.name}</strong><span>Lv {lvl.level}</span></span>
          <span className="sanctuary-hud-right">
            <span className="sanctuary-pill" title="Starberries — earned from correct answers, spent on food and decor"><CareIcon name="berry" />{d.starberries}</span>
            <span className="sanctuary-pill" title="Essence — earned from daily quests and streaks, spent on training"><CareIcon name="gem" />{d.essence}</span>
            <span className="sanctuary-pill sanctuary-hud-optional" title="Answer streak — consecutive correct answers"><CareIcon name="flame" />{d.streak}</span>
            <span className="sanctuary-pill" title="Bond — grows when you care for your dragon"><CareIcon name="heart" />{Math.round(d.bond)}%</span>
          </span>
        </div>
        <Suspense fallback={<div className="dragon-stage" style={{ minHeight: 280 }} aria-busy="true" />}>
          <DragonStage dragon={previewForm ? { ...d, species: previewForm.species, previewStage: previewForm.stage } : d} mode={state.mode} sanctuary editGrid={editMode} selectedItemId={selectedId}
            onSelectItem={(id) => setSelectedId(id)}
            onMoveFloor={(col, row) => { if (selectedId) moveRoomItem(selectedId, { zone: 'floor', col, row }); }}
            onMoveCeiling={(hook) => { if (selectedId) moveRoomItem(selectedId, { zone: 'ceiling', hook }); }} />
        </Suspense>
        {editMode && (
          <div className="sanctuary-edit-bar" role="status">
            <span>{selectedDef ? `${selectedDef.name} selected — tap a highlighted tile or hook to move it.` : 'Tap furniture to select it, then tap a glowing tile or hook.'}</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => { setEditMode(false); setSelectedId(null); }}>Done arranging</button>
          </div>
        )}
        {!editMode && (
          <div className="sanctuary-dock" role="toolbar" aria-label="Sanctuary actions">
            <span className="sr-only" role="status" aria-live="polite">{dockHint || d.lastCareText || ''}</span>
            {dockHint && <div className="sanctuary-dock-hint" aria-hidden="true">{dockHint}</div>}
            <div className="sanctuary-dock-row">
              <button
                type="button"
                className="sanctuary-cta"
                aria-label="Open dragon shop"
                title="Shop"
                onClick={onOpenShop}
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
                const reason = b.action === 'train' ? '1 Essence' : b.action === 'treat' ? '2 Starberries' : '1 Starberry';
                const tooltip = `${b.label} (${b.sub})`;
                return (
                  <button
                    key={b.action}
                    type="button"
                    data-sfx="care"
                    className={`sanctuary-cta${i === 3 ? ' sanctuary-cta--primary' : ''}${pulseAction === b.action ? ' is-pulsing' : ''}${b.disabled ? ' is-disabled' : ''}`}
                    aria-disabled={b.disabled || undefined}
                    aria-label={b.disabled ? `${b.label} unavailable — needs ${reason}` : tooltip}
                    title={b.disabled ? `${b.label} unavailable — needs ${reason}` : tooltip}
                    onClick={() => {
                      if (b.disabled) {
                        showDockHint(`${b.label} needs ${reason}`);
                        return;
                      }
                      handleCare(b);
                    }}
                  >
                    <CareIcon name={b.icon} />
                  </button>
                );
              })}
              {showUndo && (
                <button
                  type="button"
                  className="sanctuary-cta sanctuary-cta--undo"
                  aria-label="Undo last care action"
                  title="Undo last care action"
                  onClick={() => { undoCare(); setShowUndo(false); showDockHint('Undone'); clearTimeout(undoTimer.current); }}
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
            {placedItems.length === 0 && <span className="muted-sm">None yet — buy decor in the shop.</span>}
            {placedItems.map((i) => (
              <button key={i.id} type="button" className="btn btn-sm" onClick={() => setSelectedId(i.id)}>{i.name}</button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

/** Collapsible quick-practice bar for Overview: just 5-Min Flash and QOTD. */
function QuickActionsBar({ qotd, onFlash, onQotd }) {
  const [open, setOpen] = useState(() => {
    try { return localStorage.getItem('prepdragon-quick-open:v1') !== '0'; }
    catch { return true; }
  });
  const toggle = () => {
    setOpen((prev) => {
      const next = !prev;
      try { localStorage.setItem('prepdragon-quick-open:v1', next ? '1' : '0'); } catch { /* private mode */ }
      return next;
    });
  };
  const qotdDone = qotdCompletedToday(qotd);
  return (
    <section className="home-quick" aria-label="Quick practice">
      <button
        type="button"
        className="home-quick-toggle"
        aria-expanded={open}
        aria-controls="home-quick-panel"
        onClick={toggle}
      >
        <span className="home-quick-toggle-left">
          <span className="home-quick-label">Quick practice</span>
          {!open && (
            <span className="home-quick-mini-icons" aria-hidden="true">
              <img src="./assets/sprites/icon-flash5.png" alt="" />
              <img src="./assets/sprites/icon-trophy.png" alt="" />
              {!qotdDone && <span className="home-quick-dot home-quick-dot--inline" />}
            </span>
          )}
        </span>
        <svg className={`home-quick-chev${open ? ' is-open' : ''}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div id="home-quick-panel" className="home-quick-grid">
          <button type="button" className="home-quick-btn" onClick={onFlash} aria-label="5-Min Flash timed sprint" title="5-Min Flash">
            <img src="./assets/sprites/icon-flash5.png" alt="" className="home-quick-icon" />
            <strong className="home-quick-btn-title">5-Min Flash</strong>
          </button>
          <button type="button" className={`home-quick-btn${!qotdDone ? ' is-pending' : ''}`} onClick={onQotd} aria-label={qotdDone ? 'Question of the Day completed' : 'Question of the Day ready — 30 seconds, up to +50 XP'} title="Question of the Day">
            <img src="./assets/sprites/icon-trophy.png" alt="" className="home-quick-icon" />
            <strong className="home-quick-btn-title">Question of the Day</strong>
            {qotdDone ? <span className="home-quick-check" aria-hidden="true">✓</span> : <span className="home-quick-dot" aria-hidden="true" />}
          </button>
        </div>
      )}
    </section>
  );
}

/** Mounts the QA-only TesterBar string template and wires its events after each render. */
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

export default function AppPage({ goLanding, goAbout }) {
  const state = usePrepStore((s) => s.state);
  const [, setTesterTick] = useState(0);
  const { navigate, toggleMode, setMode, toggleAssetsDrawer, setDailyGoal } = usePrepStore.getState();
  const serious = state.mode === 'serious';
  const isIb = String(state.selectedTrackId || '').startsWith('ib-');
  const lvl = computeLevelInfo(state.dragon.xp, state.dragon.species);
  const prevLevelRef = useRef(lvl.level);
  useEffect(() => {
    if (lvl.level > prevLevelRef.current) playSfx('levelUp');
    prevLevelRef.current = lvl.level;
  }, [lvl.level]);
  const [muted, setMuted] = useState(isSoundMuted);
  useEffect(() => subscribeSoundMuted(setMuted), []);
  const onToggleMute = () => {
    const nextMuted = toggleSoundMuted();
    if (!nextMuted) playSfx('tap');
  };
  const nextSkill = getAllSkills(state.selectedTrackId).find((sk) => state.mastery[sk.id]?.level !== 'mastered');
  const [profileOpen, setProfileOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [wizardActive, setWizardActive] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [avatar, setAvatar] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('prepdragon-avatar:v1') || 'null');
      const normalized = saved?.src ? saved.src.replace(/\.jpg$/, '.webp') : '';
      return USER_AVATARS.find((a) => a.src === normalized) || USER_AVATARS[0];
    } catch {
      return USER_AVATARS[0];
    }
  });
  const [planMsg, setPlanMsg] = useState('');
  const chooseAvatar = (item) => {
    const next = { src: item.src || item.idle, name: item.name };
    setAvatar(next);
    try { localStorage.setItem('prepdragon-avatar:v1', JSON.stringify(next)); } catch { /* private mode */ }
  };
  const latestReceipt = state.billing?.receipts?.length ? state.billing.receipts[state.billing.receipts.length - 1] : null;
  const hasPreviewAccess = !latestReceipt && (state.billing?.unlockedBundles?.length ?? 0) > 1;
  const dailyGoal = state.dragon.daily?.goal ?? 5;
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [examAutoFlash, setExamAutoFlash] = useState(false);
  const profileRef = useRef(null);
  const profileSheetRef = useRef(null);
  const overlayRef = useRef(null); // profile sheet is portaled to <body> (header backdrop-filter would trap fixed positioning)
  const moreRef = useRef(null);
  const profileBtnRef = useRef(null);
  const shopBtnRef = useRef(null);
  const moreBtnRef = useRef(null);
  useFocusTrap(profileOpen, profileSheetRef);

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
  const hideHeaderChrome = !!state.examInProgress;
  // Tester tools are QA-only: never render them on the production host (F25).
  const testerEnabled = isTesterModeEnabled() && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="header-inner">
          <div className="header-left-group">
            {!hideHeaderChrome && <div className="profile-menu-wrap" ref={profileRef}>
              <button ref={profileBtnRef} type="button" className="profile-avatar-btn" aria-haspopup="menu" aria-expanded={profileOpen}
                aria-label={serious ? 'Profile — Serious Exam Mode' : `Your dragon ${state.dragon.name}, level ${lvl.level} — open profile`}
                onClick={() => { setProfileOpen((v) => !v); setShopOpen(false); setMoreOpen(false); }}>
                {serious ? (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" /></svg>
                ) : (
                  <img className="profile-avatar-img" src={avatar.src} alt="" />
                )}
                {!serious && <span className="profile-level-badge" aria-hidden="true">{lvl.level}</span>}
              </button>
              {profileOpen && createPortal((
                <div className="profile-overlay" ref={overlayRef} onClick={(e) => { if (e.target === e.currentTarget) setProfileOpen(false); }}>
                <div ref={profileSheetRef} tabIndex={-1} className="card profile-sheet" role="dialog" aria-modal="true" aria-label="Your profile">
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
                            <strong style={{ fontSize: '1.1rem' }}>{avatar.name}</strong>
                            <span className="profile-plan-badge">{latestReceipt ? 'PLUS' : hasPreviewAccess ? 'PREVIEW' : 'FREE'}</span>
                          </div>
                          <div className="muted-sm">{state.dragon.name} · Lv {lvl.level} {lvl.stage.name}</div>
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
                        <span className="tool-pill" title="Total dragon XP">{state.dragon.xp} XP</span>
                        <span className="tool-pill" title="Starberries — earned from correct answers, spent on food and decor">{state.dragon.starberries} Starberries</span>
                        <span className="tool-pill" title="Essence — earned from daily quests and streaks, spent on training">{state.dragon.essence} Essence</span>
                        <span className="tool-pill" title="Consecutive correct answers">Streak {state.dragon.streak}</span>
                        <span className="tool-pill" title="Daily quest progress">Daily {state.dragon.daily?.solved ?? 0}/{state.dragon.daily?.goal ?? 5}</span>
                      </div>
                      <div className="profile-section">
                        <div className="profile-section-head"><span className="profile-section-label">Choose avatar</span><span className="muted-sm">{avatar.name}</span></div>
                        <div className="profile-avatar-grid" role="group" aria-label="Choose avatar">
                          {USER_AVATARS.map((a) => {
                            const selected = avatar.src === a.src;
                            return (
                              <button key={a.name} type="button" className={`profile-avatar-opt profile-avatar-opt--portrait${selected ? ' is-selected' : ''}`} aria-pressed={selected} aria-label={`${a.name} avatar${selected ? ', current' : ''}`} title={a.name} onClick={() => chooseAvatar(a)}>
                                <img src={a.src} alt="" className="profile-avatar-portrait" loading="lazy" decoding="async" />
                                {selected && <span className="profile-avatar-check" aria-hidden="true">✓</span>}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div className="profile-plan-card">
                        <div className="profile-plan-row">
                          <div style={{ minWidth: 0 }}>
                            <strong>{latestReceipt ? latestReceipt.planName : hasPreviewAccess ? 'Preview access' : 'Free plan'}</strong>
                            <div className="muted-sm">{latestReceipt ? `${latestReceipt.cycle || ''}${latestReceipt.last4 ? ` · •• ${latestReceipt.last4}` : ''}${latestReceipt.email ? ` · ${latestReceipt.email}` : ''}` : hasPreviewAccess ? 'All bundles unlocked in preview' : 'Full mocks and stats'}</div>
                          </div>
                          {VERIFIED_ICON}
                        </div>
                        <div className="profile-plan-actions">
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => { setProfileOpen(false); navigate('billing'); }}>{latestReceipt ? 'Manage plan' : 'View plans'}</button>
                          <button type="button" className="btn btn-sm" onClick={() => setPlanMsg(latestReceipt ? 'Plan active on this device.' : hasPreviewAccess ? 'Preview active on this device.' : 'No purchase found on this device.')}>Restore</button>
                        </div>
                        {planMsg && <p className="muted-sm" role="status" style={{ margin: 0 }}>{planMsg}</p>}
                      </div>
                      <details className="visual-collapse">
                        <summary>Track, goal &amp; settings</summary>
                        <div className="visual-collapse-body">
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
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 12 }}>
                            <button type="button" className="profile-action" onClick={() => { setProfileOpen(false); setTourOpen(true); }}>App tour</button>
                            <button type="button" className="profile-action" onClick={() => { try { localStorage.removeItem('onboarding-completed:v1:prepdragon'); } catch { /* private mode */ } setProfileOpen(false); navigate('dashboard'); window.location.reload(); }}>Replay tutorial</button>
                            <button type="button" className="profile-action" onClick={async () => { try { const r = await navigator.serviceWorker?.getRegistration(); if (r) await r.update(); } catch { /* offline */ } window.location.reload(); }}>Reload app</button>
                          </div>
                        </div>
                      </details>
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
            {!hideHeaderChrome && !serious && (
              <div className="profile-menu-wrap shop-menu-wrap">
                <button
                  ref={shopBtnRef}
                  type="button"
                  className="profile-avatar-btn shop-header-btn"
                  aria-haspopup="dialog"
                  aria-expanded={shopOpen}
                  aria-label={`Open dragon shop (${state.dragon.starberries} Starberries)`}
                  onClick={() => { setShopOpen((v) => !v); setProfileOpen(false); setMoreOpen(false); }}
                >
                  <CareIcon name="bag" />
                  <span className="profile-level-badge shop-berry-badge" aria-hidden="true">{state.dragon.starberries}</span>
                </button>
              </div>
            )}
            {testerEnabled && !hideHeaderChrome && (
              <button type="button" className="tester-header-badge" title="Open Beta Tester Tools"
                onClick={() => { toggleTesterBar(); setTesterTick((n) => n + 1); }}>BETA</button>
            )}
          </div>
          {!state.examInProgress && <nav className="nav-pills" aria-label="Main Navigation">
            {visibleTabs.map(([v, label, icon]) => (
              <button key={v} type="button" data-tour-tab={v} aria-current={effectiveView === v ? 'page' : undefined} className={`nav-btn ${effectiveView === v ? 'active' : ''}`} onClick={() => navigate(v)}>
                <img className="ui-icon ui-icon-gamified" src={icon} alt="" aria-hidden="true" />
                <span className="ui-icon-symbol" aria-hidden="true">{SERIOUS_TAB_ICONS[TABS.find((t) => t[0] === v)[3]]}</span>
                {label}
              </button>
            ))}
            <div className="nav-more-wrap" ref={moreRef}>
              <button ref={moreBtnRef} type="button" className={`nav-btn ${['billing', 'builder', 'league'].includes(view) || moreOpen ? 'active' : ''}`} aria-haspopup="menu" aria-expanded={moreOpen}
                onClick={() => { setMoreOpen((v) => !v); setProfileOpen(false); setShopOpen(false); }}>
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
                </div>
              )}
            </div>
          </nav>}
          <div className="header-actions">
            <button
              type="button"
              data-sfx="mute"
              className={`sound-toggle-btn${muted ? ' is-muted' : ''}`}
              aria-pressed={muted}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              title={muted ? 'Sound off (click to unmute)' : 'Sound on (click to mute)'}
              onClick={onToggleMute}
            >
              {muted ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M11 5 6 9H2v6h4l5 4V5z" />
                  <path d="m22 9-6 6M16 9l6 6" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M11 5 6 9H2v6h4l5 4V5z" />
                  <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                  <path d="M18.8 5.2a9 9 0 0 1 0 13.6" />
                </svg>
              )}
            </button>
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
                {!serious && (
                  <QuickActionsBar
                    qotd={state.qotd}
                    onFlash={() => { setExamAutoFlash(true); navigate('exam', { trackId: state.selectedTrackId }); }}
                    onQotd={() => navigate('qotd')}
                  />
                )}
                <div style={{ marginBottom: 20 }}><PathRoadmap /></div>
              </div>
            </>
          )}
          <Suspense fallback={VIEW_FALLBACK}>
            {effectiveView === 'qotd' && (
              <div>
                <h2 style={{ marginTop: 0 }} title="Correct earns +25 XP · any attempt earns Effort XP · refreshes at midnight">Question of the Day</h2>
                <QotdCard />
              </div>
            )}
            {effectiveView === 'learn' && <LearnView />}
            {effectiveView === 'sanctuary' && !serious && <SanctuarySection onOpenShop={() => { setShopOpen(true); setProfileOpen(false); setMoreOpen(false); }} />}
            {effectiveView === 'exam' && <ExamRunner autoFlash={examAutoFlash} onConsumedAutoFlash={() => setExamAutoFlash(false)} />}
            {effectiveView === 'stats' && <StatsView />}
            {effectiveView === 'league' && <LeagueViewHost />}
            {effectiveView === 'billing' && <BillingViewHost />}
            {effectiveView === 'builder' && <BuilderViewHost />}
          </Suspense>
        </div>
        {state.assetsDrawerOpen && (
          <Suspense fallback={null}>
            <AssetsDrawerHost />
          </Suspense>
        )}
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
      {testerEnabled && !hideHeaderChrome && (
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
          <button key={v} type="button" data-tour-tab={v} aria-current={effectiveView === v ? 'page' : undefined} className={`tab-item ${!mobileMoreOpen && effectiveView === v ? 'active' : ''} ${v === 'learn' ? 'tab-item-learn-pill' : ''}`} onClick={() => { setMobileMoreOpen(false); navigate(v); }}>
            {serious
              ? <span className="tab-item-symbol" aria-hidden="true">{SERIOUS_TAB_ICONS[symbol]}</span>
              : <img className="tab-item-icon" src={icon} alt="" aria-hidden="true" />}
            <span className="tab-item-label">{label}</span>
          </button>
        ))}
        <button type="button" className={`tab-item ${mobileMoreOpen ? 'active' : ''}`} aria-haspopup="menu" aria-expanded={mobileMoreOpen} aria-label="More navigation" onClick={() => setMobileMoreOpen((v) => !v)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
          <span className="tab-item-label">More</span>
        </button>
      </nav>}
      {shopOpen && !serious && (
        <Suspense fallback={null}>
          <DragonShopModal onClose={() => { setShopOpen(false); shopBtnRef.current?.focus(); }} />
        </Suspense>
      )}
      {tourOpen && <NavTour onClose={() => setTourOpen(false)} onNavigate={(v) => navigate(v)} />}
    </div>
  );
}
