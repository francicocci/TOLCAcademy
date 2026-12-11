import { useEffect, useMemo, useRef, useState } from 'react';
import { EXAM_TRACKS, getTrackById } from '../../data/curriculum.js';
import { QUESTION_BANK } from '../../data/questions.js';
import MathText from '../../components/MathText.jsx';
import usePrepStore from '../../state/usePrepStore.js';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

/**
 * Serious Exam Mode runner: section timers (sum of estSeconds), +1 / −0.25 / 0
 * CISIA scoring for TOLC tracks (IB tracks score +1/0), then hands the summary
 * to store.completeExam() — the exact legacy grading/reward path.
 */
export default function ExamRunner() {
  const state = usePrepStore((s) => s.state);
  const completeExam = usePrepStore((s) => s.completeExam);
  const navigate = usePrepStore((s) => s.navigate);
  const [trackId, setTrackId] = useState(state.selectedTrackId);
  const [answers, setAnswers] = useState({});
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(null);
  const startRef = useRef(null);

  const track = getTrackById(trackId);
  const questions = useMemo(() => QUESTION_BANK.filter((q) => q.trackId === trackId).slice(0, 10), [trackId]);
  const budget = questions.reduce((sum, q) => sum + (q.estSeconds || 60), 0);
  const [left, setLeft] = useState(budget);

  useEffect(() => { setLeft(budget); }, [budget]);
  useEffect(() => {
    if (!started || finished) return undefined;
    const t = setInterval(() => setLeft((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(t);
  }, [started, finished]);
  useEffect(() => { if (started && left === 0 && !finished) finish(); /* auto-submit at zero */ }, [left]);

  const finish = () => {
    const wrongPenalty = trackId.startsWith('tolc') ? 0.25 : 0;
    const items = questions.map((q, i) => ({
      skillId: q.skillId,
      difficulty: q.difficulty,
      status: answers[i] === undefined ? 'skipped' : answers[i] === q.correctIndex ? 'correct' : 'wrong',
    }));
    const correctCount = items.filter((i) => i.status === 'correct').length;
    const wrongCount = items.filter((i) => i.status === 'wrong').length;
    const skippedCount = items.length - correctCount - wrongCount;
    const netScore = Number((correctCount - wrongCount * wrongPenalty).toFixed(2));
    const elapsedSec = budget - left;
    const summary = {
      trackId, trackName: track?.shortName || trackId, totalQuestions: questions.length,
      maxScore: questions.length, netScore, correctCount, wrongCount, skippedCount,
      attemptedAccuracy: correctCount + wrongCount ? correctCount / (correctCount + wrongCount) : 0,
      ibGrade: trackId.startsWith('ib') ? (netScore / Math.max(1, questions.length) >= 0.85 ? 7 : netScore / Math.max(1, questions.length) >= 0.6 ? 5 : 3) : undefined,
      durationText: `${String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:${String(elapsedSec % 60).padStart(2, '0')}`,
      elapsedSec, timestamp: Date.now(), dateLabel: new Date().toLocaleDateString(), items,
      strategyNote: wrongCount > 0 && trackId.startsWith('tolc') ? 'Review −0.25 skips: guessing only when you can eliminate options.' : 'Solid risk discipline.',
    };
    completeExam(summary);
    setFinished(summary);
  };

  if (!started) {
    return (
      <article className="card">
        <span className="card-tag">Serious Exam Mode</span>
        <h3 style={{ marginTop: 0 }}>Timed simulation</h3>
        <label className="muted-sm">Track{' '}
          <select className="lp-select" style={{ width: 'auto' }} value={trackId} onChange={(e) => setTrackId(e.target.value)}>
            {EXAM_TRACKS.map((t) => <option key={t.id} value={t.id}>{t.name} — {t.scoring.label}</option>)}
          </select>
        </label>
        <p className="muted-sm">{questions.length} seeded questions · {Math.round(budget / 60)} min budget · timers auto-submit.</p>
        <button type="button" className="btn btn-primary" onClick={() => { startRef.current = Date.now(); setStarted(true); setAnswers({}); setFinished(null); }}>Start exam →</button>
      </article>
    );
  }
  if (finished) {
    return (
      <article className="card">
        <span className="card-tag">Result · {finished.trackName}</span>
        <h3 style={{ marginTop: 0 }}>Net score {finished.netScore} / {finished.maxScore}</h3>
        <p>✓ {finished.correctCount} correct · ✕ {finished.wrongCount} wrong · ○ {finished.skippedCount} skipped · {finished.durationText}</p>
        <p className="muted-sm">{finished.strategyNote} Dragon XP/Starberries already awarded by the engine.</p>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => { setStarted(false); setFinished(null); }}>Retake</button>
          <button type="button" className="btn btn-sm" onClick={() => navigate('stats')}>View stats</button>
        </div>
      </article>
    );
  }
  return (
    <div>
      <p className="muted-sm"><strong>{track?.shortName}</strong> · ⏱ {String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')} · {track?.scoring.label}</p>
      {questions.map((q, qi) => (
        <article key={q.id} className="card" style={{ marginBottom: 12 }}>
          <MathText as="p"><strong>Q{qi + 1}.</strong> {q.prompt}</MathText>
          <div className="options-grid">
            {q.options.map((opt, oi) => (
              <button key={oi} type="button" className={`opt-chip ${answers[qi] === oi ? 'selected' : ''}`}
                onClick={() => setAnswers((a) => ({ ...a, [qi]: oi }))}>
                {LETTERS[oi]}. <MathText>{opt}</MathText>
              </button>
            ))}
          </div>
        </article>
      ))}
      <button type="button" className="btn btn-primary" onClick={finish}>Submit exam</button>
    </div>
  );
}
