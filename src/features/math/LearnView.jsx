import { useMemo, useState } from 'react';
import { EXAM_TRACKS, getAllSkills, getTrackById } from '../../data/curriculum.js';
import { QUESTION_BANK } from '../../data/questions.js';
import MathText from '../../components/MathText.jsx';
import { renderConceptPlayer } from '../../components/LessonDiagrams.js';
import MathQuestionCard from './MathQuestionCard.jsx';
import usePrepStore from '../../state/usePrepStore.js';

const LEVEL_ORDER = { new: 0, familiar: 1, proficient: 2, mastered: 3 };
const LEVEL_DOT = { new: '○', familiar: '◐', proficient: '●', mastered: '✓' };
export const LEVEL_LABEL = { new: 'Not started', familiar: 'Learning', proficient: 'Confident', mastered: 'Mastered' };

/**
 * Learn tab (distilled F11–F13): one "Recommended next" action, skills grouped
 * by unit with progress dots, question-first layout (lesson behind a toggle),
 * and an explicit end-of-set summary instead of silent wrapping.
 */
export default function LearnView() {
  const state = usePrepStore((s) => s.state);
  const navigate = usePrepStore((s) => s.navigate);
  const [skillId, setSkillId] = useState(state.activeSkillId);
  const [qIdx, setQIdx] = useState(0);
  const [showLesson, setShowLesson] = useState(false);
  const [setCorrect, setSetCorrect] = useState(0);
  const [setDone, setSetDone] = useState(false);

  const skills = useMemo(() => getAllSkills(state.selectedTrackId), [state.selectedTrackId]);
  const skill = skills.find((s) => s.id === skillId) || skills[0];
  const questions = useMemo(() => [...QUESTION_BANK, ...(state.customQuestions || [])].filter((q) => q.skillId === skill?.id), [skill?.id, state.customQuestions]);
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

  const pickSkill = (id) => { setSkillId(id); setQIdx(0); setSetCorrect(0); setSetDone(false); setShowLesson(false); navigate(state.activeView, { skillId: id }); };

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
        <label className="muted-sm">Track{' '}
          <select className="lp-select" style={{ width: 'auto' }} value={state.selectedTrackId}
            onChange={(e) => {
              const nextSkills = getAllSkills(e.target.value);
              navigate('learn', { trackId: e.target.value, skillId: nextSkills[0]?.id });
              setSkillId(nextSkills[0]?.id); setShowLesson(false); setQIdx(0); setSetCorrect(0); setSetDone(false);
            }}>
            {EXAM_TRACKS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
        {recommended && (
          <button type="button" className="btn btn-sm btn-primary" onClick={() => pickSkill(recommended.id)}>
            Recommended next: {recommended.title} →
          </button>
        )}
      </div>

      <p className="muted-sm" style={{ margin: '0 0 10px' }}>Mastery: ○ Not started · ◐ Learning · ● Confident · ✓ Mastered</p>

      {groups.map(([unit, unitSkills]) => (
        <div key={unit} style={{ marginBottom: 10 }}>
          <h4 style={{ margin: '0 0 6px' }}>{unit}</h4>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {unitSkills.map((s) => {
              const m = state.mastery[s.id];
              return (
                <button key={s.id} type="button" aria-label={`${s.title}, ${LEVEL_LABEL[state.mastery[s.id]?.level || 'new']}`} className={`btn btn-sm ${skill?.id === s.id ? 'btn-primary' : ''}`} onClick={() => pickSkill(s.id)}>
                  {s.title} <span aria-label={`Level ${m?.level || 'new'}`}>{LEVEL_DOT[m?.level || 'new']}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {skill && (
        <>
          <p className="muted-sm" style={{ margin: '14px 0 8px' }}>
            <strong>{skill.title}</strong> · {mastery ? `${LEVEL_LABEL[mastery.level] || mastery.level} · ${mastery.correct}/${mastery.attempts} correct` : 'Not started'}
            {questions.length > 0 && !setDone && <> · Question {Math.min(qIdx + 1, questions.length)} of {questions.length}</>}
          </p>

          <button type="button" className="btn btn-sm" aria-expanded={showLesson} onClick={() => setShowLesson((v) => !v)} style={{ marginBottom: 12 }}>
            {showLesson ? 'Hide lesson' : 'Need the lesson? Show it'}
          </button>

          {showLesson && (
            <article className="card" style={{ marginBottom: 16 }}>
              <span className="card-tag">{getTrackById(state.selectedTrackId)?.shortName} lesson</span>
              {skill.lesson?.summary && <MathText as="p">{skill.lesson.summary}</MathText>}
              <ul className="clean-list">
                {(skill.lesson?.keyPoints || []).map((kp, i) => <li key={i}><MathText>{kp}</MathText></li>)}
              </ul>
              {skill.lesson?.diagramType && (
                <div style={{ marginTop: 12 }} role="img" aria-label={`${skill.title} diagram — see the worked example below for the same steps in text`} dangerouslySetInnerHTML={{ __html: renderConceptPlayer(skill.lesson.diagramType) }} />
              )}
              {skill.lesson?.workedExample && (
                <div className="math-snippet" style={{ marginTop: 12, display: 'block' }}>
                  <strong>Worked example</strong>
                  <MathText as="p">{skill.lesson.workedExample.problem}</MathText>
                  <ol className="clean-list" style={{ marginTop: 4 }}>
                    {skill.lesson.workedExample.steps.map((step, i) => <li key={i}><MathText>{step}</MathText></li>)}
                  </ol>
                </div>
              )}
            </article>
          )}

          {questions.length > 0 ? (
            setDone ? (
              <article className="card">
                <span className="card-tag">Set complete</span>
                <h3 style={{ marginTop: 0 }}>{setCorrect}/{questions.length} correct this set</h3>
                <p className="muted-sm">Mastery Box for “{skill.title}” updated: {LEVEL_LABEL[mastery?.level] || 'Learning'}.</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => { setQIdx(0); setSetCorrect(0); setSetDone(false); }}>Practice again</button>
                  {recommended && recommended.id !== skill.id && (
                    <button type="button" className="btn btn-sm" onClick={() => pickSkill(recommended.id)}>Next: {recommended.title} →</button>
                  )}
                </div>
              </article>
            ) : (
              <MathQuestionCard key={questions[qIdx % questions.length].id} question={questions[qIdx % questions.length]}
                skillTitle={skill.title}
                onAnswered={(correct) => { if (correct) setSetCorrect((n) => n + 1); }}
                onNext={() => { if (qIdx + 1 >= questions.length) setSetDone(true); else setQIdx((n) => n + 1); }} />
            )
          ) : (
            <p className="muted-sm">New questions for this skill are on the way — try another skill in the meantime.</p>
          )}
        </>
      )}
    </div>
  );
}
