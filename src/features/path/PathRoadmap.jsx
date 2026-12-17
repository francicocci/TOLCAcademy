import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { getAllSkills } from '../../data/curriculum.js';
import { computeLevelInfo } from '../../state/store.js';
import AnimatedDragon from '../../components/AnimatedDragon.jsx';
import usePrepStore from '../../state/usePrepStore.js';

const LEVEL_ORDER = { new: 0, familiar: 1, proficient: 2, mastered: 3 };

function NodeIcon({ level, isCurrent, boss = false }) {
  if (boss) return <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 3h14v2h3v4a5 5 0 0 1-5 5h-.42A6 6 0 0 1 13 17.92V20h4v2H7v-2h4v-2.08A6 6 0 0 1 7.42 14H7a5 5 0 0 1-5-5V5h3V3zm14 4v2.5A3 3 0 0 0 19 7zm-14 0H5v2.5A3 3 0 0 1 5 7z" /></svg>;
  if (isCurrent) return <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5Z" /></svg>;
  if (level === 'mastered' || level === 'proficient') return <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12.5 9.5 18 20 6.5" /></svg>;
  if (level === 'familiar') return <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2.4" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" /></svg>;
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 11V7a5 5 0 0 1 10 0v4h3v9H4v-9h3zm2 0h6V7a3 3 0 0 0-6 0v4z" /></svg>;
}

/**
 * Learning path (Stitch pattern, adaptive): one unit at a time in a card —
 * unit banner with prev/next chevrons, sine S-curve of skill nodes drawn
 * from the unit's skills, a dashed SVG connector through the node centers,
 * START pill + pulsing ring + dragon companion on the recommended node,
 * and a unit-exam boss node at the end. Works for units of any length.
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

  const [viewed, setViewed] = useState(0);
  const canvasRef = useRef(null);
  const svgRef = useRef(null);

  // Show the recommended skill's unit first; reset when the track changes.
  useEffect(() => {
    const gi = groups.findIndex(([u]) => u === recommended?.moduleTitle);
    setViewed(gi >= 0 ? gi : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.selectedTrackId]);

  const unitIdx = Math.min(viewed, Math.max(0, groups.length - 1));

  // Dashed S-curve through the node centers (recomputed on unit/resize).
  useLayoutEffect(() => {
    const draw = () => {
      const canvas = canvasRef.current;
      const svg = svgRef.current;
      if (!canvas || !svg) return;
      const dots = canvas.querySelectorAll('[data-node-dot]');
      if (dots.length < 2) { svg.innerHTML = ''; return; }
      const cRect = canvas.getBoundingClientRect();
      svg.setAttribute('viewBox', `0 0 ${cRect.width} ${cRect.height}`);
      const pts = [...dots].map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - cRect.left + r.width / 2, y: r.top - cRect.top + r.height / 2 };
      });
      let d = `M ${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i < pts.length; i += 1) {
        const p0 = pts[i - 1];
        const p1 = pts[i];
        const midY = (p0.y + p1.y) / 2;
        d += ` C ${p0.x} ${midY}, ${p1.x} ${midY}, ${p1.x} ${p1.y}`;
      }
      svg.innerHTML = `<path d="${d}" fill="none" stroke="currentColor" stroke-opacity="0.25" stroke-width="5" stroke-linecap="round" stroke-dasharray="6 8" />`;
    };
    draw();
    const raf = requestAnimationFrame(draw);
    const late = setTimeout(draw, 450); // after fonts/images settle the node boxes
    window.addEventListener('resize', draw);
    return () => { cancelAnimationFrame(raf); clearTimeout(late); window.removeEventListener('resize', draw); };
  }, [unitIdx, state.selectedTrackId]);

  if (!skills.length || !groups.length) return null;
  const dragonLvl = computeLevelInfo(state.dragon.xp, state.dragon.species, state.dragon.everstoneEquipped ? state.dragon.everstoneStageId : null);
  const [unit, unitSkills] = groups[unitIdx];
  const masteredInUnit = unitSkills.filter((s) => state.mastery[s.id]?.level === 'mastered').length;
  const offsetFor = (i) => Math.round(Math.sin(i * 1.15) * 46);

  return (
    <section className="path-roadmap" aria-label="Learning path">
      <div className="path-banner">
        <div style={{ minWidth: 0, flex: 1 }}>
          <span className="path-banner-kicker">{state.selectedTrackId ? String(state.selectedTrackId).toUpperCase() : ''} · UNIT {unitIdx + 1} OF {groups.length} · {unitSkills.length} {unitSkills.length === 1 ? 'STEP' : 'STEPS'}</span>
          <div className="path-banner-title" title={unit}>{unit}</div>
          <div className="path-banner-sub">{masteredInUnit} of {unitSkills.length} mastered in this unit</div>
        </div>
        {groups.length > 1 && (
        <div className="path-banner-nav">
          <button type="button" className="path-guide-btn path-unit-btn" disabled={unitIdx <= 0} aria-label="Previous unit" title="Previous unit" onClick={() => setViewed(unitIdx - 1)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m14 6-6 6 6 6" /></svg>
          </button>
          <button type="button" className="path-guide-btn path-unit-btn" disabled={unitIdx >= groups.length - 1} aria-label="Next unit" title="Next unit" onClick={() => setViewed(unitIdx + 1)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m10 6 6 6-6 6" /></svg>
          </button>
        </div>
        )}
      </div>

      <div className="path-canvas" ref={canvasRef}>
        <svg ref={svgRef} className="path-svg" aria-hidden="true" />
        <ol className={`path-list path-steps${unitSkills.length <= 2 ? ' path-steps-compact' : ''}`}>
          {unitSkills.map((s, i) => {
            const level = state.mastery[s.id]?.level || 'new';
            const isCurrent = recommended?.id === s.id;
            const off = offsetFor(i);
            return (
              <li key={s.id} className="path-item" style={{ '--off': `${off}px` }}>
                <div className="path-node-wrap" style={{ transform: `translateX(${off}px)` }}>
                  {isCurrent && <span className="path-start-bubble">START</span>}
                  {!serious && isCurrent && (
                    <AnimatedDragon
                      species={state.dragon.species}
                      stageId={dragonLvl.stage.id}
                      className="path-mascot"
                      style={off >= 0 ? { left: '-64px', right: 'auto' } : { right: '-64px', left: 'auto' }}
                    />
                  )}
                  <button
                    type="button"
                    data-node-dot="true"
                    className={`path-node is-${level}${isCurrent ? ' is-current' : ''}`}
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
          <li className="path-item" style={{ '--off': `${offsetFor(unitSkills.length)}px` }}>
            <div className="path-node-wrap" style={{ transform: `translateX(${offsetFor(unitSkills.length)}px` }}>
              <button
                type="button"
                data-node-dot="true"
                className="path-node path-node-boss"
                aria-label={`${unit} unit exam`}
                title="Unit exam"
                onClick={() => navigate('exam', { trackId: state.selectedTrackId })}
              >
                <NodeIcon boss />
              </button>
            </div>
            <div className="path-caption">Unit exam</div>
          </li>
        </ol>
      </div>
    </section>
  );
}
