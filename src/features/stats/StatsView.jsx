import { useMemo, useState } from 'react';
import usePrepStore from '../../state/usePrepStore.js';
import { BADGE_DEFS, computeDayStreak } from '../../state/store.js';
import { EXAM_TRACKS } from '../../data/curriculum.js';
import { computeStatsSnapshot } from '../../utils/statsAnalytics.js';
import InfoTip from '../../components/InfoTip.jsx';
import SageMascot from '../../components/SageMascot.jsx';

const LEVEL_LABEL = { new: 'Not started', familiar: 'Learning', proficient: 'Confident', mastered: 'Mastered' };
const LEVEL_SEG_BG = {
  new: 'color-mix(in srgb, var(--border) 55%, transparent)',
  familiar: 'color-mix(in srgb, var(--accent) 55%, transparent)',
  proficient: 'var(--accent)',
  mastered: 'var(--success)',
};

function Icon({ d }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}>{d}</svg>
  );
}
const ICON_PLAY = <path d="M7 4.5v15l13-7.5Z" fill="currentColor" stroke="none" />;
const ICON_CLOCK = <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></>;
const ICON_TARGET = <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.2" fill="currentColor" /></>;
const ICON_TROPHY = <><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></>;
const ICON_BOOK = <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4a2 2 0 0 0-2-2H6.5A2.5 2.5 0 0 0 4 4.5Z" /><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" /></>;

