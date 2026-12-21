import { useEffect, useMemo, useState } from 'react';
import usePrepStore from '../../state/usePrepStore.js';
import { getQuestionOfTheDay, qotdCompletedToday, buildQotdBoard } from '../../data/qotd.js';
import MathText from '../../components/MathText.jsx';
import SageMascot from '../../components/SageMascot.jsx';
import { shuffleOptions } from '../../utils/shuffleOptions.js';

export default function QotdCard() {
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
          <div className="mascot-banner">
            {state.mode !== 'serious' && (
              <SageMascot pose={picked === displayed.correctIndex || (done && state.qotd?.correct) ? 'cheer' : 'oops'} className="mascot-sm" />
            )}
            <div style={{ minWidth: 0 }}>
              <p style={{ margin: 0, fontWeight: 700 }}>
                {timedOut ? "Time's up." : picked === displayed.correctIndex || (done && state.qotd?.correct) ? 'Correct.' : 'Not quite. Effort XP earned.'}
              </p>
              {done && state.qotd?.correct && (state.qotd?.solveSecs ?? 99) <= 15 && <p className="qotd-quota-line">Quota hit in {state.qotd.solveSecs}s — +50 XP</p>}
              {done && state.qotd?.rank === 1 && <p className="qotd-gift-line">First place! Gift: +3 Starberries · 2× XP on your next Learn answer</p>}
              <MathText as="p" style={{ margin: '6px 0 0' }}>{qotd.explanation}</MathText>
            </div>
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
