import { useEffect, useMemo, useRef, useState } from 'react';
import usePrepStore from '../state/usePrepStore.js';
import { computeLevelInfo, BADGE_DEFS } from '../state/store.js';
import { EXAM_TRACKS, getAllSkills } from '../data/curriculum.js';
import { getQuestionOfTheDay, qotdCompletedToday, BANNER_THEMES, getUnlockedBannerThemes } from '../data/qotd.js';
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

const TABS = [
  ['dashboard', 'Overview', './assets/sprites/icon-dragon-head-cut.png?v=1', 'home'],
  ['learn', 'Learn', './assets/sprites/icon-books-pi.png?v=3', 'menu_book'],
  ['sanctuary', 'Sanctuary', './assets/sprites/icon-sanctuary.png?v=3', 'pets'],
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
  // Select-then-Check (F6): tap selects, Check records — no misclick locks.
  const choose = (i) => {
    if (done || picked !== null) return;
    setSel(i);
  };
  const checkAnswer = () => {
    if (done || picked !== null || sel === null) return;
    setPicked(sel);
    mark(sel);
    complete({ correct: sel === displayed.correctIndex, xpAwarded: sel === displayed.correctIndex ? 25 : 5 });
  };
  return (
    <article className="card" style={{ marginBottom: 16 }}>
      <span className="card-tag">Question of the Day {done ? (state.qotd?.correct ? `· +${state.qotd?.xpAwarded || 0} XP earned` : `· +${state.qotd?.xpAwarded || 5} Effort XP earned`) : 'Correct = +25 XP · Effort XP either way'}</span>
      <MathText as="p">{qotd.question}</MathText>
      <div className="options-grid">
        {displayed.options.map((opt, i) => {
          const revealed = done || picked !== null;
          const isRight = revealed && i === displayed.correctIndex;
          const isWrongPick = revealed && picked === i && i !== qotd.answerIdx;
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
        <button type="button" className="btn btn-primary btn-sm" disabled={sel === null} onClick={checkAnswer}>Check answer</button>
      )}
      {(done || picked !== null) && (
        <div className={`mq-feedback ${picked === displayed.correctIndex || (done && state.qotd?.correct) ? 'is-correct' : 'is-wrong'}`}>
          <div style={{ minWidth: 0 }}>
            <MathText as="p" style={{ margin: 0 }}>{qotd.explanation}</MathText>
          </div>
        </div>
      )}
    </article>
  );
}

/** Sanctuary with native edit-grid (legacy SanctuaryView interaction, React-owned state). */
function SanctuarySection() {
  const state = usePrepStore((s) => s.state);
  const { moveRoomItem, setRoomItemOrientation, setRoomItemPalette } = usePrepStore.getState();
  const [editMode, setEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [moveTarget, setMoveTarget] = useState(''); // "col,row" floor tile or ceiling hook id
  const d = state.dragon;
  const selectedDef = ROOM_DECOR_ITEMS.find((i) => i.id === selectedId);
  const placedItems = ROOM_DECOR_ITEMS.filter((i) => d.room.placedItems?.includes(i.id));

  return (
    <>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
        <button type="button" className={`btn btn-sm ${editMode ? 'btn-primary' : ''}`} aria-pressed={editMode}
          onClick={() => { setEditMode((v) => !v); setSelectedId(null); }}>
          {editMode ? 'Done arranging' : 'Arrange furniture'}
        </button>
        <span className="muted-sm">
          {editMode
            ? (selectedDef ? `${selectedDef.name} selected — tap a highlighted floor tile or ceiling hook to move it.` : 'Tap a piece of furniture in the room to select it.')
            : 'Rearrange decor on the room grid.'}
        </span>
      </div>

      <DragonStage dragon={d} mode={state.mode} sanctuary editGrid={editMode} selectedItemId={selectedId}
        onSelectItem={(id) => setSelectedId(id)}
        onMoveFloor={(col, row) => { if (selectedId) moveRoomItem(selectedId, { zone: 'floor', col, row }); }}
        onMoveCeiling={(hook) => { if (selectedId) moveRoomItem(selectedId, { zone: 'ceiling', hook }); }} />

      {editMode && selectedDef && (
        <article className="card" style={{ marginTop: 12 }}>
          <span className="card-tag">Selected furniture</span>
          <h3 style={{ marginTop: 0 }}>{selectedDef.name}</h3>
          <p className="muted-sm">{selectedDef.desc}</p>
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
            <select className="lp-select" style={{ width: 'auto' }} value={d.room.palettes?.[selectedDef.id] || 'default'}
              onChange={(e) => setRoomItemPalette(selectedDef.id, e.target.value)}>
              {OBJECT_PALETTES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          {/* Keyboard/SR path (F4): explicit move controls mirroring the SVG tiles */}
          <form style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: 10 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!moveTarget) return;
              if (selectedDef.zone === 'ceiling') moveRoomItem(selectedDef.id, { zone: 'ceiling', hook: moveTarget });
              else { const [col, row] = moveTarget.split(',').map(Number); moveRoomItem(selectedDef.id, { zone: 'floor', col, row }); }
            }}>
            <label className="muted-sm">Move {selectedDef.name} to{' '}
              <select className="lp-select" style={{ width: 'auto' }} value={moveTarget} onChange={(e) => setMoveTarget(e.target.value)} required>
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
          <p className="muted-sm" style={{ margin: '0 0 6px' }}>Placed items — select one to move or restyle it with keyboard:</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {placedItems.length === 0 && <span className="muted-sm">None yet — buy decor in the shop below.</span>}
            {placedItems.map((i) => (
              <button key={i.id} type="button" className="btn btn-sm" onClick={() => setSelectedId(i.id)}>{i.name}</button>
            ))}
          </div>
        </div>
      )}

      <DragonCarePanel showShop />
    </>
  );
}