function BarChart({ items, unit, gold = false }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="stats-bars" role="img" aria-label={items.map((i) => `${i.label}: ${i.value}${unit}`).join(', ')}>
      {items.map((i) => (
        <div key={i.label} className="stats-bar-col">
          <span className="stats-bar-val">{i.value}{unit}</span>
          <div className={`stats-bar${gold ? ' stats-bar--gold' : ''}`} style={{ height: `${Math.max(4, (i.value / max) * 100)}%` }} />
          <span className="stats-bar-lbl">{i.sub || i.label}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * Statistics tab — full snapshot surface (parity with legacy StatsView):
 * banner themes, readiness/KPIs + CTAs, mastery distribution, badges,
 * 7-band Knowledge & Skills, How-to-Improve recommendations, difficulty
 * accuracy, exam trend + daily activity charts, cross-exam comparison and
 * exam score details. Every number derives from engine state via
 * computeStatsSnapshot — nothing invented.
 */
export default function StatsView() {
  const state = usePrepStore((s) => s.state);
  const [trackFilter, setTrackFilter] = useState(state.selectedTrackId);
  const navigate = usePrepStore((s) => s.navigate);
  const snap = useMemo(() => { try { return computeStatsSnapshot(state); } catch { return null; } }, [state]);
  const earnedBadges = BADGE_DEFS.filter((b) => state.badges.includes(b.id));
  const dayStreak = useMemo(() => { try { return computeDayStreak(state); } catch { return { days: 0 }; } }, [state]);

  if (!snap) return (
    <div className="card">
      <p style={{ marginTop: 0 }}><strong>Statistics could not be loaded.</strong></p>
      <p className="muted-sm">Your progress is safe on this device.</p>
      <button type="button" className="btn btn-sm btn-primary" onClick={() => window.location.reload()}>Retry</button>
    </div>
  );
  const ov = snap.overview;
  const isZeroData = ov.totalSolved === 0 && ov.examsTaken === 0;
  const weakest = [...snap.skills].filter((s) => s.totalAttempts > 0).sort((a, b) => a.accuracyPct - b.accuracyPct)[0];
  const levelCounts = { new: 0, familiar: 0, proficient: 0, mastered: 0 };
  for (const s of snap.skills) levelCounts[s.masteryLevel] = (levelCounts[s.masteryLevel] || 0) + 1;
  const diffs = snap.difficulties;
  const filteredSkills = trackFilter === 'all' ? snap.skills : snap.skills.filter((s) => s.trackId === trackFilter);
  const startSkill = ov.totalSolved === 0 ? snap.skills.find((s) => s.trackId === state.selectedTrackId && s.masteryLevel !== 'mastered') : null;

  return (
    <div className="stats-page">
      {/* Readiness headline + KPIs + CTAs */}
      <article className="card stats-overview-card">
        <div className="stats-overview-top">
          <div>
            <span className="card-tag">Readiness</span>
            <div className="stats-headline">{ov.totalSolved < 3 ? 'No practice data yet' : `${ov.readinessPct}% overall`}</div>
          </div>
          <div className="stats-kpi-grid">
            <div className="stats-kpi"><strong>{ov.examsTaken}</strong><span className="muted-sm">Exams taken</span></div>
            <div className="stats-kpi"><strong>{ov.avgExamPct ?? ov.overallAccuracyPct ?? '—'}{ov.avgExamPct !== null || ov.overallAccuracyPct !== null ? '%' : ''}</strong><span className="muted-sm">{ov.avgExamPct !== null ? 'Avg exam score' : 'Practice accuracy'}</span></div>
            <div className="stats-kpi"><strong>{ov.masteredCount}/{ov.totalSkills}</strong><span className="muted-sm">Skills mastered</span></div>
            <div className="stats-kpi"><strong>{ov.totalSolved}</strong><span className="muted-sm">Questions solved</span></div>
          </div>
        </div>
        {/* Mastery distribution across every skill */}
        <div>
          <div className="stats-segbar" role="img" aria-label={Object.entries(levelCounts).map(([k, v]) => `${LEVEL_LABEL[k]}: ${v}`).join(', ')}>
            {Object.entries(levelCounts).map(([k, v]) => (
              <span key={k} style={{ width: `${ov.totalSkills ? (v / ov.totalSkills) * 100 : 0}%`, background: LEVEL_SEG_BG[k] }} />
            ))}
          </div>
          <div className="mastery-legend" style={{ marginTop: 8, marginBottom: 0 }}>
            {Object.entries(levelCounts).map(([k, v]) => (
              <span key={k} className="mastery-legend-item"><span className={`mastery-swatch mastery-swatch--${k}`} aria-hidden="true" />{LEVEL_LABEL[k]} · {v}</span>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {ov.totalSolved === 0 && startSkill && (
            <button type="button" className="btn btn-sm btn-primary" onClick={() => navigate('learn', { trackId: startSkill.trackId, skillId: startSkill.id })}>
              <Icon d={ICON_PLAY} /> Start first skill →
            </button>
          )}
          {weakest && (
            <button type="button" className="btn btn-sm btn-primary" onClick={() => navigate('learn', { trackId: weakest.trackId, skillId: weakest.id })}>
              <Icon d={ICON_TARGET} /> Practice weakest: {weakest.title} →
            </button>
          )}
          <button type="button" className="btn btn-sm" onClick={() => navigate('exam', { trackId: state.selectedTrackId })}>
            <Icon d={ICON_CLOCK} /> Take an exam
          </button>
          <button type="button" className="btn btn-sm" onClick={() => navigate('league')}><Icon d={ICON_TROPHY} /> League</button>
        </div>
      </article>

      {/* Knowledge & Skills — 7-band rows */}
      <article className="card">
        <div className="section-header" style={{ marginBottom: 12 }}>
          <div>
            <h2 className="h2" style={{ margin: 0 }}>Knowledge and <span style={{ whiteSpace: 'nowrap' }}>Skills <InfoTip text="Skill-by-skill accuracy. Bands 6–7 ≈ Confident/Mastered in Learn." label="About Knowledge and Skills" /></span></h2>
          </div>
        </div>
        <div className="stats-track-chips" role="group" aria-label="Filter skills by track">
          <button type="button" className={`btn btn-sm${trackFilter === 'all' ? ' btn-primary' : ''}`} aria-pressed={trackFilter === 'all'} onClick={() => setTrackFilter('all')}>All tracks</button>
          {EXAM_TRACKS.map((t) => (
            <button key={t.id} type="button" className={`btn btn-sm${trackFilter === t.id ? ' btn-primary' : ''}`} aria-pressed={trackFilter === t.id} onClick={() => setTrackFilter(t.id)}>{t.shortName || t.name}</button>
          ))}
        </div>
        {startSkill && (
          <div className="stats-start-card">
            <div className="mascot-banner mascot-banner--center">
              {state.mode !== 'serious' && <SageMascot pose="think" className="mascot-hero" />}
              <div>
                <strong>Nothing here yet.</strong>
                <div className="muted-sm" style={{ marginTop: 2 }}>Start with {startSkill.title}.</div>
              </div>
            </div>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => navigate('learn', { trackId: startSkill.trackId, skillId: startSkill.id })}>Start first skill →</button>
          </div>
        )}
        <details className="visual-collapse">
          <summary>Skill breakdown ({filteredSkills.length})</summary>
          <div className="stats2-skill-list stats-skills-scroll">
            {filteredSkills.map((sk) => (
              <div key={sk.id} className="stats2-skill-row">
                <div className="stats2-skill-main">
                  <div className="stats2-skill-head">
                    <strong className="stats2-skill-title">{sk.title}</strong>
                    {sk.totalAttempts >= 3 && <span className="tool-pill">{sk.accuracyPct}%</span>}
                  </div>
                  <div className="cb-seg-bar stats2-seg" role="img" aria-label={`Band ${sk.band} of 7 (${sk.bandLabel})`}>
                    {[1, 2, 3, 4, 5, 6, 7].map((n) => <span key={`${sk.id}-seg-${n}`} className={`cb-seg ${n <= sk.band ? `on ${sk.tier}` : ''}`} />)}
                  </div>
                </div>
                <button type="button" className="btn btn-sm btn-primary stats2-practice" onClick={() => navigate('learn', { trackId: sk.trackId, skillId: sk.id })}>
                  <Icon d={ICON_PLAY} /> Practice
                </button>
              </div>
            ))}
          </div>
        </details>
      </article>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* How to Improve */}
        <article className="card">
          <div className="section-header" style={{ marginBottom: 12 }}>
            <div>
              <h2 className="h2" style={{ margin: 0 }}>How to <span style={{ whiteSpace: 'nowrap' }}>Improve <InfoTip text="Highest-impact next steps based on your scores." label="About How to Improve" /></span></h2>
            </div>
          </div>
          {snap.recommendations.length === 0 ? (
            <div>
              <p style={{ marginTop: 0 }}><strong>All tracked topics look strong. Try another mock exam.</strong></p>
              <button type="button" className="btn btn-sm btn-primary" title="Run another timed simulation or add custom questions to push further." onClick={() => navigate('exam', { trackId: state.selectedTrackId })}>Start an exam →</button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {snap.recommendations.map((rec) => (
                <div key={rec.title} className="stats-rec-card" title={rec.detail}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="chip">{rec.priority}</span>
                    <button type="button" className="btn btn-sm btn-primary" onClick={() => navigate(rec.nav, { trackId: rec.trackId, skillId: rec.skillId })}>
                      <Icon d={rec.nav === 'exam' ? ICON_CLOCK : ICON_PLAY} /> {rec.actionLabel}
                    </button>
                  </div>
                  <div style={{ fontWeight: 700, marginTop: 6 }}>{rec.title}</div>
                  {rec.detail && (
                    <details className="visual-collapse-inline">
                      <summary>Why</summary>
                      <p className="muted-sm" style={{ margin: '4px 0 0' }}>{rec.detail}</p>
                    </details>
                  )}
                </div>
              ))}
            </div>
          )}
        </article>

        {!isZeroData && (<>
        {/* Accuracy by difficulty */}
        <article className="card">
          <h2 className="h3" style={{ marginTop: 0 }}>Accuracy by Difficulty (Exams)</h2>
          {['Easy', 'Medium', 'Hard'].every((k) => diffs[k].total === 0) ? (
            <div>
              <button type="button" className="btn btn-sm btn-primary" title="Complete a timed exam to see Easy / Medium / Hard accuracy." onClick={() => navigate('exam', { trackId: state.selectedTrackId })}>Start your first exam →</button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {['Easy', 'Medium', 'Hard'].map((level) => {
                const d = diffs[level];
                return (
                  <div key={level}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 4 }}>
                      <span>{level}</span>
                      <span className="mono">{d.total > 0 ? `${d.correct}/${d.total} (${d.pct}%)` : 'No items'}</span>
                    </div>
                    <div className="progress-track" role="progressbar" aria-label={`${level} accuracy`} aria-valuemin="0" aria-valuemax="100" aria-valuenow={d.pct ?? 0}>
                      <div className="progress-fill" style={{ width: `${d.total > 0 ? d.pct : 0}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <h3 style={{ margin: '18px 0 8px' }}>Badges</h3>
          <p className="muted-sm" style={{ marginTop: 0 }}>{earnedBadges.length}/{BADGE_DEFS.length} earned</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {BADGE_DEFS.map((b) => (
              <span key={b.id} className="tool-pill" title={b.desc.split('.')[0]} style={{ opacity: state.badges.includes(b.id) ? 1 : 0.45 }}>
                {b.title}{state.badges.includes(b.id) ? ' ✓' : ''}
              </span>
            ))}
          </div>
        </article>
        </>)}
      </div>

      {!isZeroData && (<>
      {/* Trends */}
      <div className="grid-2">
        <article className="card">
          <div className="section-header" style={{ marginBottom: 10 }}>
            <div>
              <h2 className="h2" style={{ margin: 0 }}>Score Trend Across <span style={{ whiteSpace: 'nowrap' }}>Exams <InfoTip text="Percentage score trajectory over timed simulations." label="About Score Trend" /></span></h2>
            </div>
            {ov.examDeltaPct !== null && <span className={`chip ${ov.examDeltaPct >= 0 ? 'chip-mastered' : ''}`}>{ov.examDeltaPct >= 0 ? '+' : ''}{ov.examDeltaPct}%</span>}
          </div>
          {snap.examTrend.length === 0 ? (
            <div>
              <button type="button" className="btn btn-sm btn-primary" title="Your trend line appears here after your first simulation." onClick={() => navigate('exam', { trackId: state.selectedTrackId })}>Start your first exam →</button>
            </div>
          ) : (
            <BarChart items={snap.examTrend.map((e) => ({ label: `${e.trackName} ${e.dateLabel}`, sub: e.dateLabel || e.trackName, value: Math.max(0, Math.min(100, Math.round(e.pct || 0))) }))} unit="%" />
          )}
        </article>

        <article className="card">
          <div className="section-header" style={{ marginBottom: 10 }}>
            <div>
              <h2 className="h2" style={{ margin: 0 }}>General Growth and <span style={{ whiteSpace: 'nowrap' }}>Activity <InfoTip text="Questions solved per active day (last 10)." label="About General Growth" /></span></h2>
            </div>
            <span className="chip">{ov.totalSolved} Solved</span>
          </div>
          {snap.dailyGrowth.length === 0 ? (
            <div>
              <button type="button" className="btn btn-sm btn-primary" title="Your daily rhythm charts here after you solve a few questions." onClick={() => navigate('learn', { trackId: state.selectedTrackId, skillId: state.activeSkillId })}>Solve a question →</button>
            </div>
          ) : (
            <BarChart gold items={snap.dailyGrowth.map((d) => ({ label: d.label, sub: d.label, value: d.solved }))} unit="" />
          )}
        </article>
      </div>

      {/* Cross-exam comparison */}
      <article className="card">
        <div className="section-header" style={{ marginBottom: 12 }}>
          <div>
            <h2 className="h2" style={{ margin: 0 }}>Cross-Exam <span style={{ whiteSpace: 'nowrap' }}>Comparison <InfoTip text="Compare mastery, practice accuracy, and exam growth across all tracks." label="About Cross-Exam Comparison" /></span></h2>
          </div>
        </div>
        <details className="stats-disclosure"><summary>Show comparison table</summary>
        <div style={{ overflowX: 'auto' }}>
          <table className="stats-table">
            <thead>
              <tr><th>Track</th><th>Board</th><th>Mastery</th><th>Practice Acc</th><th>Exams</th><th>Avg Score</th><th>Growth</th><th /></tr>
            </thead>
            <tbody>
              {snap.trackSummaries.map((ts) => (
                <tr key={ts.id}>
                  <td><span className="stats-track-dot" style={{ background: ts.color }} /><strong>{ts.shortName}</strong></td>
                  <td><span className="chip">{ts.provider}</span></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 110 }}>
                      <div className="progress-track" style={{ flex: 1, height: 7 }}><div className="progress-fill" style={{ width: `${ts.masteryPct}%`, background: ts.color }} /></div>
                      <span className="small mono">{ts.masteredCount}/{ts.totalSkills}</span>
                    </div>
                  </td>
                  <td className="mono">{ts.practiceAccuracyPct !== null ? `${ts.practiceAccuracyPct}%` : '—'}</td>
                  <td className="mono">{ts.examsTaken}</td>
                  <td className="mono">{ts.avgExamPct !== null ? `${ts.avgExamPct}%` : '—'}</td>
                  <td className="mono">{ts.examDeltaPct !== null ? `${ts.examDeltaPct >= 0 ? '+' : ''}${ts.examDeltaPct}%` : '—'}</td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button type="button" className="btn btn-sm btn-primary" onClick={() => navigate('exam', { trackId: ts.id })}><Icon d={ICON_CLOCK} /> Exam</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </details>
      </article>

      {/* Exam score details */}
      <article className="card">
        <div className="section-header" style={{ marginBottom: 12 }}>
          <div>
            <h2 className="h2" style={{ margin: 0 }}>Exam Score <span style={{ whiteSpace: 'nowrap' }}>Details <InfoTip text="Your most recent timed simulations." label="About Exam Score Details" /></span></h2>
          </div>
          <button type="button" className="btn btn-sm" onClick={() => navigate('exam', { trackId: state.selectedTrackId })}><Icon d={ICON_BOOK} /> New exam</button>
        </div>
        {snap.examsNewest.length === 0 ? (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span className="muted-sm">No timed exams recorded yet.</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => navigate('exam', { trackId: state.selectedTrackId })}>Start Exam →</button>
          </div>
        ) : (
          <details className="stats-disclosure"><summary>Show recent exams ({snap.examsNewest.length})</summary>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
            {snap.examsNewest.slice(0, 5).map((ex, i) => (
              <div key={`${ex.dateLabel}-${ex.trackName}-${i}`} className="stats-exam-item">
                <div className="stats-exam-row" style={{ cursor: 'default' }}>
                  <span><strong>{ex.trackName}</strong> <span className="muted-sm">· {ex.dateLabel || ''}</span></span>
                  <span className="mono"><strong>{ex.netScore}</strong>/{ex.maxScore}{ex.ibGrade ? ` · Band ${ex.ibGrade}` : ''}</span>
                </div>
                <div className="stats-exam-detail muted-sm">
                  {ex.correctCount ?? 0} correct · {ex.wrongCount ?? 0} wrong · {ex.skippedCount ?? 0} skipped{ex.durationText ? ` · ${ex.durationText}` : ''}
                  {ex.items?.length ? (
                    <div className="cb-split-bar" style={{ marginTop: 8 }} role="img" aria-label={`${ex.correctCount ?? 0} correct, ${ex.wrongCount ?? 0} wrong, ${ex.skippedCount ?? 0} skipped`}>
                      <span className="cb-split-c" style={{ width: `${((ex.correctCount || 0) / Math.max(1, ex.items.length)) * 100}%` }} />
                      <span className="cb-split-w" style={{ width: `${((ex.wrongCount || 0) / Math.max(1, ex.items.length)) * 100}%` }} />
                      <span className="cb-split-s" style={{ width: `${((ex.skippedCount || 0) / Math.max(1, ex.items.length)) * 100}%` }} />
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
          </details>
        )}
      </article>

      {/* Share diagnostic with a tutor */}
      <article className="card">
        <span className="card-tag">Share with your tutor</span>
        <h2 className="h2" style={{ margin: '0 0 6px' }}>Send this snapshot to your <span style={{ whiteSpace: 'nowrap' }}>tutor <InfoTip text="Readiness, weakest topics, badges, and recent exams — copy it or email it so lesson time goes straight to the gaps." label="About sending to your tutor" /></span></h2>
        <DiagnosticExport state={state} snap={snap} />
      </article>
      </>)}
    </div>
  );
}

function DiagnosticExport({ state, snap }) {
  const [status, setStatus] = useState('');
  const weakest3 = [...snap.skills].filter((s) => s.totalAttempts > 0).sort((a, b) => a.accuracyPct - b.accuracyPct).slice(0, 3);
  const summary = [
    `PrepDragon diagnostic — ${new Date().toLocaleDateString()}`,
    `Readiness: ${snap.overview.readinessPct}% · Exams: ${snap.overview.examsTaken} · Skills mastered: ${snap.overview.masteredCount}/${snap.overview.totalSkills}`,
    `Weakest topics: ${weakest3.length ? weakest3.map((s) => `${s.title} (${s.accuracyPct}%, ${s.masteryLevel})`).join('; ') : 'none attempted yet'}`,
    `Badges: ${state.badges.length} earned`,
    `Recent exams: ${snap.examsNewest.slice(0, 3).map((ex) => `${ex.trackName} ${ex.netScore}/${ex.maxScore}`).join('; ') || 'none yet'}`,
  ].join('\n');
  const copy = async () => {
    try { await navigator.clipboard.writeText(summary); setStatus('Copied. Paste it anywhere.'); }
    catch { setStatus('Copy blocked — use Email to tutor instead.'); }
  };
  return (
    <div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-sm btn-primary" onClick={copy}>Copy diagnostic summary</button>
        <a className="btn btn-sm" href={`mailto:tutoring@prepdragon.app?subject=${encodeURIComponent('PrepDragon diagnostic')}&body=${encodeURIComponent(summary)}`}>
          Email to tutor →
        </a>
      </div>
      {status && <p className="muted-sm" role="status" style={{ marginTop: 8 }}>{status}</p>}
    </div>
  );
}
