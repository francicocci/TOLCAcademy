import { useEffect, useMemo, useRef, useState } from 'react';
import { EXAM_TRACKS, getTrackById } from '../../data/curriculum.js';
import { QUESTION_BANK } from '../../data/questions.js';
import MathText from '../../components/MathText.jsx';
import MathQuestionCard from './MathQuestionCard.jsx';
import usePrepStore from '../../state/usePrepStore.js';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const AUTOSAVE_KEY = 'prepdragon_exam_autosave_v1';

/**
 * Serious Exam Mode runner (distilled): pre-exam brief → one question per screen
 * with a navigator and sticky timer/answered-count → confirmation with skipped
 * counts and −0.25 exposure → result breakdown. Answers autosave to
 * localStorage so a refresh or app-switch never destroys a timed exam.
 */
export default function ExamRunner() {
  const state = usePrepStore((s) => s.state);
  const completeExam = usePrepStore((s) => s.completeExam);
  const navigate = usePrepStore((s) => s.navigate);
  const toggleAssetsDrawer = usePrepStore((s) => s.toggleAssetsDrawer);
  const [trackId, setTrackId] = useState(state.selectedTrackId);
  const [sectionMode, setSectionMode] = useState('all'); // 'all' | sectionId
  const [phase, setPhase] = useState('brief'); // brief | exam | confirm | leaveconfirm | result
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(null);
  const [announce, setAnnounce] = useState('');
  const [flash, setFlash] = useState(null); // { idx, left, done, correct }
  const flashQs = useMemo(() => QUESTION_BANK.filter((q) => q.trackId === trackId).slice(0, 5), [trackId]);
  useEffect(() => {
    if (!flash || flash.done) return undefined;
    const t = setInterval(() => setFlash((f) => (f.left <= 1 ? { ...f, left: 0, done: true } : { ...f, left: f.left - 1 })), 1000);
    return () => clearInterval(t);
  }, [flash?.done]); // eslint-disable-line react-hooks/exhaustive-deps
  const [savedExam, setSavedExam] = useState(() => {
    try { return JSON.parse(localStorage.getItem(AUTOSAVE_KEY) || 'null'); } catch { return null; }
  });

  const track = getTrackById(trackId);
  // Full-section exams (F23): sections in curriculum order, real bank counts per
  // section (legacy ExamSimulator precedent — no forced repeats). Sections whose
  // question sets are still growing contribute 0 and are labelled as such.
  const sectionCounts = useMemo(() => (track?.examSections || []).map((s) => ({
    ...s,
    available: QUESTION_BANK.filter((q) => q.trackId === trackId && q.sectionId === s.id).length,
  })), [track, trackId]);
  const questions = useMemo(() => {
    const sections = sectionMode === 'all' ? (track?.examSections || []) : (track?.examSections || []).filter((s) => s.id === sectionMode);
    return sections.flatMap((s) => QUESTION_BANK
      .filter((q) => q.trackId === trackId && q.sectionId === s.id)
      .map((q) => ({ ...q, sectionName: s.name, sectionCalc: s.calculator })));
  }, [track, trackId, sectionMode]);
  const budget = questions.reduce((sum, q) => sum + (q.estSeconds || 60), 0);
  const [left, setLeft] = useState(budget);
  const warnedRef = useRef(new Set());
  const answeredCount = Object.keys(answers).length;
  const skippedCount = questions.length - answeredCount;
  const isTolc = trackId.startsWith('tolc');

  useEffect(() => { setLeft(budget); }, [budget]);

  // Timer + warnings (5:00 / 1:00) + auto-submit at zero.
  useEffect(() => {
    if (phase !== 'exam') return undefined;
    const t = setInterval(() => setLeft((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(t);
  }, [phase]);
  useEffect(() => {
    if (phase !== 'exam') return;
    for (const mark of [300, 60]) {
      if (left === mark && !warnedRef.current.has(mark)) {
        warnedRef.current.add(mark);
        setAnnounce(mark === 300 ? '5 minutes remaining.' : '1 minute remaining.');
      }
    }
    if (left === 0) finish(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, phase]);

  // Autosave in-progress exam.
  useEffect(() => {
    if (phase !== 'exam' && phase !== 'confirm' && phase !== 'leaveconfirm') return;
    try { localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({ trackId, sectionMode, answers, qIndex, left, savedAt: Date.now() })); } catch { /* full/blocked */ }
  }, [phase, trackId, sectionMode, answers, qIndex, left]);

  const clearAutosave = () => { try { localStorage.removeItem(AUTOSAVE_KEY); } catch { /* noop */ } setSavedExam(null); };
  const start = (resume = null) => {
    if (resume?.sectionMode) setSectionMode(resume.sectionMode);
    setAnswers(resume?.answers || {});
    setQIndex(resume?.qIndex || 0);
    setLeft(resume?.left ?? budget);
    setFinished(null);
    warnedRef.current = new Set();
    setPhase('exam');
  };
  const abandon = () => { clearAutosave(); setAnswers({}); setQIndex(0); setLeft(budget); setPhase('brief'); };

  const finish = (timedOut = false) => {
    const wrongPenalty = isTolc ? 0.25 : 0;
    const items = questions.map((q, i) => ({
      skillId: q.skillId,
      difficulty: q.difficulty,
      status: answers[i] === undefined ? 'skipped' : answers[i] === q.correctIndex ? 'correct' : 'wrong',
    }));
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
        : wrongCount > 0 && isTolc
          ? 'Review the −0.25 items in Learn: guess only when you can eliminate options.'
          : 'Solid risk discipline — skipped questions protected your score.',
    };
    completeExam(summary);
    clearAutosave();
    setFinished({ ...summary, timedOut });
    setPhase('result');
  };

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  // Keyboard: A–F to answer the current question (F24).
  useEffect(() => {
    if (phase !== 'exam') return undefined;
    const onKey = (e) => {
      if (e.target?.tagName === 'INPUT' || e.target?.tagName === 'SELECT' || e.target?.tagName === 'TEXTAREA') return;
      const k = e.key.toUpperCase();
      if (k >= 'A' && k <= 'F') {
        const idx = k.charCodeAt(0) - 65;
        const cur = questions[qIndex];
        if (cur && idx < cur.options.length) setAnswers((a) => ({ ...a, [qIndex]: idx }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, qIndex, questions]);
  const firstSkipped = questions.findIndex((_, i) => answers[i] === undefined);

  if (phase === 'flash' && flash) {
    const fq = flashQs[flash.idx];
    return (
      <div>
        <p className="muted-sm">
          <strong>Flash practice</strong> · {track?.shortName} · ⏱ {fmt(flash.left)} · Question {Math.min(flash.idx + 1, flashQs.length)} of {flashQs.length}
        </p>
        {flash.done || !fq ? (
          <article className="card">
            <span className="card-tag">Flash complete</span>
            <h3 style={{ marginTop: 0 }}>{flash.correct}/{flashQs.length} correct</h3>
            <p className="muted-sm">XP and berries are already on your dragon. Keep the streak going in Learn.</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setPhase('brief')}>Back to exam brief</button>
          </article>
        ) : (
          <MathQuestionCard key={fq.id} question={fq} skillTitle={fq.sectionName}
            onAnswered={(c) => { if (c) setFlash((f) => ({ ...f, correct: f.correct + 1 })); }}
            onNext={() => setFlash((f) => (f.idx + 1 >= flashQs.length ? { ...f, done: true } : { ...f, idx: f.idx + 1 }))} />
        )}
        <button type="button" className="btn btn-sm" style={{ marginTop: 10 }} onClick={() => setPhase('brief')}>Stop flash</button>
      </div>
    );
  }

  if (phase === 'brief') {
    return (
      <article className="card">
        <span className="card-tag">Serious Exam Mode</span>
        <h3 style={{ marginTop: 0 }}>Before the timer starts</h3>
        <label className="muted-sm">Track{' '}
          <select className="lp-select" style={{ width: 'auto' }} value={trackId} onChange={(e) => { setTrackId(e.target.value); setSectionMode('all'); }}>
            {EXAM_TRACKS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>{' '}
        <label className="muted-sm">Sections{' '}
          <select className="lp-select" style={{ width: 'auto' }} value={sectionMode} onChange={(e) => setSectionMode(e.target.value)}>
            <option value="all">Full exam — all sections ({questions.length} questions available)</option>
            {sectionCounts.map((s) => (
              <option key={s.id} value={s.id} disabled={s.available === 0}>{s.name} ({s.available} available / {s.questions} official)</option>
            ))}
          </select>
        </label>
        <ul className="clean-list">
          <li><strong>{questions.length} questions</strong> across {sectionMode === 'all' ? 'all sections' : 'one section'} · about {Math.max(1, Math.round(budget / 60))} minutes · one question at a time</li>
          {sectionCounts.map((s) => (
            <li key={s.id}>{s.name}: <strong>{s.available}</strong> of {s.questions} official questions in the bank{s.available === 0 ? ' — this set is still growing' : ''} · {s.calculator ? 'calculator/GDC allowed' : 'no calculator'}</li>
          ))}
          <li><strong>Scoring:</strong> {track?.scoring.label}. {isTolc ? 'Skip = 0 pts — a guess risks −0.25, so guess only when you can eliminate options.' : 'Skipped answers score 0.'}</li>
          <li><strong>Tools:</strong> enforced per section — the calculator/GDC button locks automatically in no-calculator sections. Formula booklet &amp; scratchpad stay available.</li>
          <li>Your answers autosave on this device — a refresh won’t lose your exam. Keyboard: A–F answer on desktop.</li>
        </ul>
        {savedExam && savedExam.trackId === trackId && (
          <p className="muted-sm" style={{ marginTop: 10 }}>
            You have an unfinished exam saved ({Object.keys(savedExam.answers || {}).length} answered).{' '}
            <button type="button" className="btn btn-sm" onClick={() => start(savedExam)}>Resume</button>{' '}
            <button type="button" className="btn btn-sm" onClick={abandon}>Discard</button>
          </p>
        )}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          <button type="button" className="btn btn-primary" onClick={() => start()}>Start exam →</button>
          <button type="button" className="btn" disabled={flashQs.length === 0} onClick={() => { setFlash({ idx: 0, left: 300, done: false, correct: 0 }); setPhase('flash'); }}>
            5-minute Flash practice ({flashQs.length} Qs)
          </button>
        </div>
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
    return (
      <article className="card">
        <span className="card-tag">Result · {finished.trackName}{finished.timedOut ? ' · time expired' : ''}</span>
        <h3 style={{ marginTop: 0, fontSize: '2rem' }}>{finished.netScore} <span className="muted-sm">/ {finished.maxScore}</span></h3>
        {finished.ibGrade && <p className="muted-sm">Estimated IB band {finished.ibGrade}/7 (provisional — based on this short set)</p>}
        {bar('Correct', finished.correctCount, 'var(--success)')}
        {bar('Wrong', finished.wrongCount, 'var(--danger)')}
        {bar('Skipped', finished.skippedCount, 'var(--accent)')}
        <p className="muted-sm">{finished.strategyNote} Results saved to your Stats.</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-sm" onClick={() => navigate('learn', { trackId })}>Review in Learn</button>
          <button type="button" className="btn btn-sm" onClick={() => navigate('stats')}>View stats</button>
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
      {/* Sticky exam header: timer + progress */}
      <div style={{ position: 'sticky', top: 8, zIndex: 5, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <strong>{track?.shortName}</strong>
        <span className="muted-sm">{q.sectionName} · Question {qIndex + 1} of {questions.length} · {answeredCount}/{questions.length} answered</span>
        <span aria-label={`${Math.floor(left / 60)} minutes ${left % 60} seconds remaining`} style={{ fontWeight: 800, color: left < 60 ? 'var(--danger)' : 'inherit', fontFamily: 'var(--font-mono)' }}>⏱ {fmt(left)}</span>
      </div>

      <article className="card" style={{ marginBottom: 12 }}>
        <MathText as="p" style={{ fontSize: '1.05rem' }}><strong>Q{qIndex + 1}.</strong> {q.prompt}</MathText>
        <div className="options-grid" style={{ marginTop: 10 }}>
          {q.options.map((opt, oi) => (
            <button key={oi} type="button" className={`opt-chip ${answers[qIndex] === oi ? 'selected' : ''}`}
              aria-pressed={answers[qIndex] === oi} aria-keyshortcuts={LETTERS[oi]}
              onClick={() => setAnswers((a) => ({ ...a, [qIndex]: oi }))}>
              {LETTERS[oi]}. <MathText>{opt}</MathText>
            </button>
          ))}
        </div>
        {/* Question navigator */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }} aria-label="Question navigator">
          {questions.map((_, i) => (
            <button key={i} type="button" className={`btn btn-sm ${i === qIndex ? 'btn-primary' : ''}`}
              style={answers[i] !== undefined && i !== qIndex ? { borderColor: 'var(--success)' } : undefined}
              aria-label={`Question ${i + 1}${answers[i] !== undefined ? ', answered' : ', skipped'}`}
              onClick={() => setQIndex(i)}>{i + 1}</button>
          ))}
        </div>
      </article>

      {/* Sticky bottom action bar */}
      <div style={{ position: 'sticky', bottom: 76, zIndex: 5, display: 'flex', gap: 8, flexWrap: 'wrap', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 10 }}>
        <button type="button" className="btn btn-sm" disabled={qIndex === 0} onClick={() => setQIndex((i) => i - 1)}>← Previous</button>
        {qIndex < questions.length - 1
          ? <button type="button" className="btn btn-sm" onClick={() => setQIndex((i) => i + 1)}>Next →</button>
          : <button type="button" className="btn btn-sm btn-primary" onClick={() => setPhase('confirm')}>Review &amp; submit</button>}
        <span className="muted-sm" style={{ alignSelf: 'center' }}>{answeredCount}/{questions.length} answered · autosaved</span>
        <button type="button" className="btn btn-sm" onClick={() => toggleAssetsDrawer(true, 'formulas')}>Formulas</button>
        {q.sectionCalc
          ? <button type="button" className="btn btn-sm" onClick={() => toggleAssetsDrawer(true, 'calculator')}>Calculator/GDC</button>
          : <button type="button" className="btn btn-sm" disabled title="Calculator is locked in this section — it only opens in calculator-allowed sections">Calculator locked</button>}
        <button type="button" className="btn btn-sm" style={{ marginLeft: 'auto' }} onClick={() => setPhase('leaveconfirm')}>Leave exam</button>
      </div>

      {phase === 'confirm' && (
        <article className="card" style={{ marginTop: 12, borderColor: 'var(--accent)' }} role="alertdialog" aria-label="Confirm exam submission">
          <h3 style={{ marginTop: 0 }}>Submit this exam?</h3>
          <p>
            <strong>{answeredCount} answered</strong> · {skippedCount} skipped (0 pts)
            {isTolc && <> · wrong answers −0.25 each</>}. You can’t change answers after submitting.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {firstSkipped >= 0 && (
              <button type="button" className="btn btn-sm" onClick={() => { setQIndex(firstSkipped); setPhase('exam'); }}>
                Review skipped ({skippedCount})
              </button>
            )}
            <button type="button" className="btn btn-sm" onClick={() => setPhase('exam')}>Back to exam</button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => finish(false)}>Submit exam</button>
          </div>
        </article>
      )}

      {phase === 'leaveconfirm' && (
        <article className="card" style={{ marginTop: 12, borderColor: 'var(--danger)' }} role="alertdialog" aria-label="Leave this exam">
          <h3 style={{ marginTop: 0 }}>Leave this exam?</h3>
          <p className="muted-sm">
            <strong>Save and resume later</strong> keeps your {answeredCount} answered questions on this device.
            <strong> Discard exam</strong> permanently deletes them. This exam will not be submitted either way.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-sm" onClick={() => setPhase('exam')}>Back to exam</button>
            <button type="button" className="btn btn-sm" onClick={() => {
              try { localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({ trackId, sectionMode, answers, qIndex, left, savedAt: Date.now() })); setSavedExam(JSON.parse(localStorage.getItem(AUTOSAVE_KEY))); } catch { /* noop */ }
              setPhase('brief');
            }}>Save &amp; resume later</button>
            <button type="button" className="btn btn-sm" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }} onClick={abandon}>Discard exam</button>
          </div>
        </article>
      )}
    </div>
  );
}
