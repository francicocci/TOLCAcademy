import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import MathText from '../../components/MathText.jsx';
import usePrepStore from '../../state/usePrepStore.js';
import { shuffleOptions } from '../../utils/shuffleOptions.js';
import { isSprCorrect } from '../../utils/sprGrade.js';
import { playSfx } from '../../utils/soundEngine.js';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const REPORTS_KEY = 'prepdragon_question_reports_v1';
function saveReport(entry) {
  try {
    const arr = JSON.parse(localStorage.getItem(REPORTS_KEY) || '[]');
    arr.push(entry);
    localStorage.setItem(REPORTS_KEY, JSON.stringify(arr.slice(-50)));
  } catch { /* private mode */ }
}
function removeReport(ref) {
  try {
    const arr = JSON.parse(localStorage.getItem(REPORTS_KEY) || '[]').filter((r) => r.ref !== ref);
    localStorage.setItem(REPORTS_KEY, JSON.stringify(arr));
  } catch { /* private mode */ }
}

/** Split an explanation into worked steps at sentence boundaries (decimal-safe: requires space + capital/digit). */
function splitSteps(text) {
  if (!text) return [];
  const parts = text.split(/(?<=[.!?])\s+(?=[A-Z0-9])/).map((s) => s.trim()).filter(Boolean);
  return parts.length > 1 ? parts : [text];
}

const ICON_CHECK = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12.5 9.5 18 20 6.5" /></svg>
);
const ICON_BANG = (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.5v9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /><circle cx="12" cy="17.8" r="1.7" fill="currentColor" /></svg>
);

/**
 * Practice engine card. Answering delegates to the legacy engine
 * (store.recordPracticeAttempt) so Effort XP (+5 on a miss, streak-scaled XP
 * + Starberries/Essence on a hit, daily-goal bonus, badges, mastery boxes)
 * behave exactly as in the vanilla app.
 *
 * Loop grammar (2026-12-11 polish, from the Khan/Duolingo learning-environment
 * extraction): select-then-Check, circled letter chips, coloured feedback
 * banner with worked steps + difficulty self-report, Skip without recording.
 */
