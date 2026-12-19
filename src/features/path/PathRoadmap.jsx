import { useMemo } from 'react';
import { getAllSkills } from '../../data/curriculum.js';
import { computeLevelInfo } from '../../state/store.js';
import AnimatedDragon from '../../components/AnimatedDragon.jsx';
import usePrepStore from '../../state/usePrepStore.js';

const LEVEL_ORDER = { new: 0, familiar: 1, proficient: 2, mastered: 3 };
const CURVE = [0, 46, 68, 46, 0, -46, -68, -46];

const UNIT_THEMES = [
  { bg: '#e0761b', lip: '#9e4a08', fg: '#1f0e06', node: '#e86842', nodeLip: '#a43b1d', nodeFg: '#ffffff' },
  { bg: '#1d8a78', lip: '#125a4e', fg: '#ffffff', node: '#25a38c', nodeLip: '#156758', nodeFg: '#ffffff' },
  { bg: '#7c4d9e', lip: '#522f6b', fg: '#ffffff', node: '#9561bc', nodeLip: '#623882', nodeFg: '#ffffff' },
];

const UNIT_PROPS = [
  './assets/sprites/decor-lantern.png',
  './assets/sprites/decor-telescope.png',
  './assets/sprites/decor-globe.png',
  './assets/sprites/decor-bookshelf.png',
  './assets/sprites/decor-fern.png',
];

function NodeIcon({ level, isCurrent, boss = false }) {
  if (boss) {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M5 3h14v2h3v4a5 5 0 0 1-5 5h-.42A6 6 0 0 1 13 17.92V20h4v2H7v-2h4v-2.08A6 6 0 0 1 7.42 14H7a5 5 0 0 1-5-5V5h3V3zm14 4v2.5A3 3 0 0 0 19 7zm-14 0H5v2.5A3 3 0 0 1 5 7z" />
      </svg>
    );
  }
  if (isCurrent) {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2.6l2.8 5.7 6.3.9-4.55 4.4 1.07 6.26L12 16.9l-5.62 2.96 1.07-6.26-4.55-4.4 6.3-.9L12 2.6z" />
      </svg>
    );
  }
  if (level === 'mastered') {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2.6l2.8 5.7 6.3.9-4.55 4.4 1.07 6.26L12 16.9l-5.62 2.96 1.07-6.26-4.55-4.4 6.3-.9L12 2.6z" />
      </svg>
    );
  }
  if (level === 'proficient') {
    return (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4.5 12.5 9.8 18 19.5 6.5" />
      </svg>
    );
  }
  if (level === 'familiar') {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2.4" />
        <path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7 11V7a5 5 0 0 1 10 0v4h3v9H4v-9h3zm2 0h6V7a3 3 0 0 0-6 0v4z" />
    </svg>
  );
}

