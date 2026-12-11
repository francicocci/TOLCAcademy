import { useEffect, useRef, useState } from 'react';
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
  const [selected, setSelected] = useState(null);
  const [picked, setPicked] = useState(null); // recorded answer (post-Check)
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const totalHints = question?.hints?.length || 0;
  if (!question) return null;
  const correct = picked !== null && picked === question.correctIndex;

  // Select-then-Check (F6): a tap only selects; recording happens on Check,
  // so a phone misclick can be corrected before it counts.
  const choose = (idx) => {
    if (picked !== null) return;
    setSelected(idx);
  };
  const feedbackRef = useRef(null);
  const checkAnswer = () => {
    if (picked !== null || selected === null) return;
    setPicked(selected);
    setTimeout(() => feedbackRef.current?.focus({ preventScroll: true }), 0); // F8: keep keyboard focus in the card
    recordPracticeAttempt({
      skillId: question.skillId,
      questionId: question.id,
      isCorrect: selected === question.correctIndex,
      usedHints: hintsUsed,
      trackId: trackId || question.trackId,
    });
    onAnswered?.(selected === question.correctIndex);
  };

  // Keyboard: A–F to select, Enter to Check then Next (F24).
  useEffect(() => {
    const onKey = (e) => {
      if (e.target?.tagName === 'INPUT' || e.target?.tagName === 'SELECT' || e.target?.tagName === 'TEXTAREA') return;
      if (e.key === 'Enter' && e.target?.closest?.('button, a')) return; // F8: don't double-fire focused controls
      const k = e.key.toUpperCase();
      if (picked === null && k >= 'A' && k <= 'F') {
        const idx = k.charCodeAt(0) - 65;
        if (idx < question.options.length) choose(idx);
      } else if (e.key === 'Enter') {
        if (picked === null) checkAnswer();
        else if (onNext) onNext();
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
          const cls = picked !== null
            ? (i === question.correctIndex ? 'opt-chip selected' : 'opt-chip')
            : (i === selected ? 'opt-chip selected' : 'opt-chip');
          const style = picked !== null && i === picked && i !== question.correctIndex
            ? { borderColor: 'var(--danger)', background: 'rgba(229,107,78,0.16)' }
            : picked !== null && i === question.correctIndex ? { borderColor: 'var(--success)' } : undefined;
          return (
            <button key={i} type="button" className={cls} style={style} disabled={picked !== null} aria-pressed={picked === null && selected === i} aria-keyshortcuts={LETTERS[i]} onClick={() => choose(i)}>
              {LETTERS[i]}. <MathText>{opt}</MathText>
            </button>
          );
        })}
      </div>
      {picked === null && (
        <button type="button" className="btn btn-primary btn-sm" disabled={selected === null} onClick={checkAnswer} style={{ marginTop: 4 }}>
          Check answer
        </button>
      )}
      {picked === null && totalHints > 0 && hintsUsed < totalHints && (
        <button type="button" className="btn btn-sm" onClick={() => { setShowHint(true); setHintsUsed((n) => n + 1); }}>
          Hint {hintsUsed + 1} of {totalHints} · −5 XP
        </button>
      )}
      {showHint && picked === null && (
        <ul className="clean-list" style={{ marginTop: 8 }}>
          {question.hints.slice(0, hintsUsed).map((h, i) => <li key={i}><MathText>{h}</MathText></li>)}
        </ul>
      )}
      {picked === null && <p className="muted-sm" style={{ marginTop: 8 }}>Keys: A–F select · Enter checks your answer.</p>}
      {picked !== null && (
        <div style={{ marginTop: 12 }} aria-live="polite" ref={feedbackRef} tabIndex={-1}>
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