/** Slim dragon glance for Overview (distilled F17): status only — care/shop live in Sanctuary. */
function DragonGlance() {
  const state = usePrepStore((s) => s.state);
  const { careForDragon, navigate } = usePrepStore.getState();
  const d = state.dragon;
  const lvl = computeLevelInfo(d.xp, d.species);
  return (
    <article className="card">
      <span className="card-tag">Your dragon</span>
      <div className="xp-row"><span>{d.name} · Lv {lvl.level} {lvl.stage.name}</span><strong>{d.xp} XP</strong></div>
      <div className="xp-bar"><div className="xp-fill" style={{ width: `${lvl.pct}%` }} /></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 8 }}>
        {[['Bond', d.bond], ['Energy', d.energy]].map(([label, v]) => (
          <div key={label}>
            <div className="progress-meta"><span>{label}</span><strong>{Math.round(v)}%</strong></div>
            <div className="progress-track" role="progressbar" aria-label={label} aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(v)}>
              <div className="progress-fill" style={{ width: `${Math.min(100, v)}%` }} />
            </div>
          </div>
        ))}
      </div>
      <p style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '0 0 10px' }}>
        <span className="tool-pill">{d.starberries} berries</span>
        <span className="tool-pill">{d.essence} essence</span>
        <span className="tool-pill">Daily quest {d.daily?.solved ?? 0}/{d.daily?.goal ?? 5}</span>
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {(() => {
          const next = getAllSkills(state.selectedTrackId).find((sk) => state.mastery[sk.id]?.level !== 'mastered');
          return next ? (
            <button type="button" className="btn btn-sm btn-primary" onClick={() => navigate('learn', { trackId: state.selectedTrackId, skillId: next.id })}>
              Continue learning: {next.title} →
            </button>
          ) : null;
        })()}
        <button type="button" className="btn btn-sm" onClick={() => navigate('sanctuary')}>Visit Sanctuary →</button>
        <button type="button" className="btn btn-sm" onClick={() => careForDragon('pet')}>Pet {d.name}</button>
      </div>
    </article>
  );
}