export default function MathQuestionCard({ question, trackId, onNext, onAnswered, onSkip, skillTitle }) {
  const recordPracticeAttempt = usePrepStore((s) => s.recordPracticeAttempt);
  const dragon = usePrepStore((s) => s.state.dragon);
  const [selected, setSelected] = useState(null);
  const [typed, setTyped] = useState('');
  const [picked, setPicked] = useState(null); // recorded answer (post-Check): idx for MCQ, string for SPR
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [rating, setRating] = useState(null); // 'easy' | 'hard' | 'reported'
  const [showSolution, setShowSolution] = useState(false);
  const [reportDetail, setReportDetail] = useState('');
  const [reportRef, setReportRef] = useState(null);
  const feedbackRef = useRef(null);
  const isSpr = question?.type === 'spr';
  const totalHints = question?.hints?.length || 0;
  // Seeded shuffle: correct-answer position varies per question (bank is
  // index-0 biased) but is stable for this question id across re-renders.
  const shuffled = useMemo(
    () => (isSpr ? { options: [], correctIndex: -1 } : shuffleOptions(question?.options || [], question?.correctIndex ?? 0, question?.id || 'question')),
    [question, isSpr],
  );

  // Select-then-Check (F6): a tap only selects; recording happens on Check,
  // so a phone misclick can be corrected before it counts.
  const choose = useCallback((idx) => {
    if (!question || picked !== null || isSpr) return;
    playSfx('select');
    setSelected(idx);
  }, [question, picked, isSpr]);

  const checkAnswer = useCallback(() => {
    if (!question || picked !== null) return;
    if (isSpr && !typed.trim()) return;
    if (!isSpr && selected === null) return;
    const isCorrect = isSpr
      ? isSprCorrect(typed, question.answers, question.tolerance)
      : selected === shuffled.correctIndex;
    setPicked(isSpr ? typed.trim() : selected);
    setTimeout(() => {
      const el = feedbackRef.current;
      if (!el) return;
      // On touch devices bring feedback (and its Next action) into view.
      if (window.matchMedia?.('(pointer: coarse)').matches) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      el.focus({ preventScroll: true }); // F8: keep keyboard focus in the card
    }, 0);
    recordPracticeAttempt({
      skillId: question.skillId,
      questionId: question.id,
      isCorrect,
      usedHints: hintsUsed,
      trackId: trackId || question.trackId,
    });
    playSfx(isCorrect ? 'correct' : 'wrong', { streak: isCorrect ? (dragon?.streak || 0) + 1 : 1 });
    onAnswered?.(isCorrect, { questionId: question.id, skipped: false });
  }, [question, picked, selected, typed, isSpr, hintsUsed, trackId, recordPracticeAttempt, onAnswered, shuffled, dragon?.streak]);

  const skipQuestion = useCallback(() => {
    if (!question || picked !== null) return;
    if (onSkip) onSkip();
    else onNext?.();
  }, [question, picked, onSkip, onNext]);

  // Keyboard: A–F to select, Enter to Check then Next (F24).
  useEffect(() => {
    if (!question) return undefined;
    const onKey = (e) => {
      if (e.target?.tagName === 'INPUT' || e.target?.tagName === 'SELECT' || e.target?.tagName === 'TEXTAREA') return;
      if (e.key === 'Enter' && e.target?.closest?.('button, a')) return; // F8: don't double-fire focused controls
      const k = e.key.toUpperCase();
      if (e.key === 'Enter') {
        if (picked === null) checkAnswer();
        else if (onNext) onNext();
      } else if (!isSpr && picked === null && k.length === 1 && k >= 'A' && k <= 'F') {
        const idx = k.charCodeAt(0) - 65;
        if (idx < (question.options?.length || 0)) choose(idx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [question, picked, isSpr, choose, checkAnswer, onNext]);

  if (!question) return null;
  const correct = picked !== null && (isSpr
    ? isSprCorrect(picked, question.answers, question.tolerance)
    : picked === shuffled.correctIndex);
  const steps = picked !== null ? splitSteps(question.explanation) : [];

  return (
    <article className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <span className="card-tag">{question.difficulty} · ~{question.estSeconds}s{isSpr ? ' · Free response' : ''}{skillTitle ? ` · ${skillTitle}` : ''}</span>
      </div>
      <MathText as="p" style={{ fontSize: '1.05rem' }}>{question.prompt}</MathText>
      {isSpr ? (
        <div className="spr-box">
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            spellCheck={false}
            className={`spr-input${picked !== null ? (correct ? ' is-correct' : ' is-wrong-pick') : ''}`}
            placeholder="Type your answer (e.g. 42, -3.5, 3/4)"
            aria-label="Your answer"
            value={typed}
            disabled={picked !== null}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && picked === null && typed.trim()) {
                e.preventDefault();
                checkAnswer();
              }
            }}
          />
          {picked !== null && !correct && (
            <p className="spr-answer-key">Correct answer: <strong>{question.answers?.[0]}</strong></p>
          )}
        </div>
      ) : (
        <div className="options-grid" style={{ marginTop: 10 }}>
          {shuffled.options.map((opt, i) => {
            const isPicked = picked !== null && i === picked;
            const isRight = picked !== null && i === shuffled.correctIndex;
            const cls = [
              'opt-chip',
              picked === null && selected === i ? 'selected' : '',
              isRight ? 'is-correct' : '',
              isPicked && !isRight ? 'is-wrong-pick' : '',
            ].filter(Boolean).join(' ');
            return (
              <button key={opt} type="button" data-sfx="option" className={cls} disabled={picked !== null} aria-pressed={picked === null && selected === i} aria-keyshortcuts={LETTERS[i]} onClick={() => choose(i)}>
                <span className="opt-letter" aria-hidden="true">{isRight ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5 9.5 18 20 6.5" /></svg>
                ) : LETTERS[i]}</span>
                <MathText>{opt}</MathText>
              </button>
            );
          })}
        </div>
      )}

      {picked === null && (
        <div className="mq-actions">
          <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {(onSkip || onNext) && (
              <button type="button" className="btn btn-sm" onClick={skipQuestion}>Skip</button>
            )}
            {totalHints > 0 && hintsUsed < totalHints && (
              <button type="button" className="btn btn-sm" onClick={() => { setShowHint(true); setHintsUsed((n) => n + 1); }}>
                Hint {hintsUsed + 1} of {totalHints} · −5 XP
              </button>
            )}
          </span>
          <button
            type="button"
            data-sfx="check"
            className="btn btn-primary btn-sm mq-check"
            disabled={isSpr ? !typed.trim() : selected === null}
            title={isSpr ? 'Enter checks your answer' : selected === null ? 'Select an option first' : 'A–F select · Enter checks'}
            aria-label={isSpr ? 'Check answer' : selected === null ? 'Check answer (select an option first)' : 'Check answer'}
            onClick={checkAnswer}
          >
            Check answer
          </button>
        </div>
      )}
      {showHint && picked === null && (
        <ul className="clean-list" style={{ marginTop: 8 }}>
          {question.hints.slice(0, hintsUsed).map((h) => <li key={h}><MathText>{h}</MathText></li>)}
        </ul>
      )}
      {picked === null && (isSpr ? !typed.trim() : selected === null) && (
        <p className="muted-sm" style={{ marginTop: 8 }}>{isSpr ? 'Type a number or fraction (e.g. 42, -3.5, 3/4).' : 'Select an option first.'}</p>
      )}

      {picked !== null && (
        <div className={`mq-feedback ${correct ? 'is-correct' : 'is-wrong'}`} aria-live="polite" ref={feedbackRef} tabIndex={-1}>
          <span className="mq-feedback-icon" aria-hidden="true">{correct ? ICON_CHECK : ICON_BANG}</span>
          <div style={{ minWidth: 0 }}>
            <p style={{ margin: '0 0 4px', fontWeight: 700 }}>
              {correct ? 'Correct.' : 'Not quite. Effort XP earned.'} {dragon.lastActionText}
            </p>
            {steps.length > 1 ? (
              <>
                <MathText as="p" style={{ margin: 0 }}>{steps[0]}</MathText>
                {showSolution && (
                  <ol className="mq-steps" start={2}>
                    {steps.slice(1).map((step) => <li key={step}><MathText>{step}</MathText></li>)}
                  </ol>
                )}
                <button type="button" className="btn btn-sm mq-solution-toggle" aria-expanded={showSolution} onClick={() => setShowSolution((v) => !v)}>
                  {showSolution ? 'Hide full solution' : 'Show full solution'}
                </button>
              </>
            ) : (
              <MathText as="p" className="muted-sm" style={{ margin: 0 }}>{question.explanation}</MathText>
            )}
            <div className="mq-rate-row" role="group" aria-label="How did this question feel?">
              <button type="button" className="btn btn-sm" aria-pressed={rating === 'easy'} onClick={() => setRating('easy')}>Too easy</button>
              <button type="button" className="btn btn-sm" aria-pressed={rating === 'hard'} onClick={() => setRating('hard')}>Too difficult</button>
              <button type="button" className="btn btn-sm" aria-pressed={rating === 'reported'} onClick={() => setRating('reported')}>Report a problem</button>
              {(rating === 'easy' || rating === 'hard') && <span className="muted-sm" role="status">Noted.</span>}
            </div>
            {rating === 'reported' && !reportRef && (
              <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                <textarea
                  aria-label="Describe the problem with this question"
                  placeholder="What looks wrong? (optional)"
                  value={reportDetail}
                  onChange={(e) => setReportDetail(e.target.value)}
                  rows={2}
                  style={{ flex: '1 1 220px', minWidth: 0 }}
                />
                <button
                  type="button" className="btn btn-sm btn-primary"
                  onClick={() => {
                    const ref = `RPT-${Date.now().toString(36).toUpperCase().slice(-6)}`;
                    saveReport({ ref, ts: Date.now(), questionId: question.id, skillId: question.skillId, detail: reportDetail.trim() });
                    setReportRef(ref);
                  }}
                >
                  Send report
                </button>
              </div>
            )}
            {reportRef && (
              <p className="muted-sm" style={{ marginTop: 8 }} role="status">
                Report {reportRef} saved.{' '}
                <button type="button" className="btn btn-sm" onClick={() => { removeReport(reportRef); setReportRef(null); setRating(null); setReportDetail(''); }}>Undo</button>
              </p>
            )}
            {onNext && <button type="button" className="btn btn-primary btn-sm" onClick={onNext} style={{ marginTop: 10 }}>Next question →</button>}
          </div>
        </div>
      )}
    </article>
  );
}
