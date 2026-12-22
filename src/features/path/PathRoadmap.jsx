import { useEffect, useMemo, useRef, useState } from 'react';
import { getAllSkills, getTrackById } from '../../data/curriculum.js';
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

// Dedicated roadmap-only scenic landmarks (never sold in the shop or placed in the room).
const ROADMAP_DECOS = [
  './assets/sprites/roadmap-campfire.webp',
  './assets/sprites/roadmap-signpost.webp',
  './assets/sprites/roadmap-tree.webp',
  './assets/sprites/roadmap-torch.webp',
];

function NodeIcon({ level, isCurrent, boss = false, size = 26 }) {
  if (boss) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M5 3h14v2h3v4a5 5 0 0 1-5 5h-.42A6 6 0 0 1 13 17.92V20h4v2H7v-2h4v-2.08A6 6 0 0 1 7.42 14H7a5 5 0 0 1-5-5V5h3V3zm14 4v2.5A3 3 0 0 0 19 7zm-14 0H5v2.5A3 3 0 0 1 5 7z" />
      </svg>
    );
  }
  if (isCurrent || level === 'mastered') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2.6l2.8 5.7 6.3.9-4.55 4.4 1.07 6.26L12 16.9l-5.62 2.96 1.07-6.26-4.55-4.4 6.3-.9L12 2.6z" />
      </svg>
    );
  }
  if (level === 'proficient') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4.5 12.5 9.8 18 19.5 6.5" />
      </svg>
    );
  }
  if (level === 'familiar') {
    return (
      <svg width={Math.max(18, size - 2)} height={Math.max(18, size - 2)} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2.4" />
        <path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg width={Math.max(18, size - 4)} height={Math.max(18, size - 4)} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7 11V7a5 5 0 0 1 10 0v4h3v9H4v-9h3zm2 0h6V7a3 3 0 0 0-6 0v4z" />
    </svg>
  );
}

/**
 * Visual-first vertical learning path: clean 3D icon nodes with no permanent
 * text captions. Tap any node to open its compact popover; tap the banner book
 * button to expand the unit's topic list; tap START to jump straight in.
 */