/**
 * Duolingo-style vertical learning path: all units stacked continuously with
 * per-unit 3D colored banners, alternating S-curve tactile discs, a double-ring
 * active node with START pill, and zero-cost side-pocket sprite decorations
 * (hidden in Serious Exam Mode).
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

  if (!skills.length || !groups.length) return null;

  const trackShort = state.selectedTrackId ? String(state.selectedTrackId).toUpperCase() : '';
  const dragonLvl = computeLevelInfo(state.dragon.xp, state.dragon.species, state.dragon.everstoneEquipped ? state.dragon.everstoneStageId : null);

  return (
    <div className="path-roadmap" aria-label="Learning path">
      {groups.map(([unitTitle, unitSkills], unitIdx) => {
        const theme = UNIT_THEMES[unitIdx % UNIT_THEMES.length];
        const unitStyle = {
          '--unit-bg': theme.bg,
          '--unit-lip': theme.lip,
          '--unit-fg': theme.fg,
          '--unit-node': theme.node,
          '--unit-node-lip': theme.nodeLip,
          '--unit-node-fg': theme.nodeFg,
        };
        const masteredCount = unitSkills.filter((s) => state.mastery[s.id]?.level === 'mastered').length;
        const earnedStars = unitSkills.length
          ? Math.min(3, Math.round((masteredCount / unitSkills.length) * 3))
          : 0;
        const currentIdxInUnit = unitSkills.findIndex((s) => s.id === recommended?.id);
        const dir = unitIdx % 2 === 1 ? -1 : 1;
        const offsetFor = (i) => CURVE[i % CURVE.length] * dir;

        // Place dragon vignette opposite the current node; place prop vignette in
        // a separate empty pocket (on the boss row if the unit is short).
        const dragonSide = currentIdxInUnit >= 0 ? (offsetFor(currentIdxInUnit) >= 0 ? 'left' : 'right') : null;
        const bossOff = offsetFor(unitSkills.length);
        const midIdx = unitSkills.length >= 3 ? Math.floor(unitSkills.length / 2) : -1;
        const propOnMid = midIdx >= 0 && midIdx !== currentIdxInUnit;
        const propSide = propOnMid
          ? (offsetFor(midIdx) >= 0 ? 'left' : 'right')
          : (bossOff >= 0 ? 'left' : 'right');
        const resolvedPropSide = (!propOnMid && currentIdxInUnit === unitSkills.length - 1 && dragonSide === propSide)
          ? (propSide === 'left' ? 'right' : 'left')
          : propSide;
        const propSrc = UNIT_PROPS[unitIdx % UNIT_PROPS.length];

        return (
          <section key={unitTitle} className="path-unit" style={unitStyle} aria-label={`Unit ${unitIdx + 1}: ${unitTitle}`}>
            {unitIdx > 0 && (
              <div className="path-unit-divider">
                <span>{unitTitle}</span>
              </div>
            )}

            <div className="path-banner">
              <div className="path-banner-body">
                <span className="path-banner-kicker">{trackShort} · UNIT {unitIdx + 1}</span>
                <div className="path-banner-title" title={unitTitle}>{unitTitle}</div>
              </div>
              <button
                type="button"
                className="path-guide-action"
                aria-label={`Practice ${unitTitle}`}
                title={`Practice ${unitTitle}`}
                onClick={() => navigate('learn', { trackId: state.selectedTrackId, skillId: unitSkills[0].id })}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
                  <path d="M4 20.5V5.5" />
                  <path d="M8.5 8h7M8.5 12h7" />
                </svg>
              </button>
            </div>

            <div className="path-canvas">
              {!serious && (
                <div className="path-sparkles" aria-hidden="true">
                  <span className="path-spark s1" />
                  <span className="path-spark s2" />
                  <span className="path-spark s3" />
                  <span className="path-spark s4" />
                  <span className="path-spark s5" />
                  <span className="path-spark s6" />
                </div>
              )}

              <ol className="path-list path-steps">
                {unitSkills.map((s, i) => {
                  const level = state.mastery[s.id]?.level || 'new';
                  const isCurrent = recommended?.id === s.id;
                  const off = offsetFor(i);
                  const showDragonHere = !serious && isCurrent;
                  const showPropHere = !serious && propOnMid && i === midIdx;

                  return (
                    <li key={s.id} className="path-item" style={{ '--off': `${off}px` }}>
                      {showDragonHere && (
                        <div className={`path-side-vignette is-${dragonSide}`} aria-hidden="true">
                          <AnimatedDragon
                            species={state.dragon.species}
                            stageId={dragonLvl.stage.id}
                            className="path-side-dragon"
                          />
                          <div className="path-side-stars">
                            {[0, 1, 2].map((st) => (
                              <span key={st} className={st < earnedStars ? 'is-earned' : ''}>★</span>
                            ))}
                          </div>
                        </div>
                      )}
                      {showPropHere && (
                        <div className={`path-side-vignette is-${resolvedPropSide}`} aria-hidden="true">
                          <img src={propSrc} alt="" className="path-side-prop" />
                        </div>
                      )}
                      <div className="path-node-wrap">
                        {isCurrent && <span className="path-start-bubble">START</span>}
                        <div className={isCurrent ? 'path-ring-outer' : undefined}>
                          <button
                            type="button"
                            className={`path-node is-${level}${isCurrent ? ' is-current' : ''}`}
                            aria-label={`${s.title} — ${level === 'new' ? 'not started' : level}${isCurrent ? ', recommended next' : ''}`}
                            aria-current={isCurrent ? 'true' : undefined}
                            onClick={() => navigate('learn', { trackId: state.selectedTrackId, skillId: s.id })}
                          >
                            <NodeIcon level={level} isCurrent={isCurrent} />
                          </button>
                        </div>
                      </div>
                      <div className={`path-caption${isCurrent ? ' is-current' : ''}`}>{s.title}</div>
                    </li>
                  );
                })}

                <li className="path-item" style={{ '--off': `${bossOff}px` }}>
                  {!serious && !propOnMid && (
                    <div className={`path-side-vignette is-${resolvedPropSide}`} aria-hidden="true">
                      <img src={propSrc} alt="" className="path-side-prop" />
                    </div>
                  )}
                  <div className="path-node-wrap">
                    <button
                      type="button"
                      className="path-node path-node-boss"
                      aria-label={`${unitTitle} unit exam`}
                      title="Unit exam"
                      onClick={() => navigate('exam', { trackId: state.selectedTrackId })}
                    >
                      {serious ? (
                        <NodeIcon boss />
                      ) : (
                        <img src="./assets/sprites/icon-chest.png" alt="" className="path-chest-img" />
                      )}
                    </button>
                  </div>
                  <div className="path-caption">Unit exam</div>
                </li>
              </ol>
            </div>
          </section>
        );
      })}
    </div>
  );
}
