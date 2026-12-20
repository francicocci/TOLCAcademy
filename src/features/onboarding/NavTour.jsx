import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import SageMascot from '../../components/SageMascot.jsx';

const DONE_KEY = 'prepdragon-nav-tour:v1';

function findTab(viewId) {
  const btns = [...document.querySelectorAll(`[data-tour-tab="${viewId}"]`)];
  return btns.find((b) => {
    const r = b.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }) || null;
}

const STEPS = [
  { title: 'Welcome!', body: 'Tap any circle on your path to open a topic.', pose: 'idle', view: 'dashboard', find: () => document.querySelector('.path-node.is-current') || findTab('dashboard') },
  { title: 'Home', body: 'Your learning path and quick drills live here.', pose: 'explain', view: 'dashboard', find: () => findTab('dashboard') },
  { title: 'Learn', body: 'Practice step by step. Every try earns XP.', pose: 'explain', view: 'learn', find: () => findTab('learn') },
  { title: 'Dragon Room', body: 'Feed, pet, and decorate for your dragon.', pose: 'cheer', view: 'sanctuary', find: () => findTab('sanctuary') },
  { title: 'Exam', body: 'Timed simulations with real scoring rules.', pose: 'think', view: 'exam', find: () => findTab('exam') },
  { title: 'Dragon Shop', body: 'Spend Starberries on food, furniture, and accessories.', pose: 'cheer', view: 'dashboard', find: () => document.querySelector('.shop-header-btn') },
  { title: 'Profile', body: 'Switch avatars, exam tracks, and daily goals.', pose: 'idle', view: 'dashboard', find: () => document.querySelector('.profile-avatar-btn') },
  { title: 'Dragon or Serious', body: 'Switch to Serious anytime for distraction-free exams.', pose: 'explain', view: 'dashboard', find: () => document.querySelector('.mode-segmented') },
];

/** Non-blocking spotlight-cutout popover tour guided by Sage Scholar.
 *  Highlights real controls with a crisp zero-blur cutout and lets users tap
 *  and try the highlighted button directly while reading the popover. */
export default function NavTour({ onClose, onNavigate }) {
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState(null);
  const popRef = useRef(null);
  const last = step === STEPS.length - 1;
  const cur = STEPS[step];

  const close = () => {
    try { localStorage.setItem(DONE_KEY, JSON.stringify({ ts: Date.now() })); } catch { /* private mode */ }
    onClose();
  };

  useEffect(() => {
    if (cur.view) onNavigate?.(cur.view);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useLayoutEffect(() => {
    let alive = true;
    const measure = () => {
      if (!alive) return;
      const el = cur.find();
      if (!el) { setRect(null); return; }
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) { setRect(null); return; }
      setRect({ top: r.top, left: r.left, width: r.width, height: r.height, bottom: r.bottom, right: r.right });
    };
    measure();
    const raf = requestAnimationFrame(measure);
    const t = setTimeout(measure, 140);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    popRef.current?.focus({ preventScroll: true });
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(t);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const vw = typeof window === 'undefined' ? 390 : window.innerWidth;
  const vh = typeof window === 'undefined' ? 844 : window.innerHeight;
  const popW = Math.min(350, vw - 24);

  let popoverStyle = { width: `${popW}px` };
  let arrowSide = null;
  let spotStyle = null;

  if (rect) {
    const pad = 6;
    spotStyle = {
      top: `${Math.max(0, rect.top - pad)}px`,
      left: `${Math.max(0, rect.left - pad)}px`,
      width: `${Math.min(vw, rect.width + pad * 2)}px`,
      height: `${Math.min(vh, rect.height + pad * 2)}px`,
    };
    const centerX = rect.left + rect.width / 2;
    const left = Math.max(12, Math.min(vw - popW - 12, centerX - popW / 2));
    const arrowX = Math.max(24, Math.min(popW - 24, centerX - left));
    const spaceBelow = vh - rect.bottom;
    const spaceAbove = rect.top;
    const placeBelow = rect.bottom + 240 <= vh || spaceBelow >= spaceAbove;
    arrowSide = placeBelow ? 'top' : 'bottom';
    popoverStyle = {
      width: `${popW}px`,
      left: `${left}px`,
      '--arrow-x': `${arrowX}px`,
      ...(placeBelow
        ? { top: `${Math.max(12, Math.min(vh - 230, rect.bottom + 14))}px` }
        : { bottom: `${Math.max(12, Math.min(vh - 230, vh - rect.top + 14))}px` }),
    };
  }

  return createPortal(
    <>
      <div className={`tour-blocker${!rect ? ' is-dimmed' : ''}`} aria-hidden="true" />
      {spotStyle && <div className="tour-spotlight" style={spotStyle} aria-hidden="true" />}
      <div
        ref={popRef}
        tabIndex={-1}
        className={`tour-popover${rect ? ' is-anchored' : ' is-centered'}`}
        style={popoverStyle}
        role="dialog"
        aria-modal="false"
        aria-label="App tour"
      >
        {arrowSide && <span className={`tour-arrow is-${arrowSide}`} aria-hidden="true" />}
        <div className="tour-head">
          <SageMascot pose={cur.pose} className="tour-mascot" />
          <div className="tour-copy">
            <h2 className="tour-title">{cur.title}</h2>
            <p className="tour-body">{cur.body}</p>
          </div>
        </div>
        <div className="tour-dots" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
          {STEPS.map((s, i) => (
            <span key={s.title} className={`tour-dot${i === step ? ' is-active' : i < step ? ' is-done' : ''}`} />
          ))}
        </div>
        <div className="tour-actions">
          <button type="button" className="btn btn-sm" onClick={close}>Skip</button>
          <span className="tour-actions-right">
            {step > 0 && <button type="button" className="btn btn-sm" onClick={() => setStep((s) => s - 1)}>Back</button>}
            {!last ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setStep((s) => s + 1)}>Next →</button>
            ) : (
              <button type="button" className="btn btn-primary btn-sm" onClick={close}>Done</button>
            )}
          </span>
        </div>
      </div>
    </>,
    document.body,
  );
}