function StatsView() {
  const state = usePrepStore((s) => s.state);
  const navigate = usePrepStore((s) => s.navigate);
  const setBannerTheme = usePrepStore((s) => s.setBannerTheme);
  const unlockedThemes = getUnlockedBannerThemes(state);
  const activeTheme = BANNER_THEMES.find((t) => t.id === state.bannerTheme) || BANNER_THEMES[0];
  const snap = useMemo(() => { try { return computeStatsSnapshot(state); } catch { return null; } }, [state]);

  // Focus next (F21): weakest attempted skills first, human titles, Learn deep-links.
  const focusNext = useMemo(() => {
    const rows = [];
    for (const track of EXAM_TRACKS) {
      for (const skill of getAllSkills(track.id)) {
        const m = state.mastery[skill.id];
        if (m && m.attempts > 0) rows.push({ skill, track, m, acc: m.correct / m.attempts });
      }
    }
    rows.sort((a, b) => a.acc - b.acc || a.m.attempts - b.m.attempts);
    return rows.slice(0, 3);
  }, [state.mastery]);

  const earnedBadges = BADGE_DEFS.filter((b) => state.badges.includes(b.id));

  return (
    <div>
      {/* Banner theme picker (legacy StatsView header) */}
      <div style={{ borderRadius: 14, padding: '18px 20px', marginBottom: 16, background: `linear-gradient(135deg, ${activeTheme.sky.join(', ')})`, color: '#fff', border: `2px solid ${activeTheme.accent}` }}>
        <div style={{ background: 'rgba(0,0,0,0.45)', borderRadius: 10, padding: '10px 14px', marginBottom: 10 }}>
          <span className="card-tag" style={{ color: activeTheme.accent }}>{activeTheme.tagline}</span>
          <h3 style={{ margin: '2px 0 0', color: '#fff' }}>{activeTheme.name}</h3>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} role="group" aria-label="Banner themes">
          {BANNER_THEMES.map((t) => {
            const unlocked = unlockedThemes.includes(t.id);
            return (
              <button key={t.id} type="button" disabled={!unlocked} aria-pressed={state.bannerTheme === t.id}
                className="btn btn-sm" title={unlocked ? t.tagline : `Locked — ${t.unlockHint}`}
                style={state.bannerTheme === t.id ? { borderColor: t.accent, color: t.accent } : undefined}
                onClick={() => setBannerTheme(t.id)}>
                {t.name}{unlocked ? '' : ' 🔒'}
              </button>
            );
          })}
        </div>
        <p className="muted-sm" style={{ color: 'rgba(255,255,255,0.85)', margin: '8px 0 0' }}>
          {activeTheme.unlockHint} · unlock more themes by climbing leagues and finishing exams.
        </p>
      </div>

      <article className="card" style={{ marginBottom: 16 }}>
        <span className="card-tag">Readiness</span>
        <h3 style={{ marginTop: 0 }}>{snap?.readinessPct ?? '—'}% overall</h3>
        <p className="muted-sm">
          {state.examHistory.length} exams finished · {Object.keys(state.mastery).length} skills attempted ·{' '}
          {earnedBadges.length}/{BADGE_DEFS.length} badges earned
        </p>
        <details>
          <summary className="muted-sm" style={{ cursor: 'pointer' }}>View badges ({earnedBadges.length} earned)</summary>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
            {BADGE_DEFS.map((b) => (
              <span key={b.id} className="tool-pill" title={b.desc} style={{ opacity: state.badges.includes(b.id) ? 1 : 0.45 }}>
                {b.title}{state.badges.includes(b.id) ? ' ✓' : ''}
              </span>
            ))}
          </div>
        </details>
      </article>

      <article className="card" style={{ marginBottom: 16 }}>
        <span className="card-tag">Focus next — weakest topics first</span>
        {focusNext.length === 0 ? (
          <p className="muted-sm">No practice yet — solve a question in Learn and your weakest topics will appear here.</p>
        ) : (
          <ul className="clean-list">
            {focusNext.map(({ skill, track, m, acc }) => (
              <li key={skill.id}>
                <strong>{skill.title}</strong> ({track.shortName}) — {Math.round(acc * 100)}% · {{ new: 'Not started', familiar: 'Learning', proficient: 'Confident', mastered: 'Mastered' }[m.level] || m.level}{' '}
                <button type="button" className="btn btn-sm" onClick={() => navigate('learn', { trackId: track.id, skillId: skill.id })}>Practice →</button>
              </li>
            ))}
          </ul>
        )}
        {state.examHistory.length > 0 && (
          <>
            <h4>Recent exams</h4>
            <ul className="clean-list">
              {state.examHistory.slice(0, 3).map((ex, i) => (
                <li key={i}>{ex.dateLabel || ''} · {ex.trackName} · net {ex.netScore}/{ex.maxScore} ({ex.durationText})</li>
              ))}
            </ul>
          </>
        )}
      </article>
    </div>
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
  const html = useMemo(() => { try { return renderAssetsDrawer(state); } catch { return ''; } }, [state]);
  useEffect(() => {
    if (ref.current && state.assetsDrawerOpen) wireAssetsEvents(ref.current, () => {});
  }, [html, state.assetsDrawerOpen]);
  if (!state.assetsDrawerOpen) return null;
  return <aside ref={ref} dangerouslySetInnerHTML={{ __html: html }} />;
}

