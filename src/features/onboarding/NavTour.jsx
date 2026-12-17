import { useEffect, useRef, useState } from 'react';

const DONE_KEY = 'prepdragon-nav-tour:v1';

function findTab(label) {
  const btns = [...document.querySelectorAll('.mobile-tabbar .tab-item, .nav-pills .nav-btn')];
  // offsetParent is null for fixed elements (the mobile tabbar), so test the box instead.
  return btns.find((b) => b.getBoundingClientRect().width > 0 && b.textContent.trim().startsWith(label)) || null;
}

// Kid-first tour copy: short sentences, one idea per step, no jargon.
// Each step navigates to the screen it describes (view) so the highlight
// always lands on a real, visible control.
const STEPS = [
  { title: 'Hi! I am your dragon.', body: 'I will show you around the app. Tap Next — it is easy!', view: null, find: () => null },
  { title: 'Home', body: 'This is Home. Your dragon and your learning path are here.', view: 'dashboard', find: () => findTab('Home') },
  { title: 'Learn', body: 'Tap Learn to answer questions. Right answers earn XP and Starberries.', view: 'learn', find: () => findTab('Learn') },
  { title: 'Room', body: 'In your Room you can feed, pet and play with your dragon.', view: 'sanctuary', find: () => findTab('Room') },
  { title: 'Exam', body: 'Exam is timed practice. The clock keeps running!', view: 'exam', find: () => findTab('Exam') },
  { title: 'Stats', body: 'Stats shows how much you have learned.', view: 'stats', find: () => findTab('Stats') },
  { title: 'More', body: 'League, plans and Question of the Day hide in More.', view: null, find: () => document.querySelector('.mobile-tabbar .tab-item[aria-label="More navigation"]') || findTab('More') },
  { title: 'Your dragon face', body: 'Tap this to see your profile, your coins and your level.', view: 'dashboard', find: () => document.querySelector('.profile-avatar-btn') },
  { title: 'Calculator button', body: 'Tap this for the calculator and formulas. Some exam questions lock it.', view: 'learn', find: () => document.querySelector('.learn-topbar [aria-label="Open calculator and formulas"]') || document.querySelector('.fab-tools') },
  { title: 'Dragon or Serious', body: 'Serious mode hides your dragon. Use it for real exam practice.', view: 'dashboard', find: () => document.querySelector('.mode-segmented') },
  { title: 'You did it!', body: 'Now try Learn. Your dragon believes in you!', view: 'learn', find: () => findTab('Learn') },
];

/** Coach-mark tour of the app shell for younger first-time users. Steps
 *  navigate to the screen they describe; a transparent backdrop blocks
 *  taps to the app underneath so nothing can start accidentally. */
export default function NavTour({ onClose, onNavigate }) {
  const [step, setStep] = useState(0);
  const bubbleRef = useRef(null);
  const last = step === STEPS.length - 1;

  const close = () => {
    try { localStorage.setItem(DONE_KEY, JSON.stringify({ ts: Date.now() })); } catch { /* private mode */ }
    onClose();
  };

  useEffect(() => {
    const s = STEPS[step];
    if (s.view) onNavigate?.(s.view);
    let el = null;
    // Navigation re-renders the target view after this effect; highlight next frame.
    const raf = requestAnimationFrame(() => {
      el = s.find();
      el?.classList.add('tour-highlight');
      el?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
      bubbleRef.current?.focus({ preventScroll: true });
    });
    return () => { cancelAnimationFrame(raf); el?.classList.remove('tour-highlight'); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div className="nav-tour-backdrop" aria-hidden="true" />
      <div ref={bubbleRef} tabIndex={-1} className="card nav-tour-bubble" role="dialog" aria-modal="false" aria-label="App tour">
        <img className="nav-tour-dragon" src="./assets/sprites/icon-dragon-head-cut.png?v=1" alt="" />
        <div style={{ minWidth: 0, flex: 1 }}>
          <h2 style={{ margin: '0 0 4px', fontSize: '1.15rem' }}>{STEPS[step].title}</h2>
          <p style={{ margin: '0 0 10px' }}>{STEPS[step].body}</p>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn" onClick={close}>Skip tour</button>
            <span className="muted-sm" aria-label={`Step ${step + 1} of ${STEPS.length}`}>{step + 1}/{STEPS.length}</span>
            <span style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              {step > 0 && <button type="button" className="btn" onClick={() => setStep((s) => s - 1)}>Back</button>}
              {!last ? (
                <button type="button" className="btn btn-primary" onClick={() => setStep((s) => s + 1)}>Next →</button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={close}>Start learning</button>
              )}
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