export default function PathRoadmap() {
  const state = usePrepStore((s) => s.state);
  const navigate = usePrepStore((s) => s.navigate);
  const serious = state.mode === 'serious';
  const [openNodeId, setOpenNodeId] = useState(null);
  const [openUnitIdx, setOpenUnitIdx] = useState(null);
  const rootRef = useRef(null);

  const skills = useMemo(() => getAllSkills(state.selectedTrackId), [state.selectedTrackId]);
  const upcomingSections = useMemo(
    () => (getTrackById(state.selectedTrackId)?.examSections || []).filter((sec) => !skills.some((s) => s.sectionId === sec.id)),
    [state.selectedTrackId, skills],
  );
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

  useEffect(() => {
    setOpenNodeId(null);
    setOpenUnitIdx(null);
  }, [state.selectedTrackId]);

  useEffect(() => {
    if (!openNodeId) return undefined;
    const onDown = (e) => {
      if (!e.target.closest?.('.path-node-wrap') && !e.target.closest?.('.path-popover')) {
        setOpenNodeId(null);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpenNodeId(null);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [openNodeId]);

  if (!skills.length || !groups.length) return null;

  const dragonLvl = computeLevelInfo(state.dragon.xp, state.dragon.species, state.dragon.everstoneEquipped ? state.dragon.everstoneStageId : null);

  return (
    <div className="path-roadmap" ref={rootRef} aria-label="Learning path">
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

        const dragonSide = currentIdxInUnit >= 0 ? (offsetFor(currentIdxInUnit) >= 0 ? 'left' : 'right') : null;
        const isChapterEnd = unitIdx === groups.length - 1;
        const unitUpcoming = isChapterEnd ? upcomingSections : [];
        const bossOff = offsetFor(unitSkills.length + unitUpcoming.length);
        const midIdx = unitSkills.length >= 3 ? Math.floor(unitSkills.length / 2) : -1;
        const propOnMid = midIdx >= 0 && midIdx !== currentIdxInUnit;
        const propSide = propOnMid
          ? (offsetFor(midIdx) >= 0 ? 'left' : 'right')
          : (bossOff >= 0 ? 'left' : 'right');
        const resolvedPropSide = (!propOnMid && currentIdxInUnit === unitSkills.length - 1 && dragonSide === propSide)
          ? (propSide === 'left' ? 'right' : 'left')
          : propSide;
        const propSrc = ROADMAP_DECOS[unitIdx % ROADMAP_DECOS.length];
        const topicsOpen = openUnitIdx === unitIdx;
        const bossId = `boss:${unitIdx}`;

        return (
          <section key={unitTitle} className="path-unit" style={unitStyle} aria-label={`Unit ${unitIdx + 1}: ${unitTitle}`}>
            {unitIdx > 0 && (
              <div className="path-unit-divider">
                <span>{unitTitle}</span>
              </div>
            )}

            <div className="path-banner">
              <div className="path-banner-body">
                <span className="path-unit-badge">Unit {unitIdx + 1}</span>
                <div className="path-banner-title" title={unitTitle}>{unitTitle}</div>
              </div>
              <button
                type="button"
                className={`path-guide-action${topicsOpen ? ' is-open' : ''}`}
                aria-expanded={topicsOpen}
                aria-label={`Topics in ${unitTitle}`}
                title={`Topics in ${unitTitle}`}
                onClick={() => setOpenUnitIdx((v) => (v === unitIdx ? null : unitIdx))}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
                  <path d="M4 20.5V5.5" />
                  <path d="M8.5 8h7M8.5 12h7" />
                </svg>
              </button>
            </div>

            {topicsOpen && (
              <ul className="path-unit-topics" aria-label={`${unitTitle} topics`}>
                {unitSkills.map((s) => {
                  const lvl = state.mastery[s.id]?.level || 'new';
                  const isRec = recommended?.id === s.id;
                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        className="path-topic-row"
                        onClick={() => { setOpenUnitIdx(null); navigate('learn', { trackId: state.selectedTrackId, skillId: s.id }); }}
                      >
                        <span className={`path-topic-dot is-${lvl}${isRec ? ' is-current' : ''}`} aria-hidden="true">
                          <NodeIcon level={lvl} isCurrent={isRec} size={16} />
                        </span>
                        <span className="path-topic-title">{s.title}</span>
                        <span className="path-topic-arrow" aria-hidden="true">→</span>
                      </button>
                    </li>
                  );
                })}
                <li>
                  <button
                    type="button"
                    className="path-topic-row"
                    onClick={() => { setOpenUnitIdx(null); navigate('exam', { trackId: state.selectedTrackId }); }}
                  >
                    <span className="path-topic-dot is-boss" aria-hidden="true">
                      <NodeIcon boss size={16} />
                    </span>
                    <span className="path-topic-title">{isChapterEnd ? 'Chapter Finale' : 'Unit exam'}</span>
                    <span className="path-topic-arrow" aria-hidden="true">→</span>
                  </button>
                </li>
              </ul>
            )}

            <div className="path-canvas">
              <ol className="path-list path-steps">
                {unitSkills.map((s, i) => {
                  const level = state.mastery[s.id]?.level || 'new';
                  const isCurrent = recommended?.id === s.id;
                  const off = offsetFor(i);
                  const showDragonHere = !serious && isCurrent;
                  const showPropHere = !serious && propOnMid && i === midIdx;
                  const isOpen = openNodeId === s.id;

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
                          <img src={propSrc} alt="" className="path-side-prop" loading="lazy" decoding="async" />
                        </div>
                      )}
                      <div className="path-node-wrap">
                        {isCurrent && (
                          <button
                            type="button"
                            className="path-start-bubble"
                            onClick={() => navigate('learn', { trackId: state.selectedTrackId, skillId: s.id })}
                          >
                            START
                          </button>
                        )}
                        <button
                          type="button"
                          className={`path-node is-${level}${isCurrent ? ' is-current' : ''}`}
                          aria-expanded={isOpen}
                          aria-label={`${s.title} — ${level === 'new' ? 'not started' : level}${isCurrent ? ', recommended next' : ''}`}
                          aria-current={isCurrent ? 'true' : undefined}
                          title={s.title}
                          onClick={() => setOpenNodeId((prev) => (prev === s.id ? null : s.id))}
                        >
                          <NodeIcon level={level} isCurrent={isCurrent} />
                        </button>
                      </div>
                      {isOpen && (
                        <div className="path-popover" role="dialog" aria-label={s.title}>
                          <strong className="path-popover-title">{s.title}</strong>
                          <button
                            type="button"
                            className="path-popover-btn"
                            onClick={() => { setOpenNodeId(null); navigate('learn', { trackId: state.selectedTrackId, skillId: s.id }); }}
                          >
                            Start →
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}

                {unitUpcoming.map((sec, idx) => {
                  const secId = `upcoming:${unitIdx}:${sec.id}`;
                  const secOff = offsetFor(unitSkills.length + idx);
                  const isOpen = openNodeId === secId;
                  return (
                    <li key={sec.id} className="path-item" style={{ '--off': `${secOff}px` }}>
                      <div className="path-node-wrap">
                        <button
                          type="button"
                          className="path-node is-upcoming"
                          aria-expanded={isOpen}
                          aria-label={`${sec.name} — coming soon`}
                          title={`${sec.name} (coming soon)`}
                          onClick={() => setOpenNodeId((prev) => (prev === secId ? null : secId))}
                        >
                          <NodeIcon level="new" isCurrent={false} />
                        </button>
                      </div>
                      {isOpen && (
                        <div className="path-popover" role="dialog" aria-label={sec.name}>
                          <strong className="path-popover-title">{sec.name}</strong>
                          <span className="path-popover-sub">Coming soon</span>
                          <button
                            type="button"
                            className="path-popover-btn"
                            onClick={() => { setOpenNodeId(null); navigate('exam', { trackId: state.selectedTrackId }); }}
                          >
                            Practice in Exam →
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}

                <li className="path-item" style={{ '--off': `${bossOff}px` }}>
                  {!serious && !propOnMid && (
                    <div className={`path-side-vignette is-${resolvedPropSide}`} aria-hidden="true">
                      <img src={propSrc} alt="" className="path-side-prop" loading="lazy" decoding="async" />
                    </div>
                  )}
                  <div className="path-node-wrap">
                    <button
                      type="button"
                      className={`path-node path-node-boss${!serious && isChapterEnd ? ' path-node-chapter-chest' : ''}`}
                      aria-expanded={openNodeId === bossId}
                      aria-label={isChapterEnd ? `${unitTitle} chapter finale` : `${unitTitle} unit exam`}
                      title={isChapterEnd ? 'Chapter Finale' : 'Unit exam'}
                      onClick={() => setOpenNodeId((prev) => (prev === bossId ? null : bossId))}
                    >
                      {!serious && isChapterEnd ? (
                        <img src="./assets/sprites/roadmap-chest.webp" alt="" className="path-chapter-chest-img" loading="lazy" decoding="async" />
                      ) : (
                        <NodeIcon boss />
                      )}
                    </button>
                  </div>
                  {openNodeId === bossId && (
                    <div className="path-popover" role="dialog" aria-label={isChapterEnd ? `${unitTitle} chapter finale` : `${unitTitle} unit exam`}>
                      <strong className="path-popover-title">{unitTitle} — {isChapterEnd ? 'Chapter Finale' : 'Unit exam'}</strong>
                      <button
                        type="button"
                        className="path-popover-btn"
                        onClick={() => { setOpenNodeId(null); navigate('exam', { trackId: state.selectedTrackId }); }}
                      >
                        Start →
                      </button>
                    </div>
                  )}
                </li>
              </ol>
            </div>
          </section>
        );
      })}
    </div>
  );
}
