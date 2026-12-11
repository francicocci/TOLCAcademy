import { useEffect, useState } from 'react';
import MathText from '../../components/MathText.jsx';
import usePrepStore from '../../state/usePrepStore.js';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

/**
 * Practice engine card. Answering delegates to the legacy engine
 * (store.recordPracticeAttempt) so Effort XP (+5 on a miss, streak-scaled XP
 * + Starberries/Essence on a hit, daily-goal bonus, badges, mastery boxes)
 * behave exactly as in the vanilla app.
 */
export default function MathQuestionCard({ question, trackId, onNext, onAnswered, skillTitle }) {
  const recordPracticeAttempt = usePrepStore((s) => s.recordPracticeAttempt);
  const dragon = usePrepStore((s) => s.state.dragon);
  const [picked, setPicked] = useState(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const totalHints = question?.hints?.length || 0;
  if (!question) return null;
  const correct = picked !== null && picked === question.correctIndex;

  const choose = (idx) => {
    if (picked !== null) return;
    setPicked(idx);
    recordPracticeAttempt({
      skillId: question.skillId,
      questionId: question.id,
      isCorrect: idx === question.correctIndex,
      usedHints: hintsUsed,
      trackId: trackId || question.trackId,
    });
    onAnswered?.(idx === question.correctIndex);
  };

  // Keyboard: A–F to answer, Enter for Next (F24).
  useEffect(() => {
    const onKey = (e) => {
      if (e.target?.tagName === 'INPUT' || e.target?.tagName === 'SELECT' || e.target?.tagName === 'TEXTAREA') return;
      const k = e.key.toUpperCase();
      if (picked === null && k >= 'A' && k <= 'F') {
        const idx = k.charCodeAt(0) - 65;
        if (idx < question.options.length) choose(idx);
      } else if (picked !== null && e.key === 'Enter' && onNext) {
        onNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <article className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <span className="card-tag">{question.difficulty} · ~{question.estSeconds}s{skillTitle ? ` · ${skillTitle}` : ''}</span>
      </div>
      <MathText as="p" style={{ fontSize: '1.05rem' }}>{question.prompt}</MathText>
      <div className="options-grid" style={{ marginTop: 10 }}>
        {question.options.map((opt, i) => {
          const cls = picked === null ? 'opt-chip' : i === question.correctIndex ? 'opt-chip selected' : i === picked ? 'opt-chip' : 'opt-chip';
          const style = picked !== null && i === picked && i !== question.correctIndex
            ? { borderColor: 'var(--danger)', background: 'rgba(229,107,78,0.16)' }
            : picked !== null && i === question.correctIndex ? { borderColor: 'var(--success)' } : undefined;
          return (
            <button key={i} type="button" className={cls} style={style} disabled={picked !== null} onClick={() => choose(i)}>
              {LETTERS[i]}. <MathText>{opt}</MathText>
            </button>
          );
        })}
      </div>
      {picked === null && totalHints > 0 && hintsUsed < totalHints && (
        <button type="button" className="btn btn-sm" onClick={() => { setShowHint(true); setHintsUsed((n) => n + 1); }}>
          Hint {hintsUsed + 1} of {totalHints} · −5 XP
        </button>
      )}
      {showHint && picked === null && <p className="muted-sm"><MathText>{question.hints[Math.min(hintsUsed - 1, question.hints.length - 1)]}</MathText></p>}
      {picked !== null && (
        <div style={{ marginTop: 12 }}>
          <p style={{ margin: 0, fontWeight: 700, color: correct ? 'var(--success)' : 'var(--accent)' }}>
            {correct ? 'Correct — great work!' : 'Not quite — Effort XP earned, no shame.'} {dragon.lastActionText}
          </p>
          <MathText as="p" className="muted-sm">{question.explanation}</MathText>
          {onNext && <button type="button" className="btn btn-primary btn-sm" onClick={onNext}>Next question →</button>}
        </div>
      )}
    </article>
  );
}
