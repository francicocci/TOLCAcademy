import { Fragment, useMemo } from 'react';
import { getAllSkills } from '../../data/curriculum.js';
import usePrepStore from '../../state/usePrepStore.js';

const LEVEL_ORDER = { new: 0, familiar: 1, proficient: 2, mastered: 3 };
// Duolingo-style winding offsets (px from center), repeating.
const OFFSETS = [0, 20, 34, 20, 0, -20, -34, -20];
const ROW_H = 84;

function NodeIcon({ level, isCurrent }) {
  if (isCurrent) return <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ marginLeft: -2 }}><path d="M7 4.5v15l13-7.5Z" /></svg>;
  if (level === 'mastered') return <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12.5 9.5 18 20 6.5" /></svg>;
  if (level === 'proficient') return <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.5 2.9 5.9 6.5.95-4.7 4.58 1.11 6.47L12 17.3l-5.81 3.1L7.3 13.93 2.6 9.35l6.5-.95Z" /></svg>;
  if (level === 'familiar') return <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2.4" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" /></svg>;
  return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="2.2" /><circle cx="12" cy="12" r="1.8" fill="currentColor" /></svg>;
}

/**
 * Duolingo-style learning roadmap for Overview: section banner + winding
 * skill nodes (mastered / confident / learning / not-started), the next
 * recommended skill carries the START bubble. Nodes navigate to Learn.
 */
export default function PathRoadmap() {
  const state = usePrepStore((s) => s.state);
  const navigate = usePrepStore((s) => s.navigate);
  const serious = state.mode === 'serious';
  const skills = useMemo(() => getAllSkills(state.selectedTrackId), [state.selectedTrackId]);
  const recommended = useMemo(
    () => [...skills].sort((a, b) => (LEVEL_ORDER[state.mastery[a.id]?.level || 'new'] - LEVEL_ORDER[state.mastery[b.id]?.level || 'new']))[0],
    [skills, state.mastery],
  );
  const groups = useMemo(() => {
    const map = new Map();
    for (const s of skills) {
      if (!map.has(s.moduleTitle)) map.set(s.moduleTitle, []);
      map.get(s.moduleTitle).push(s);
    }
    return [...map.entries()];
  }, [skills]);

  if (!skills.length) return null;
  const bannerSkill = recommended || skills[0];
  const bannerUnit = bannerSkill.moduleTitle;
  const unitIdx = Math.max(0, groups.findIndex(([u]) => u === bannerUnit));
  const scrollToUnit = (i) => {
    const el = document.getElementById(`path-unit-${i}`) || document.querySelector('.path-roadmap');
    el?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  };
  const masteredCount = skills.filter((s) => state.mastery[s.id]?.level === 'mastered').length;
  // Node offsets along the winding path (the artwork's stone trail is the
  // connector — no drawn segments needed).
  const flat = groups.flatMap(([, unitSkills]) => unitSkills);
  const offsetById = new Map(flat.map((s, i) => [s.id, OFFSETS[i % OFFSETS.length]]));

  return (
    <section className="path-roadmap" aria-label="Learning path" style={{ backgroundImage: 'url(./assets/roadmap-background.png)' }}>
      <div className="path-banner">
        <div style={{ minWidth: 0 }}>
          <span className="path-banner-kicker">{state.selectedTrackId ? String(state.selectedTrackId).toUpperCase() : ''} · UNIT {unitIdx + 1} OF {groups.length}</span>
          <div className="path-banner-title">{bannerUnit}</div>
          <div className="path-banner-sub">{masteredCount} of {skills.length} skills mastered</div>
        </div>
        <button type="button" className="path-guide-btn path-unit-btn" disabled={unitIdx <= 0} aria-label="Previous unit" title="Previous unit" onClick={() => scrollToUnit(unitIdx - 1)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m14 6-6 6 6 6" /></svg>
        </button>
        <button type="button" className="path-guide-btn path-unit-btn" disabled={unitIdx >= groups.length - 1} aria-label="Next unit" title="Next unit" onClick={() => scrollToUnit(unitIdx + 1)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m10 6 6 6-6 6" /></svg>
        </button>
        <button type="button" className="path-guide-btn" aria-label={`Start: ${bannerSkill.title}`} onClick={() => navigate('learn', { trackId: state.selectedTrackId, skillId: bannerSkill.id })}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5Z" /></svg>
          Start: {bannerSkill.title}
        </button>
      </div>

      <ol className="path-list">
        {groups.map(([unit, unitSkills], gi) => (
          <Fragment key={unit}>
            {gi > 0 && <li className="path-divider" id={`path-unit-${gi}`} aria-hidden="true"><span>{unit}</span></li>}
            {unitSkills.map((s) => {
              const level = state.mastery[s.id]?.level || 'new';
              const isCurrent = recommended?.id === s.id;
              const off = offsetById.get(s.id) ?? 0;
              return (
                <li key={s.id} className="path-item" style={{ '--off': `${off}px` }}>
                  <div className="path-node-wrap" style={{ transform: `translateX(${off}px)` }}>
                    {isCurrent && <span className="path-start-bubble">START</span>}
                    {!serious && isCurrent && <img className="path-mascot" src="./assets/sprites/icon-dragon-head-cut.png?v=1" alt="" aria-hidden="true" />}
                    <button
                      type="button"
                      className={`path-node is-${level}${isCurrent ? ' is-current' : ''}`}
                      style={{ '--off': `${off}px` }}
                      aria-label={`${s.title} — ${level === 'new' ? 'not started' : level}${isCurrent ? ', recommended next' : ''}`}
                      aria-current={isCurrent ? 'true' : undefined}
                      onClick={() => navigate('learn', { trackId: state.selectedTrackId, skillId: s.id })}
                    >
                      <NodeIcon level={level} isCurrent={isCurrent} />
                    </button>
                  </div>
                  <div className={`path-caption${isCurrent ? ' is-current' : ''}`}>{s.title}</div>
                </li>
              );
            })}
          </Fragment>
        ))}
      </ol>
    </section>
  );
}
