import { useMemo, useState } from 'react';
import { EXAM_TRACKS, getAllSkills, getTrackById } from '../../data/curriculum.js';
import { QUESTION_BANK } from '../../data/questions.js';
import MathText from '../../components/MathText.jsx';
import MathQuestionCard from './MathQuestionCard.jsx';
import usePrepStore from '../../state/usePrepStore.js';

/** Learn tab: curriculum tracks → skill lesson (summary, key points, worked example) → practice engine. */
export default function LearnView() {
  const state = usePrepStore((s) => s.state);
  const navigate = usePrepStore((s) => s.navigate);
  const [skillId, setSkillId] = useState(state.activeSkillId);
  const [qIdx, setQIdx] = useState(0);

  const skills = useMemo(() => getAllSkills(state.selectedTrackId), [state.selectedTrackId]);
  const skill = skills.find((s) => s.id === skillId) || skills[0];
  const questions = useMemo(
    () => QUESTION_BANK.filter((q) => q.skillId === skill?.id),
    [skill?.id],
  );
  const mastery = skill ? state.mastery[skill.id] : null;

  const pickSkill = (id) => { setSkillId(id); setQIdx(0); navigate(state.activeView, { skillId: id }); };

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }} role="tablist" aria-label="Exam tracks">
        {EXAM_TRACKS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={state.selectedTrackId === t.id}
            className={`btn btn-sm ${state.selectedTrackId === t.id ? 'btn-primary' : ''}`}
            onClick={() => { navigate('learn', { trackId: t.id }); setQIdx(0); }}>
            {t.shortName}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {skills.map((s) => (
          <button key={s.id} type="button" className={`btn btn-sm ${skill?.id === s.id ? 'btn-primary' : ''}`} onClick={() => pickSkill(s.id)}>
            {s.title}{state.mastery[s.id]?.level === 'mastered' ? ' ✓' : ''}
          </button>
        ))}
      </div>

      {skill && (
        <>
          <article className="card" style={{ marginBottom: 16 }}>
            <span className="card-tag">{getTrackById(state.selectedTrackId)?.shortName} · {mastery ? `${mastery.level} · ${mastery.correct}/${mastery.attempts}` : 'New skill'}</span>
            <h3 style={{ marginTop: 0 }}>{skill.title}</h3>
            {skill.lesson?.summary && <MathText as="p">{skill.lesson.summary}</MathText>}
            <ul className="clean-list">
              {(skill.lesson?.keyPoints || []).map((kp, i) => <li key={i}><MathText>{kp}</MathText></li>)}
            </ul>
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

          {questions.length > 0 ? (
            <MathQuestionCard key={questions[qIdx % questions.length].id} question={questions[qIdx % questions.length]} onNext={() => setQIdx((n) => n + 1)} />
          ) : (
            <p className="muted-sm">No seeded questions for this skill yet — see Module Builder parity note in docs/MIGRATION.md.</p>
          )}
        </>
      )}
    </div>
  );
}