export default function AppPage({ goLanding, goAbout }) {
  const state = usePrepStore((s) => s.state);
  const [, setTesterTick] = useState(0);
  const { navigate, toggleMode, toggleAssetsDrawer } = usePrepStore.getState();
  const serious = state.mode === 'serious';
  const isIb = String(state.selectedTrackId || '').startsWith('ib-');
  const lvl = computeLevelInfo(state.dragon.xp, state.dragon.species);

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

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button type="button" className="brand" onClick={() => navigate('dashboard')} aria-label="PrepDragon home" style={{ background: 'none', border: 0, font: 'inherit', color: 'inherit', textAlign: 'left', cursor: 'pointer', padding: 0 }}>
              <img className="brand-mark" src="./assets/brand/prepdragon-logo.png" alt="PrepDragon logo" style={{ objectFit: 'cover', padding: 0 }} />
              <div>
                <div className="brand-title">PrepDragon</div>
                <div className="brand-sub">{serious ? 'Serious Mode' : `Lv ${lvl.level} ${state.dragon.name} · ${state.dragon.xp} XP`}</div>
              </div>
            </button>
            {isTesterModeEnabled() && (
              <button type="button" className="tester-header-badge" title="Open Beta Tester Tools"
                onClick={() => { toggleTesterBar(); setTesterTick((n) => n + 1); }}>BETA</button>
            )}
          </div>
          <nav className="nav-pills" aria-label="Main Navigation">
            {visibleTabs.map(([v, label, icon]) => (
              <button key={v} type="button" aria-current={effectiveView === v ? 'page' : undefined} className={`nav-btn ${effectiveView === v ? 'active' : ''}`} onClick={() => navigate(v)}>
                <img className="ui-icon ui-icon-gamified" src={icon} alt="" aria-hidden="true" />
                <span className="material-symbols-outlined ui-icon-symbol" aria-hidden="true">{TABS.find((t) => t[0] === v)[3]}</span>
                {label}
              </button>
            ))}
            <details className="nav-more-menu">
              <summary className={`nav-btn ${['billing', 'builder', 'league'].includes(view) ? 'active' : ''}`}>More ▾</summary>
              <div className="nav-more-dropdown">
                <button type="button" className="nav-more-item" onClick={goLanding}>Landing Page</button>
                <button type="button" className="nav-more-item" onClick={goAbout}>About Us</button>
                <button type="button" className="nav-more-item" onClick={() => navigate('league')}>League</button>
                <button type="button" className="nav-more-item" onClick={() => navigate('billing')}>Plans &amp; Tracks</button>
                <button type="button" className="nav-more-item" onClick={() => navigate('builder')}>Add Questions</button>
              </div>
            </details>
          </nav>
          <div className="header-actions">
            <button type="button" className={`asset-trigger-btn ${state.assetsDrawerOpen && state.activeAssetTab === 'formulas' ? 'active' : ''}`}
              onClick={() => (state.assetsDrawerOpen && state.activeAssetTab === 'formulas' ? toggleAssetsDrawer(false) : toggleAssetsDrawer(true, 'formulas'))}>Formulas</button>
            <button type="button" className={`asset-trigger-btn ${state.assetsDrawerOpen && state.activeAssetTab !== 'formulas' ? 'active' : ''}`}
              title={isIb ? 'Graphing Calculator (GDC)' : 'Calculator'}
              onClick={() => (state.assetsDrawerOpen && state.activeAssetTab !== 'formulas' ? toggleAssetsDrawer(false) : toggleAssetsDrawer(true, 'calculator'))}>Tools</button>
            <button type="button" className={`exam-mode-toggle ${serious ? 'is-on' : ''}`} role="switch" aria-checked={serious} title="Toggle Serious Exam Mode (Alt+M)" onClick={() => toggleMode()}>
              <span className="exam-toggle-label">{serious ? 'Serious' : 'Dragon'}</span>
              <span className="exam-toggle-track" aria-hidden="true"><span className="exam-toggle-thumb" /></span>
              <span className="exam-toggle-state">{serious ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className={`main-wrap ${state.assetsDrawerOpen ? 'with-drawer' : ''}`}>
        <h1 style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>
          {{ dashboard: 'Overview', learn: 'Learn', sanctuary: 'Sanctuary', exam: 'Exam', stats: 'Stats', league: 'League', billing: 'Plans', builder: 'Question Builder' }[effectiveView] || 'PrepDragon'}
        </h1>
        <div>
          {effectiveView === 'dashboard' && (
            <>
              {!serious && <div style={{ marginBottom: 16 }}><OnboardingWizard /></div>}
              <QotdCard />
              {!serious && <DragonGlance />}
              {!serious && <div style={{ marginTop: 16 }}><DragonStage dragon={state.dragon} mode={state.mode} /></div>}
            </>
          )}
          {effectiveView === 'learn' && <LearnView />}
          {effectiveView === 'sanctuary' && !serious && <SanctuarySection />}
          {effectiveView === 'exam' && <ExamRunner />}
          {effectiveView === 'stats' && <StatsView />}
          {effectiveView === 'league' && <LegacyLeague />}
          {effectiveView === 'billing' && <LegacyMount render={renderBillingView} wire={wireBillingEvents} label="Plans and billing" />}
          {effectiveView === 'builder' && <LegacyMount render={renderBuilderView} wire={wireBuilderEvents} label="Add questions" />}
        </div>
        <AssetsDrawer />
      </main>
      {isTesterModeEnabled() && (
        <LegacyMount emptyOk render={renderTesterBar} wire={(root) => wireTesterBarEvents(root, () => setTesterTick((n) => n + 1))} label="Beta tester tools" />
      )}

      <nav className="mobile-tabbar" style={{ gridTemplateColumns: `repeat(${visibleTabs.length}, 1fr)` }} aria-label="Quick navigation">
        {visibleTabs.map(([v, label, icon, symbol]) => (
          <button key={v} type="button" aria-current={effectiveView === v ? 'page' : undefined} className={`tab-item ${effectiveView === v ? 'active' : ''} ${v === 'learn' ? 'tab-item-learn-pill' : ''}`} onClick={() => navigate(v)}>
            {serious
              ? <span className="material-symbols-outlined tab-item-symbol" aria-hidden="true">{symbol}</span>
              : <img className="tab-item-icon" src={icon} alt="" aria-hidden="true" />}
            <span className="tab-item-label">{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
