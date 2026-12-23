import { useEffect, useMemo, useRef, useState } from 'react';
import { EXAM_TRACKS, getTrackById } from '../../data/curriculum.js';
import { useTrackQuestions } from '../../data/questionLoader.js';
import MathText from '../../components/MathText.jsx';
import MathQuestionCard from './MathQuestionCard.jsx';
import SageMascot from '../../components/SageMascot.jsx';
import usePrepStore from '../../state/usePrepStore.js';
import { shuffleOptions } from '../../utils/shuffleOptions.js';
import { isSprCorrect } from '../../utils/sprGrade.js';
import { playSfx } from '../../utils/soundEngine.js';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const AUTOSAVE_KEY = 'prepdragon_exam_autosave_v1';

/**
 * Serious Exam Mode runner (distilled): pre-exam brief → one question per screen
 * with a navigator and sticky timer/answered-count → confirmation with skipped
 * counts and −0.25 exposure → result breakdown. Answers autosave to
 * localStorage so a refresh or app-switch never destroys a timed exam.
 */
export default function ExamRunner({ autoFlash = false, onConsumedAutoFlash } = {}) {
  const state = usePrepStore((s) => s.state);
  const completeExam = usePrepStore((s) => s.completeExam);
  const setMode = usePrepStore((s) => s.setMode);
  const navigate = usePrepStore((s) => s.navigate);
  const toggleAssetsDrawer = usePrepStore((s) => s.toggleAssetsDrawer);
  const setExamCalcLocked = usePrepStore((s) => s.setExamCalcLocked);
  const setExamInProgress = usePrepStore((s) => s.setExamInProgress);
  const [trackId, setTrackId] = useState(state.selectedTrackId);
  const [sectionMode, setSectionMode] = useState('all'); // 'all' | sectionId
  const [phase, setPhase] = useState('brief'); // brief | exam | confirm | leaveconfirm | result
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState({});
  const [finished, setFinished] = useState(null);
  const [announce, setAnnounce] = useState('');
  const [navOpen, setNavOpen] = useState(() => (typeof window === 'undefined' ? true : window.matchMedia('(min-width: 641px)').matches));
  const [flash, setFlash] = useState(null); // { idx, left, done, correct }
  const allQs = useTrackQuestions(trackId, state.customQuestions);
  const flashQs = useMemo(() => allQs.filter((q) => q.trackId === trackId).slice(0, 5), [allQs, trackId]);
  useEffect(() => {
    if (!autoFlash || flashQs.length === 0) return;
    setFlash({ idx: 0, left: 300, done: false, correct: 0 });
    setPhase('flash');
    onConsumedAutoFlash?.();
  }, [autoFlash, flashQs.length, onConsumedAutoFlash]);
  useEffect(() => {
    if (phase !== 'flash' || !flash || flash.done) return undefined;
    const t = setInterval(() => setFlash((f) => (f.left <= 1 ? { ...f, left: 0, done: true } : { ...f, left: f.left - 1 })), 1000);
    return () => clearInterval(t);
  }, [phase, flash?.done]); // eslint-disable-line react-hooks/exhaustive-deps
  const [savedExam, setSavedExam] = useState(() => {
    try { return JSON.parse(localStorage.getItem(AUTOSAVE_KEY) || 'null'); } catch { return null; }
  });

  const track = getTrackById(trackId);
  // Full-section exams (F23): sections in curriculum order, real bank counts per
  // section (legacy ExamSimulator precedent — no forced repeats). Sections whose
  // question sets are still growing contribute 0 and are labelled as such.
  const sectionCounts = useMemo(() => (track?.examSections || []).map((s) => ({
    ...s,
    available: allQs.filter((q) => q.trackId === trackId && q.sectionId === s.id).length,
  })), [track, trackId, allQs]);
  const questions = useMemo(() => {
    const sections = sectionMode === 'all' ? (track?.examSections || []) : (track?.examSections || []).filter((s) => s.id === sectionMode);
    return sections.flatMap((s) => allQs
      .filter((q) => q.trackId === trackId && q.sectionId === s.id)
      .slice(0, s.questions || 25)
      .map((q) => ({ ...q, sectionName: s.name, sectionCalc: s.calculator })));
  }, [track, trackId, sectionMode, allQs]);
  // Seeded per-question option shuffle (bank is index-0 biased). Answers are
  // stored as DISPLAY indices; grading maps through the same deterministic
  // shuffle, so autosave/resume stays consistent.
  const displayCorrect = useMemo(() => {
    const m = new Map();
    questions.forEach((q) => {
      if (q.type !== 'spr') m.set(q.id, shuffleOptions(q.options, q.correctIndex, q.id));
    });
    return m;
  }, [questions]);
  const budget = questions.reduce((sum, q) => sum + (q.estSeconds || 60), 0);
  const [left, setLeft] = useState(budget);
  const warnedRef = useRef(new Set());
  const answeredCount = Object.keys(answers).length;
  const skippedCount = questions.length - answeredCount;
  const isTolc = trackId.startsWith('tolc');

  useEffect(() => { setLeft(budget); }, [budget]);

  // Timer + warnings (5:00 / 1:00) + auto-submit at zero.
  // F1: clock keeps running through confirm/leave dialogs — no free thinking time.
  useEffect(() => {
    if (!['exam', 'confirm', 'leaveconfirm'].includes(phase)) return undefined;
    const t = setInterval(() => setLeft((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(t);
  }, [phase]);
  const [toast, setToast] = useState('');
  useEffect(() => {
    if (!['exam', 'confirm', 'leaveconfirm'].includes(phase)) return;
    for (const mark of [300, 60]) {
      if (left === mark && !warnedRef.current.has(mark)) {
        warnedRef.current.add(mark);
        const msg = mark === 300 ? '5 minutes remaining.' : '1 minute remaining.';
        setAnnounce(msg);
        setToast(msg); // F7: visible for sighted users too
      }
    }
    if (left === 0) finish(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, phase]);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  // Autosave in-progress exam.
  useEffect(() => {
    if (phase !== 'exam' && phase !== 'confirm' && phase !== 'leaveconfirm') return;
    try { localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({ trackId, sectionMode, answers, flagged, qIndex, left, savedAt: Date.now() })); } catch { /* full/blocked */ }
  }, [phase, trackId, sectionMode, answers, flagged, qIndex, left]);

  // Calculator lock follows the current section (F2): the header Tools drawer
  // reads examCalcLocked and disables its calculator in no-calculator sections.
  useEffect(() => {
    const inExam = phase === 'exam' || phase === 'confirm' || phase === 'leaveconfirm';
    setExamCalcLocked(inExam && !questions[qIndex]?.sectionCalc);
  }, [phase, qIndex, questions, setExamCalcLocked]);
  useEffect(() => () => setExamCalcLocked(false), [setExamCalcLocked]);
  // Header chrome reads examInProgress to lock the mode toggle mid-exam (F10).
  useEffect(() => {
    setExamInProgress(phase === 'exam' || phase === 'confirm' || phase === 'leaveconfirm');
  }, [phase, setExamInProgress]);
  useEffect(() => () => setExamInProgress(false), [setExamInProgress]);

  const clearAutosave = () => { try { localStorage.removeItem(AUTOSAVE_KEY); } catch { /* noop */ } setSavedExam(null); };
  const start = (resume = null) => {
    if (resume?.sectionMode) setSectionMode(resume.sectionMode);
    setAnswers(resume?.answers || {});
    setFlagged(resume?.flagged || {});
    setQIndex(resume?.qIndex || 0);
    setLeft(resume?.left ?? budget);
    setFinished(null);
    warnedRef.current = new Set();
    setPhase('exam');
  };
  const abandon = () => { clearAutosave(); setAnswers({}); setFlagged({}); setQIndex(0); setLeft(budget); setPhase('brief'); };

  const finish = (timedOut = false) => {
    const wrongPenalty = isTolc ? 0.25 : 0;
    const items = questions.map((q, i) => {
      const rawAns = answers[i];
      const isBlank = rawAns === undefined || (typeof rawAns === 'string' && !rawAns.trim());
      if (isBlank) return { skillId: q.skillId, difficulty: q.difficulty, status: 'skipped' };
      const ok = q.type === 'spr'
        ? isSprCorrect(rawAns, q.answers, q.tolerance)
        : rawAns === (displayCorrect.get(q.id)?.correctIndex ?? q.correctIndex);
      return { skillId: q.skillId, difficulty: q.difficulty, status: ok ? 'correct' : 'wrong' };
    });
    const correctCount = items.filter((i) => i.status === 'correct').length;
    const wrongCount = items.filter((i) => i.status === 'wrong').length;
    const skipped = items.length - correctCount - wrongCount;
    const netScore = Number((correctCount - wrongCount * wrongPenalty).toFixed(2));
    const elapsedSec = Math.max(0, budget - left);
    const pct = questions.length ? netScore / questions.length : 0;
    const summary = {
      trackId, trackName: track?.shortName || trackId, totalQuestions: questions.length,
      maxScore: questions.length, netScore, correctCount, wrongCount, skippedCount: skipped,
      attemptedAccuracy: correctCount + wrongCount ? correctCount / (correctCount + wrongCount) : 0,
      ibGrade: trackId.startsWith('ib') ? (pct >= 0.85 ? 7 : pct >= 0.72 ? 6 : pct >= 0.6 ? 5 : pct >= 0.48 ? 4 : pct >= 0.35 ? 3 : pct >= 0.22 ? 2 : 1) : undefined,
      durationText: `${String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:${String(elapsedSec % 60).padStart(2, '0')}`,
      elapsedSec, timestamp: Date.now(), dateLabel: new Date().toLocaleDateString(), items,
      strategyNote: timedOut
        ? "Time ran out — next time, move on after ~90 seconds on a stuck question."
        : correctCount + wrongCount === 0
          ? 'No questions were answered — next time, answer confident items first and skip only uncertain guesses.'
          : correctCount === 0
            ? 'No correct answers yet — review worked steps in Learn before retaking.'
            : wrongCount > 0 && isTolc
              ? 'Review the −0.25 items in Learn: guess only when you can eliminate options.'
              : 'Skipped questions protected your score.',
    };
    completeExam(summary);
    playSfx('complete');
    clearAutosave();
    setFlagged({});
    setFinished({ ...summary, timedOut });
    setPhase('result');
  };

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  // F7/F12: focus the question on navigation; banner when the section changes.
  // (Confirm/leave panels use native <dialog showModal>: focus trap + Esc built in.)
  const questionRef = useRef(null);
  const prevSectionRef = useRef(null);
  const [sectionBanner, setSectionBanner] = useState('');
  useEffect(() => {
    if (!['exam', 'confirm', 'leaveconfirm'].includes(phase)) return;
    questionRef.current?.focus({ preventScroll: true });
    const sn = questions[qIndex]?.sectionName;
    if (prevSectionRef.current && sn && prevSectionRef.current !== sn) {
      setSectionBanner(sn);
      const t = setTimeout(() => setSectionBanner(''), 4000);
      prevSectionRef.current = sn;
      return () => clearTimeout(t);
    }
    prevSectionRef.current = sn;
    return undefined;
  }, [qIndex, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keyboard: A–F to answer the current question (F24).
  useEffect(() => {
    if (phase !== 'exam') return undefined;
    const onKey = (e) => {
      if (e.target?.tagName === 'INPUT' || e.target?.tagName === 'SELECT' || e.target?.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') { setQIndex((i) => Math.min(questions.length - 1, i + 1)); return; }
      if (e.key === 'ArrowLeft') { setQIndex((i) => Math.max(0, i - 1)); return; }
      const k = e.key.toUpperCase();
      if (k.length === 1 && k >= 'A' && k <= 'F') {
        const idx = k.charCodeAt(0) - 65;
        const cur = questions[qIndex];
        if (cur && cur.type !== 'spr' && idx < (cur.options?.length || 0)) setAnswers((a) => ({ ...a, [qIndex]: idx }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, qIndex, questions]);
  const firstSkipped = questions.findIndex((_, i) => answers[i] === undefined);
  const firstFlagged = questions.findIndex((_, i) => flagged[i]);
  const flaggedCount = Object.values(flagged).filter(Boolean).length;

  if (phase === 'flash' && flash) {
    const fq = flashQs[flash.idx];
    return (
      <div>
        <p className="muted-sm">
          <strong>Flash practice</strong> · {track?.shortName} · ⏱ {fmt(flash.left)} · Question {Math.min(flash.idx + 1, flashQs.length)} of {flashQs.length}
        </p>
        {flash.done || !fq ? (
          <article className="card" style={{ textAlign: 'center' }}>
            <div className="mascot-banner mascot-banner--center">
              {state.mode !== 'serious' && (
                <SageMascot pose={flash.correct >= Math.ceil(flashQs.length * 0.6) ? 'cheer' : 'oops'} className="mascot-hero" />
              )}
              <div style={{ minWidth: 0 }}>
                <span className="card-tag">Flash complete</span>
                <h2 style={{ margin: '4px 0 0' }}>{flash.correct}/{flashQs.length} correct</h2>
              </div>
            </div>
            <button type="button" className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={() => setPhase('brief')}>Back to exam brief</button>
          </article>
        ) : (
          <MathQuestionCard key={fq.id} question={fq} skillTitle={fq.sectionName}
            onAnswered={(c) => { if (c) setFlash((f) => ({ ...f, correct: f.correct + 1 })); }}
            onNext={() => { if (flash.left <= 0) return; setFlash((f) => (f.idx + 1 >= flashQs.length ? { ...f, done: true } : { ...f, idx: f.idx + 1 })); }} />
        )}
        <button type="button" className="btn btn-sm" style={{ marginTop: 10 }} onClick={() => setPhase('brief')}>Stop flash</button>
      </div>
    );
  }

  if (phase === 'brief') {
    return (
      <article className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="card-tag">{state.mode === 'serious' ? 'Serious Exam Mode' : 'Timed Exam Simulation'}</span>
        </div>
        <h2 style={{ marginTop: 8 }}>Before the timer starts</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <label className="muted-sm">Track{' '}
            <select className="lp-select" value={trackId} onChange={(e) => { setTrackId(e.target.value); setSectionMode('all'); }}>
              {EXAM_TRACKS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </label>
          <label className="muted-sm">Sections{' '}
            <select className="lp-select" value={sectionMode} onChange={(e) => setSectionMode(e.target.value)}>
              <option value="all">Full exam — all sections ({questions.length} Qs)</option>
              {sectionCounts.map((s) => (
                <option key={s.id} value={s.id} disabled={s.available === 0}>{s.name} ({s.available} / {s.questions})</option>
              ))}
            </select>
          </label>
        </div>
        <div className="exam-rule-chips" aria-label="Scoring rules">
          <span className="tool-pill" title="Correct answer">+1 Hit</span>
          <span className="tool-pill" title={isTolc ? 'Wrong answer on TOLC tracks' : 'Wrong answer'}>{isTolc ? '−0.25 Miss' : '0 Miss'}</span>
          <span className="tool-pill" title="Skipped question">0 Skip</span>
          <span className="tool-pill" title="Calculator availability depends on the section">{sectionMode === 'all' ? 'Calc varies' : (sectionCounts.find((s) => s.id === sectionMode)?.calculator ? 'Calculator ok' : 'No Calc')}</span>
        </div>
        {savedExam && savedExam.trackId === trackId && (
          <p className="muted-sm" style={{ marginTop: 10 }}>
            Unfinished exam saved ({Object.keys(savedExam.answers || {}).length} answered{savedExam.left != null ? ` · ${fmt(savedExam.left)} left` : ''}).{' '}
            <button type="button" className="btn btn-sm" title="Timer paused while away" onClick={() => start(savedExam)}>Resume</button>{' '}
            <button type="button" className="btn btn-sm" onClick={abandon}>Discard</button>
          </p>
        )}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          <button type="button" className="btn btn-primary" onClick={() => start()}>Start exam →</button>
          <button type="button" className="btn" disabled={flashQs.length === 0} onClick={() => { setFlash({ idx: 0, left: 300, done: false, correct: 0 }); setPhase('flash'); }}>
            5-minute Flash practice ({flashQs.length} Qs)
          </button>
        </div>
        <details className="exam-brief-details" style={{ marginTop: 12 }}>
          <summary>Sections &amp; rules ({questions.length} Qs · ~{Math.max(1, Math.round(budget / 60))} min)</summary>
          <ul className="clean-list" style={{ marginTop: 6 }}>
            {sectionCounts.map((s) => (
              <li key={s.id}>{s.name}: <strong>{s.available}</strong>{s.available > s.questions ? ' questions available (incl. extras)' : ` of ${s.questions} official questions available`} · {s.calculator ? 'calculator allowed' : 'no calculator'}</li>
            ))}
            <li>Calculator locks in no-calculator sections. Formulas stay available.</li>
            <li>Autosaves on this device — a refresh won’t lose your exam.</li>
          </ul>
        </details>
      </article>
    );
  }

  if (phase === 'result' && finished) {
    const total = Math.max(1, finished.totalQuestions);
    const bar = (label, n, color) => (
      <div className="progress-row" key={label}>
        <div className="progress-meta"><span>{label}</span><strong>{n}</strong></div>
        <div className="progress-track"><div className="progress-fill" style={{ width: `${(n / total) * 100}%`, background: color }} /></div>
      </div>
    );
    const pct = finished.maxScore ? Math.round((Math.max(0, finished.netScore) / finished.maxScore) * 100) : 0;
    const resultPose = finished.timedOut || pct < 45 ? 'oops' : pct >= 70 ? 'cheer' : 'idle';
    return (
      <article className="card">
        <div className="mascot-banner mascot-banner--center" style={{ marginBottom: 12 }}>
          {state.mode !== 'serious' && (
            <SageMascot pose={resultPose} className="mascot-hero" />
          )}
          <div style={{ minWidth: 0 }}>
            <span className="card-tag">Result · {finished.trackName}{finished.timedOut ? ' · time expired' : ''}</span>
            <h2 style={{ margin: '2px 0 0', fontSize: '2rem' }}>{finished.netScore} <span className="muted-sm">/ {finished.maxScore}</span></h2>
          </div>
        </div>
        {finished.ibGrade && finished.totalQuestions >= 10
          ? <p className="muted-sm" title={`Provisional estimate from this ${finished.totalQuestions}-question set.`}>Estimated IB band {finished.ibGrade}/7</p>
          : <p className="muted-sm" title="Complete a full section (10+ questions) for a band estimate.">Score {pct}% on this set</p>}
        {bar('Correct', finished.correctCount, 'var(--success)')}
        {bar('Wrong', finished.wrongCount, 'var(--danger)')}
        {bar('Skipped', finished.skippedCount, 'var(--accent)')}
        <p className="muted-sm">{finished.strategyNote}</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-sm" onClick={() => navigate('learn', { trackId })}>Review in Learn</button>
          <button type="button" className="btn btn-sm" title="Results saved to your Stats." onClick={() => navigate('stats')}>View stats</button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => { setPhase('brief'); setAnswers({}); setFinished(null); }}>Retake</button>
        </div>
      </article>
    );
  }

  const q = questions[qIndex];
  if (!q) return <p className="muted-sm">No questions for this track yet.</p>;

  return (
    <div>
      <div aria-live="polite" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden' }}>{announce}</div>
      {toast && (
        <p role="status" style={{ background: 'var(--bg-card)', border: '1px solid var(--accent)', borderRadius: 10, padding: '8px 12px', fontWeight: 700 }}>
          ⏱ {toast}
        </p>
      )}
      {sectionBanner && (
        <p role="status" style={{ background: 'var(--accent-soft)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 12px', fontWeight: 700 }}>
          Section: {sectionBanner}{questions[qIndex]?.sectionCalc ? ' · calculator allowed' : ' · no calculator in this section'}
        </p>
      )}
      {/* Sticky exam header: timer + progress */}
      <div className="exam-sticky-head" style={{ position: 'sticky', top: 'calc(env(safe-area-inset-top, 0px) + 68px)', zIndex: 5, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <strong>{track?.shortName}</strong>
        {state.mode === 'serious' && <span className="chip">Serious Exam Mode — timed</span>}
        <span className="muted-sm exam-sticky-progress">{q.sectionName} · Question {qIndex + 1} of {questions.length} · {answeredCount}/{questions.length} answered</span>
        <span className="muted-sm exam-sticky-progress-compact">Q{qIndex + 1}/{questions.length} · {q.sectionName.replace(/\s*\(\d+ Qs\)/, '')}{q.sectionCalc ? '' : ' · No Calc'}</span>
        <span aria-label={`${Math.floor(left / 60)} minutes ${left % 60} seconds remaining`} style={{ fontWeight: 800, color: left < 60 ? 'var(--danger)' : 'inherit', fontFamily: 'var(--font-mono)' }}>⏱ {fmt(left)}</span>
      </div>

      <article className="card" style={{ marginBottom: 12 }}>
        <div ref={questionRef} tabIndex={-1} style={{ outline: 'none' }}>
          <p style={{ fontSize: '1.05rem' }}><strong style={{ marginRight: 8 }}>Q{qIndex + 1}.</strong><MathText>{q.prompt}</MathText></p>
        </div>
        {q.type === 'spr' ? (
          <div className="spr-box">
            <input
              type="text"
              inputMode="decimal"
              autoComplete="off"
              spellCheck={false}
              className="spr-input"
              placeholder="Type your answer (e.g. 42, -3.5, 3/4)"
              aria-label={`Answer for question ${qIndex + 1}`}
              value={typeof answers[qIndex] === 'string' ? answers[qIndex] : ''}
              onChange={(e) => {
                const val = e.target.value;
                setAnswers((a) => {
                  const next = { ...a };
                  if (!val.trim()) delete next[qIndex];
                  else next[qIndex] = val;
                  return next;
                });
              }}
            />
            <p className="muted-sm" style={{ margin: '6px 0 0' }}>Enter a number or fraction (no spaces needed).</p>
          </div>
        ) : (
          <div className="exam-options" style={{ marginTop: 10 }} title="Taps record instantly — tap another option to change your answer.">
            {(displayCorrect.get(q.id)?.options || q.options).map((opt, oi) => (
              <button key={opt} type="button" className={`opt-chip ${answers[qIndex] === oi ? 'selected' : ''}`}
                aria-pressed={answers[qIndex] === oi} aria-keyshortcuts={LETTERS[oi]}
                onClick={() => setAnswers((a) => ({ ...a, [qIndex]: oi }))}>
                <span className="opt-letter" aria-hidden="true">{LETTERS[oi]}</span>
                <MathText>{opt}</MathText>
              </button>
            ))}
          </div>
        )}
      </article>

      {/* Question navigator, grouped by section — outside the question card */}
      <nav style={{ marginTop: 4, marginBottom: 12 }} aria-label="Question navigator">
        <details className="exam-nav-details" open={navOpen} onToggle={(e) => setNavOpen(e.currentTarget.open)}>
          <summary>Questions · {answeredCount}/{questions.length} answered</summary>
          <p className="muted-sm" style={{ margin: '8px 0' }}>✓ answered · orange = current · ⚑ flagged · A–F answer · ←/→ move</p>
          <form
            className="exam-jump"
            onSubmit={(e) => {
              e.preventDefault();
              const v = Number(new FormData(e.currentTarget).get('jump'));
              if (!Number.isFinite(v)) return;
              setQIndex(Math.max(0, Math.min(questions.length - 1, Math.round(v) - 1)));
            }}
          >
            <label className="muted-sm">Go to question{' '}
              <input className="input" name="jump" type="number" min="1" max={questions.length} inputMode="numeric" aria-label="Question number" style={{ width: 72 }} />
            </label>
            <button type="submit" className="btn btn-sm">Go</button>
          </form>
          {questions.reduce((groups, cur, i) => {
            const last = groups[groups.length - 1];
            if (!last || last.name !== cur.sectionName) groups.push({ name: cur.sectionName, items: [i] });
            else last.items.push(i);
            return groups;
          }, []).map((g) => (
            <div key={g.name} style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 6 }}>
              <span className="muted-sm" style={{ minWidth: 110 }}>{g.name.replace(/\s*\(\d+ Qs\)/, '')} ({g.items.length})</span>
              {g.items.map((i) => (
                <button key={i} type="button" className={`btn btn-sm exam-nav-btn ${i === qIndex ? 'btn-primary' : ''} ${answers[i] !== undefined && i !== qIndex ? 'exam-nav-answered' : ''}`}
                  aria-label={`Question ${i + 1}${answers[i] !== undefined ? ', answered' : ', skipped'}${flagged[i] ? ', flagged' : ''}`}
                  aria-current={i === qIndex ? 'true' : undefined}
                  onClick={() => setQIndex(i)}>{answers[i] !== undefined ? `${i + 1} ✓` : i + 1}{flagged[i] ? ' ⚑' : ''}</button>
              ))}
            </div>
          ))}
        </details>
      </nav>

      {/* Sticky bottom action bar */}
      <div className="exam-bottom-bar" style={{ position: 'sticky', bottom: 76, zIndex: 5, display: 'flex', gap: 8, flexWrap: 'wrap', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 10 }}>
        <button type="button" className="btn btn-sm" disabled={qIndex === 0} onClick={() => setQIndex((i) => i - 1)}>←<span className="exam-bar-label"> Previous</span></button>
        {qIndex < questions.length - 1 && <button type="button" className="btn btn-sm" onClick={() => setQIndex((i) => i + 1)}>Next →</button>}
        <button type="button" className={`btn btn-sm ${qIndex === questions.length - 1 ? 'btn-primary' : ''}`} onClick={() => setPhase('confirm')}>
          Review<span className="exam-bar-label"> &amp; submit</span>
        </button>
        <span className="muted-sm exam-bar-count" style={{ alignSelf: 'center' }} title="Autosaved · A–F answer · ←/→ move">{answeredCount}/{questions.length} answered · autosaved</span>
        <button
          type="button"
          className="btn btn-sm"
          aria-pressed={!!flagged[qIndex]}
          aria-label={flagged[qIndex] ? 'Flagged for review — tap to unflag' : 'Flag question for review'}
          title={flagged[qIndex] ? 'Flagged — tap to unflag' : 'Flag for review'}
          onClick={() => setFlagged((f) => ({ ...f, [qIndex]: !f[qIndex] }))}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill={flagged[qIndex] ? 'currentColor' : 'none'} aria-hidden="true"><path d="M7 3h10a1 1 0 0 1 1 1v17l-6-4.5L6 21V4a1 1 0 0 1 1-1Z" /></svg>
          <span className="exam-bar-label"> Flag</span>
        </button>
        <button
          type="button"
          className="btn btn-sm exam-calc-fab"
          aria-expanded={state.assetsDrawerOpen}
          aria-label={state.assetsDrawerOpen ? 'Close calculator and formulas' : q.sectionCalc ? 'Open calculator and formulas' : 'Open formulas (calculator locked in this section)'}
          title={q.sectionCalc ? 'Calculator & formulas' : 'Formulas (calculator locked)'}
          onClick={() => (state.assetsDrawerOpen ? toggleAssetsDrawer(false) : toggleAssetsDrawer(true, q.sectionCalc ? 'calculator' : 'formulas'))}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8.5 7.5h7" /><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01" /></svg>
        </button>
        <button type="button" className="btn btn-sm" style={{ marginLeft: 'auto' }} title="Timer keeps running while you are away" onClick={() => setPhase('leaveconfirm')}>Leave exam<span className="exam-bar-label"> (timer running)</span></button>
      </div>

      {phase === 'confirm' && (
        <dialog ref={(el) => { if (el && !el.open) el.showModal(); }} onCancel={(e) => { e.preventDefault(); setPhase('exam'); }} className="card exam-confirm-dialog" style={{ borderColor: 'var(--accent)' }} aria-label="Confirm exam submission">
          <h2 style={{ marginTop: 0 }}>Submit this exam?</h2>
          <p style={{ marginTop: 0, fontWeight: 700 }}>⏱ Timer still running · {fmt(left)} left</p>
          <p>
            <strong>{answeredCount} answered</strong> · {skippedCount} skipped (0 pts)
            {isTolc && <> · wrong = −0.25</>}. Answers lock after submitting.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {firstSkipped >= 0 && (
              <button type="button" className="btn btn-sm" onClick={() => { setQIndex(firstSkipped); setPhase('exam'); }}>
                Review skipped ({skippedCount})
              </button>
            )}
            {firstFlagged >= 0 && (
              <button type="button" className="btn btn-sm" onClick={() => { setQIndex(firstFlagged); setPhase('exam'); }}>
                Review flagged ({flaggedCount})
              </button>
            )}
            <button type="button" className={`btn btn-sm${skippedCount > 0 ? ' btn-primary' : ''}`} autoFocus onClick={() => setPhase('exam')}>Back to exam</button>
          </div>
          <button type="button" className={`btn btn-sm exam-submit-btn${skippedCount > 0 ? ' exam-submit-btn--caution' : ' btn-primary'}`} onClick={() => finish(false)}>Submit exam</button>
        </dialog>
      )}

      {phase === 'leaveconfirm' && (
        <dialog ref={(el) => { if (el && !el.open) el.showModal(); }} onCancel={(e) => { e.preventDefault(); setPhase('exam'); }} className="card exam-confirm-dialog" style={{ borderColor: 'var(--danger)' }} aria-label="Leave this exam">
          <h2 style={{ marginTop: 0 }}>Leave this exam?</h2>
          <p style={{ marginTop: 0, fontWeight: 700 }}>⏱ Timer still running · {fmt(left)} left</p>
          <p className="muted-sm">
            <strong>Save and resume later</strong> keeps your {answeredCount} answers on this device.
            <strong> Discard exam</strong> deletes them. Neither submits.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-sm btn-primary" autoFocus onClick={() => setPhase('exam')}>Back to exam</button>
            <button type="button" className="btn btn-sm" onClick={() => {
              try { localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({ trackId, sectionMode, answers, flagged, qIndex, left, savedAt: Date.now() })); setSavedExam(JSON.parse(localStorage.getItem(AUTOSAVE_KEY))); } catch { /* noop */ }
              setPhase('brief');
            }}>Save &amp; resume later</button>
            <button type="button" className="btn btn-sm" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }} onClick={abandon}>Discard exam</button>
          </div>
        </dialog>
      )}
    </div>
  );
}
