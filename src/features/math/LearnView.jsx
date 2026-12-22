import { useMemo, useState } from 'react';
import { EXAM_TRACKS, getAllSkills, getTrackById } from '../../data/curriculum.js';
import { useTrackQuestions } from '../../data/questionLoader.js';
import MathText from '../../components/MathText.jsx';
import { renderConceptPlayer } from '../../components/LessonDiagrams.js';
import MathQuestionCard from './MathQuestionCard.jsx';
import SageMascot from '../../components/SageMascot.jsx';
import usePrepStore from '../../state/usePrepStore.js';

const LEVEL_ORDER = { new: 0, familiar: 1, proficient: 2, mastered: 3 };
export const LEVEL_LABEL = { new: 'Not started', familiar: 'Learning', proficient: 'Confident', mastered: 'Mastered' };
const LEVELS = ['new', 'familiar', 'proficient', 'mastered'];

/**
 * Learn tab (distilled F11–F13): one "Recommended next" action, skills grouped
 * by unit with progress dots, question-first layout (lesson behind a toggle),
 * and an explicit end-of-set summary instead of silent wrapping.
 */
export default function LearnView() {
  const state = usePrepStore((s) => s.state);
  const navigate = usePrepStore((s) => s.navigate);
  const toggleAssetsDrawer = usePrepStore((s) => s.toggleAssetsDrawer);
  const [skillId, setSkillId] = useState(state.activeSkillId);
  const [qIdx, setQIdx] = useState(0);
  const [showLesson, setShowLesson] = useState(false);
  const [results, setResults] = useState([]); // per-question outcomes this set: {questionId, prompt, correct, skipped}
  const [setDone, setSetDone] = useState(false);

  const skills = useMemo(() => getAllSkills(state.selectedTrackId), [state.selectedTrackId]);
  const skill = skills.find((s) => s.id === skillId) || skills[0];
  const trackQs = useTrackQuestions(state.selectedTrackId, state.customQuestions);
  const questions = useMemo(() => trackQs.filter((q) => q.skillId === skill?.id), [trackQs, skill?.id]);
  const mastery = skill ? state.mastery[skill.id] : null;

  const recommended = useMemo(() => {
    return [...skills].sort((a, b) => {
      const la = LEVEL_ORDER[state.mastery[a.id]?.level || 'new'];
      const lb = LEVEL_ORDER[state.mastery[b.id]?.level || 'new'];
      return la - lb;
    })[0];
  }, [skills, state.mastery]);

  const groups = useMemo(() => {
    const map = new Map();
    for (const s of skills) {
      if (!map.has(s.moduleTitle)) map.set(s.moduleTitle, []);
      map.get(s.moduleTitle).push(s);
    }
    return [...map.entries()];
  }, [skills]);

  const pickSkill = (id) => { setSkillId(id); setQIdx(0); setResults([]); setSetDone(false); setShowLesson(false); navigate(state.activeView, { skillId: id }); };
  const currentQ = questions.length ? questions[qIdx % questions.length] : null;
  const setCorrect = results.filter((r) => r.correct).length;
  const advance = () => { if (qIdx + 1 >= questions.length) setSetDone(true); else setQIdx((n) => n + 1); };
  const handleAnswered = (correct, meta) => {
    setResults((prev) => (prev.some((r) => r.questionId === (meta?.questionId || currentQ?.id)) ? prev : [...prev, { questionId: meta?.questionId || currentQ?.id, prompt: currentQ?.prompt, correct, skipped: false }]));
  };
  const handleSkip = () => {
    if (currentQ) setResults((prev) => [...prev, { questionId: currentQ.id, prompt: currentQ.prompt, correct: null, skipped: true }]);
    advance();
  };

  return (
    <div className="learn-view">
      <div className="learn-topbar" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
        <label className="muted-sm learn-track-label">Track{' '}
          <select className="lp-select" value={state.selectedTrackId}
            onChange={(e) => {
              const nextSkills = getAllSkills(e.target.value);
              navigate('learn', { trackId: e.target.value, skillId: nextSkills[0]?.id });
              setSkillId(nextSkills[0]?.id); setShowLesson(false); setQIdx(0); setResults([]); setSetDone(false);
            }}>
            {EXAM_TRACKS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
        {recommended && recommended.id !== skill?.id && (
          <button type="button" className="btn btn-sm" title={`Recommended next: ${recommended.title}`} onClick={() => pickSkill(recommended.id)}>
            Next: {recommended.title} →
          </button>
        )}
        <button type="button" className="btn btn-sm" onClick={() => toggleAssetsDrawer(true, 'calculator')} aria-label="Open calculator and formulas">Tools</button>
      </div>

      {skill && (
        <div className="learn-skill-block">
          <div className="learn-skill-head">
            <h2 className="learn-skill-title">{skill.title}</h2>
            <span className="tool-pill">{LEVEL_LABEL[mastery?.level] || 'New'}</span>
          </div>

          {questions.length > 0 ? (
            setDone ? (
              <article className="card">
                <div className="mascot-banner mascot-banner--center" style={{ marginBottom: 14 }}>
                  {state.mode !== 'serious' && (
                    <SageMascot
                      pose={(questions.length ? (setCorrect / questions.length) * 100 : 0) >= 70 ? 'cheer' : 'think'}
                      className="mascot-hero"
                    />
                  )}
                  <div style={{ minWidth: 0 }}>
                    <span className="card-tag">Set complete</span>
                    <h2 style={{ margin: '2px 0 0' }}>{setCorrect}/{questions.length} correct this set</h2>
                  </div>
                </div>
                <div className="set-stat-chips" style={{ justifyContent: 'center' }}>
                  <span className="tool-pill">Correct <strong>{setCorrect}/{questions.length}</strong></span>
                  <span className="tool-pill">Accuracy <strong>{questions.length ? Math.round((setCorrect / questions.length) * 100) : 0}%</strong></span>
                  <span className="tool-pill">Mastery now <strong>{LEVEL_LABEL[mastery?.level] || 'Learning'}</strong></span>
                </div>
                <div className="scorecard-tiles">
                  {results.map((r, i) => (
                    <div key={r.questionId} className={`scorecard-tile ${r.skipped ? 'is-skipped' : r.correct ? 'is-correct' : 'is-wrong'}`}>
                      <div className="scorecard-tile-head">
                        <span>Question {i + 1}</span>
                        <strong>{r.skipped ? 'Skipped' : r.correct ? 'Correct' : 'Wrong'}</strong>
                      </div>
                      <MathText as="p" className="muted-sm">{r.prompt || ''}</MathText>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => { setQIdx(0); setResults([]); setSetDone(false); }}>Practice again</button>
                  {recommended && recommended.id !== skill.id && (
                    <button type="button" className="btn btn-sm" onClick={() => pickSkill(recommended.id)}>Next: {recommended.title} →</button>
                  )}
                </div>
              </article>
            ) : (
              <>
                <div className="mq-set-progress">
                  <div className="mq-mobile-nav">
                    <button type="button" className="btn btn-sm" disabled={qIdx === 0} aria-label="Previous question" onClick={() => setQIdx((n) => Math.max(0, n - 1))}>←</button>
                    <div className="mq-mobile-track-wrap">
                      <span className="muted-sm">Q{qIdx + 1}/{questions.length} · {results.length} done</span>
                      <div className="mq-progress-track" aria-hidden="true">
                        <div className="mq-progress-fill" style={{ width: `${questions.length ? ((qIdx + 1) / questions.length) * 100 : 0}%` }} />
                      </div>
                    </div>
                    <button type="button" className="btn btn-sm" disabled={qIdx + 1 >= questions.length} aria-label="Next question" onClick={() => setQIdx((n) => Math.min(questions.length - 1, n + 1))}>→</button>
                  </div>
                  <ol className="mq-dots" role="progressbar" aria-label={`Set progress: ${results.length} of ${questions.length} answered, ${setCorrect} correct`} aria-valuemin="0" aria-valuemax={questions.length} aria-valuenow={results.length}>
                    {questions.map((q, i) => {
                      const r = results.find((x) => x.questionId === q.id);
                      const state = r ? (r.skipped ? 'skipped' : r.correct ? 'correct' : 'wrong') : i === qIdx ? 'current' : 'todo';
                      return (
                        <li key={q.id}>
                          <button
                            type="button"
                            className={`mq-dot is-${state}`}
                            title={`Question ${i + 1} of ${questions.length}`}
                            aria-label={`Question ${i + 1}: ${state === 'todo' ? 'not reached yet' : state}${i !== qIdx ? '. Tap to jump to this question' : ''}`}
                            aria-current={i === qIdx ? 'true' : undefined}
                            onClick={() => setQIdx(i)}
                          >
                            <span aria-hidden="true">{i + 1}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>
                <MathQuestionCard key={currentQ.id} question={currentQ}
                  skillTitle={skill.title}
                  onAnswered={handleAnswered}
                  onSkip={handleSkip}
                  onNext={advance} />
              </>
            )
          ) : (
            <p className="muted-sm">No questions for this skill yet — pick another skill.</p>
          )}

          <button type="button" className="btn btn-sm" aria-expanded={showLesson} onClick={() => setShowLesson((v) => !v)} style={{ marginTop: 14, marginBottom: 12 }}>
            {showLesson ? 'Hide lesson' : 'Show lesson'}
          </button>

          {showLesson && (
            <article className="card" style={{ marginBottom: 16 }}>
              <span className="card-tag">{getTrackById(state.selectedTrackId)?.shortName} lesson</span>
              {skill.lesson?.summary && <MathText as="p">{skill.lesson.summary}</MathText>}
              <ul className="clean-list">
                {(skill.lesson?.keyPoints || []).map((kp) => <li key={kp}><MathText>{kp}</MathText></li>)}
              </ul>
              {skill.lesson?.diagramType && (
                <div style={{ marginTop: 12 }} role="img" aria-label={`${skill.title} diagram — see the worked example below for the same steps in text`} dangerouslySetInnerHTML={{ __html: renderConceptPlayer(skill.lesson.diagramType) }} />
              )}
              {skill.lesson?.workedExample && (
                <div className="math-snippet" style={{ marginTop: 12, display: 'block' }}>
                  <strong>Worked example</strong>
                  <MathText as="p">{skill.lesson.workedExample.problem}</MathText>
                  <ol className="clean-list" style={{ marginTop: 4 }}>
                    {skill.lesson.workedExample.steps.map((step) => <li key={step}><MathText>{step}</MathText></li>)}
                  </ol>
                </div>
              )}
            </article>
          )}
        </div>
      )}

      <details className="learn-topics">
        <summary>All topics</summary>
        <div className="mastery-legend" aria-label="Mastery levels. Mastered = 3 different questions correct at 75%+ accuracy on this skill." title="Mastered = 3 different questions correct at 75%+ accuracy on this skill.">
          {LEVELS.map((lv) => (
            <span key={lv} className="mastery-legend-item">
              <span className={`mastery-swatch mastery-swatch--${lv}`} aria-hidden="true" />
              {LEVEL_LABEL[lv]}
            </span>
          ))}
        </div>
        <div className="learn-groups">
          {groups.map(([unit, unitSkills]) => (
            <div key={unit} style={{ marginBottom: 10 }}>
              <h2 style={{ margin: '0 0 6px', fontSize: '1rem' }}>{unit}</h2>
              <div className="learn-chips" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {unitSkills.map((s) => {
                  const m = state.mastery[s.id];
                  return (
                    <button key={s.id} type="button" aria-label={`${s.title}, ${LEVEL_LABEL[state.mastery[s.id]?.level || 'new']}`} className={`btn btn-sm skill-chip ${skill?.id === s.id ? 'btn-primary' : ''}`} onClick={() => pickSkill(s.id)}>
                      <span className={`mastery-swatch mastery-swatch--${m?.level || 'new'}`} aria-hidden="true" />
                      {s.title}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}
