import { Fragment, useMemo } from 'react';
import { getAllSkills } from '../../data/curriculum.js';
import usePrepStore from '../../state/usePrepStore.js';

const LEVEL_ORDER = { new: 0, familiar: 1, proficient: 2, mastered: 3 };
// Duolingo-style winding offsets (px from center), repeating.
const OFFSETS = [0, 32, 54, 32, 0, -32, -54, -32];
const ROW_H = 84;

function NodeIcon({ level, isCurrent }) {
  if (isCurrent) return <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5Z" /></svg>;
  if (level === 'mastered') return <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12.5 9.5 18 20 6.5" /></svg>;
  if (level === 'proficient') return <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.5 2.9 5.9 6.5.95-4.7 4.58 1.11 6.47L12 17.3l-5.81 3.1L7.3 13.93 2.6 9.35l6.5-.95Z" /></svg>;
  if (level === 'familiar') return <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2.4" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" /></svg>;
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4a2 2 0 0 0-2-2H6.5A2.5 2.5 0 0 0 4 4.5Z" /><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" /></svg>;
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
  const masteredCount = skills.filter((s) => state.mastery[s.id]?.level === 'mastered').length;
  // Flat offsets for every skill; each connector runs current-center -> next-center.
  const flat = groups.flatMap(([, unitSkills]) => unitSkills);
  const offsetById = new Map(flat.map((s, i) => [s.id, OFFSETS[i % OFFSETS.length]]));
  const nextOffsetById = new Map(flat.map((s, i) => [s.id, i + 1 < flat.length && groups.some(([, us]) => us.includes(s)) && flat[i + 1] && flat[i + 1].moduleTitle === s.moduleTitle ? OFFSETS[(i + 1) % OFFSETS.length] : null]));

  return (
    <section className="path-roadmap" aria-label="Learning path" style={{ backgroundImage: 'url(./assets/roadmap-background.png)' }}>
      <div className="path-banner">
        <div style={{ minWidth: 0 }}>
          <span className="path-banner-kicker">{state.selectedTrackId ? String(state.selectedTrackId).toUpperCase() : ''} · YOUR PATH</span>
          <div className="path-banner-title">{bannerUnit}</div>
          <div className="path-banner-sub">{masteredCount} of {skills.length} skills mastered</div>
        </div>
        <button type="button" className="path-guide-btn" aria-label={`Start: ${bannerSkill.title}`} onClick={() => navigate('learn', { trackId: state.selectedTrackId, skillId: bannerSkill.id })}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5Z" /></svg>
          Start: {bannerSkill.title}
        </button>
      </div>

      <ol className="path-list">
        {groups.map(([unit, unitSkills], gi) => (
          <Fragment key={unit}>
            {gi > 0 && <li className="path-divider" aria-hidden="true"><span>{unit}</span></li>}
            {unitSkills.map((s) => {
              const level = state.mastery[s.id]?.level || 'new';
              const isCurrent = recommended?.id === s.id;
              const off = offsetById.get(s.id) ?? 0;
              const nextOff = nextOffsetById.get(s.id);
              let link = null;
              if (nextOff != null) {
                const dx = nextOff - off;
                const len = Math.hypot(dx, ROW_H);
                const angle = Math.atan2(ROW_H, dx) * (180 / Math.PI);
                link = <span className="path-link" aria-hidden="true" style={{ left: `calc(50% + ${off}px)`, top: 32, width: len, transform: `rotate(${angle}deg)` }} />;
              }
              return (
                <li key={s.id} className="path-item">
                  {link}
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
      {skills.length <= 2 && <p className="muted-sm path-more-note">More skills for this path are being added.</p>}
    </section>
  );
}
