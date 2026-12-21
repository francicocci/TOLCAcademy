import { useEffect, useRef, useState } from 'react';
import { onInstallAvailability, promptInstall } from '../pwa/registerPWA.js';
import { QUESTION_BANK } from '../data/questions.js';

const TRACK_COUNTS = QUESTION_BANK.reduce((m, q) => ({ ...m, [q.trackId]: (m[q.trackId] || 0) + 1 }), {});
import usePrepStore from '../state/usePrepStore.js';

// Ported 1:1 from the legacy inline <script> in index.html (see docs/legacy/index-vanilla.html).
export const SLIDES = [
  { name: 'Flame Hatchling', lineage: 'Fire Lineage', unlock: 'Starter · Lv 1', desc: 'Your starter companion. Earns Effort XP on every attempt and tracks daily streaks.', idle: './assets/sprites/hatchling-idle.png', blink: './assets/sprites/hatchling-blink.png' },
  { name: 'Solar Wyvern', lineage: 'Fire Lineage', unlock: 'Evolves at Lv 6', desc: 'Unlocks as your algebra, log, and geometry skills reach Proficient.', idle: './assets/sprites/wyvern-idle.png', blink: './assets/sprites/wyvern-blink.png' },
  { name: 'Inferno Drake', lineage: 'Fire Lineage', unlock: 'Evolves at Lv 10', desc: 'Final Fire stage, earned through unit tests and timed CISIA mocks.', idle: './assets/sprites/drake-idle.png', blink: './assets/sprites/drake-blink.png' },
  { name: 'Sparkling Boltling', lineage: 'Electro Lineage', unlock: 'Unlocks at Lv 5', desc: 'Second lineage at Level 5. Use an Everstone to freeze any stage you like.', idle: './assets/sprites/volt-hatchling-idle.png', blink: './assets/sprites/volt-hatchling-blink.png' },
  { name: 'Thunder Wyvern', lineage: 'Electro Lineage', unlock: 'Evolves at Lv 6', desc: 'Unlocks alongside timed IB Paper 1 drills and TOLC logic sets.', idle: './assets/sprites/volt-wyvern-idle.png', blink: './assets/sprites/volt-wyvern-blink.png' },
  { name: 'Tempest Drake', lineage: 'Electro Lineage', unlock: 'Evolves at Lv 10', desc: 'Final Electro stage for completing syllabus units and league climb.', idle: './assets/sprites/volt-drake-idle.png', blink: './assets/sprites/volt-drake-blink.png' },
];

/** Slide for a species+stage (ember 0-2, volt 3-5) — the equipped dragon's sprite set. */
export function dragonSlideFor(species, stageId) {
  const base = species === 'volt' ? 3 : 0;
  const stageIdx = stageId === 'wyvern' ? 1 : stageId === 'drake' ? 2 : 0;
  return SLIDES[base + stageIdx] || SLIDES[0];
}

export function ExamModeSwitch() {
  const mode = usePrepStore((s) => s.state.mode);
  const setMode = usePrepStore((s) => s.setMode);
  const serious = mode === 'serious';
  return (
    <div className="lp-mode-toggle" role="group" aria-label="Exam mode">
      <button type="button" className={`lp-mode-seg${!serious ? ' is-active' : ''}`} aria-pressed={!serious} title="Dragon Mode (Alt+M)" onClick={() => setMode('gamified')}>Dragon</button>
      <button type="button" className={`lp-mode-seg${serious ? ' is-active' : ''}`} aria-pressed={serious} title="Serious Exam Mode (Alt+M)" onClick={() => setMode('serious')}>Serious</button>
    </div>
  );
}

export default function LandingPage({ goApp, goAbout }) {
  const mode = usePrepStore((s) => s.state.mode);
  const toggleMode = usePrepStore((s) => s.toggleMode);
  const serious = mode === 'serious';
  const [carIdx, setCarIdx] = useState(0);
  const [carPet, setCarPet] = useState(false);
  const [inqOpen, setInqOpen] = useState(false);
  const [inqService, setInqService] = useState('1-to-1 Private Lesson');
  const [inqDone, setInqDone] = useState(null);
  const [inqCopied, setInqCopied] = useState(false); // false | true | 'fail'
  // Controlled fields (F21): typed values survive close/reopen instead of being discarded.
  const [inqFields, setInqFields] = useState({ track: 'TOLC-I (Engineering)', name: '', email: '', goal: '' });
  const inqNameRef = useRef(null);
  const inqConfirmRef = useRef(null);
  useEffect(() => {
    if (inqOpen) inqNameRef.current?.focus({ preventScroll: true });
  }, [inqOpen]);
  const [heroPet, setHeroPet] = useState(false);
  const [installable, setInstallable] = useState(false);
  const carTimer = useRef(null);
  const blinkTimer = useRef(null);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && inqOpen) setInqOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inqOpen]);
  useEffect(() => onInstallAvailability(setInstallable), []);
  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-visible')); return undefined; }
    const obs = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-visible'); obs.unobserve(e.target); } }), { threshold: 0.12 });
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);
  // Periodic blink on the carousel sprite (was setInterval in the vanilla script).
  useEffect(() => {
    if (serious) return undefined;
    const id = setInterval(() => {
      if (carPet) return;
      setCarPet(true);
      blinkTimer.current = setTimeout(() => setCarPet(false), 240);
    }, 3200);
    return () => { clearInterval(id); clearTimeout(blinkTimer.current); };
  }, [serious, carPet]);

  const slide = SLIDES[carIdx];
  const renderSlide = (n) => setCarIdx(((n % SLIDES.length) + SLIDES.length) % SLIDES.length);
  const petCarousel = () => { setCarPet(true); clearTimeout(carTimer.current); carTimer.current = setTimeout(() => setCarPet(false), 1450); };
  const petHero = () => { setHeroPet(true); setTimeout(() => setHeroPet(false), 1450); };

  const submitInquiry = (e) => {
    e.preventDefault();
    const payload = { service: inqService, ...inqFields, ts: Date.now() };
    try { localStorage.setItem('prepdragon_tutor_inquiry_v1', JSON.stringify(payload)); } catch { /* private mode */ }
    const body = encodeURIComponent(`Session: ${payload.service}\nTrack: ${payload.track}\nName: ${payload.name}\nEmail: ${payload.email}\nGoal: ${payload.goal || 'Not specified'}`);
    setInqCopied(false);
    setInqDone({ ...payload, mailBody: body });
    setTimeout(() => inqConfirmRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
  };

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#top" aria-label="PrepDragon Home">
            <img className="brand-logo" src="./assets/brand/prepdragon-logo.png" alt="PrepDragon emblem" width="50" height="50" />
            <div className="brand-text-stack">
              <span className="brand-wordmark">Prep<span>Dragon</span></span>
              <span className="brand-subtag">TOLC · IB · STEM</span>
            </div>
          </a>
          <nav className="nav-links" aria-label="Page navigation">
            <a href="#modes">Two Modes</a><a href="#companions">Companions</a><a href="#pricing">Pricing</a>
            <button type="button" className="nav-link-btn" onClick={goAbout}>About Us</button>
          </nav>
          <details className="lp-mobile-menu">
            <summary className="btn btn-sm" aria-label="Open navigation menu">Menu</summary>
            <div className="lp-mobile-menu-list">
              <a href="#modes">Two Modes</a>
              <a href="#companions">Companions</a>
              <a href="#pricing">Pricing</a>
              <button type="button" onClick={goAbout}>About Us</button>
            </div>
          </details>
          <div className="header-controls">
            <ExamModeSwitch />
            {installable && <button type="button" className="btn btn-sm" onClick={() => promptInstall()}>Install App</button>}
            <button type="button" className="btn btn-sm btn-primary" onClick={goApp}>Open App</button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <span className="eyebrow">CISIA TOLC &amp; IB Math / Physics</span>
              <h1>Daily STEM practice. <span className="accent-text">Real timed exams.</span></h1>
              <p className="hero-sub">Build a daily habit with your dragon, then switch to Serious Mode for timed TOLC and IB mocks.</p>
              <div className="hero-ctas">
                <button type="button" className="btn btn-primary" onClick={goApp}>Start Free →</button>
                <a className="btn" href="#tutoring">Webinars &amp; Tutors</a>
              </div>
              <div className="hero-metrics" aria-label="Platform highlights">
                <div className="metric-box"><strong>6 Exam Tracks</strong><span>TOLC-I/S/MED · IB AA/AI/Phys</span></div>
                <div className="metric-box"><strong>Ad-Free</strong><span>No trackers · Effort XP on tries</span></div>
                <div className="metric-box"><strong>Dual Mode</strong><span>Dragon Habit or Serious Exam</span></div>
              </div>
            </div>

            <aside className="preview-card" aria-label="Live Dual-Mode App Preview">
              <div className="preview-topbar"><span className="preview-label">Live Preview</span><span className="muted-sm">Toggle mode in header</span></div>
              <div className="preview-body">
                {!serious ? (
                  <div id="preview-dragon">
                    <div className="dragon-stage">
                      <img className="scene-bg" src="./assets/scenes/room-habbo-25d.png?v=14" alt="Cozy pixel-art study sanctuary" />
                      <img className="dragon-pet" src={heroPet ? './assets/sprites/hatchling-blink.png' : './assets/sprites/hatchling-idle.png'} alt="Hatchling dragon companion" />
                      <div className={`hero-hearts${heroPet ? ' active' : ''}`} aria-hidden="true">
                        <img src="./assets/sprites/icon-heart.png?v=1" alt="" /><img src="./assets/sprites/icon-heart.png?v=1" alt="" /><img src="./assets/sprites/icon-heart.png?v=1" alt="" />
                      </div>
                      <span className="pixel-pill">LV 4 IGNIS · 7-DAY STREAK</span>
                      <button type="button" className="stage-pet-btn" title="Pet Ignis" onClick={petHero}>
                        <img src="./assets/sprites/icon-pet.png?v=1" alt="" aria-hidden="true" /><span>Pet</span>
                      </button>
                    </div>
                    <div className="xp-row"><span>Daily Study Quest</span><strong>240 / 300 XP</strong></div>
                    <div className="xp-bar" aria-hidden="true"><div className="xp-fill" /></div>
                    <div className="math-snippet"><span className="math-expr">log<sub>2</sub>(x − 1) = 3 &nbsp;→&nbsp; x = 9</span><span className="xp-gain">+25 XP · 1 Starberry</span></div>
                  </div>
                ) : (
                  <div id="preview-serious" className="serious-panel" aria-hidden="true">
                    <div className="serious-head"><span>TOLC-I · Mathematics · 48:12</span><span className="score-chip">+1 · −0.25 · 0</span></div>
                    <div className="serious-q"><strong>Q4.</strong> Solve for <em>x</em>: &nbsp;<span className="math-expr">log<sub>2</sub>(x − 1) = 3</span></div>
                    <div className="options-grid"><div className="opt-chip">A. 7</div><div className="opt-chip selected">B. 9</div><div className="opt-chip">C. 10</div><div className="opt-chip">D. 11</div></div>
                    <div className="tools-row"><span className="tool-tag">Formula Booklet</span><span className="tool-tag">Periodic Table</span><span className="tool-tag">Scratchpad</span></div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </section>

        <section id="modes" className="band reveal">
          <div className="container">
            <div className="section-head"><h2>Two modes</h2><p>Dragon Mode keeps daily practice light. Serious Mode strips every game element for timed tests.</p></div>
            <div className="grid-2">
              <article className="card">
                <span className="card-tag">Students</span><h3>Daily dragon drills</h3>
                <div className="evo-strip">
                  <div className="evo-stage"><img src="./assets/sprites/egg-idle.png" alt="Dragon Egg stage" /><span>1. Egg</span></div>
                  <div className="evo-stage"><img src="./assets/sprites/hatchling-idle.png" alt="Hatchling Dragon stage" /><span>2. Hatchling</span></div>
                  <div className="evo-stage"><img src="./assets/sprites/wyvern-idle.png" alt="Wyvern stage" /><span>3. Wyvern</span></div>
                </div>
                <ul className="clean-list">
                  <li>Wrong answers earn Effort XP and show worked steps.</li>
                  <li>Earn Starberries to decorate your room or use an Everstone anytime.</li>
                  <li>Clear LaTeX math and solutions after every check.</li>
                </ul>
              </article>
              <article className="card">
                <span className="card-tag">Parents &amp; Tutors</span><h3>Serious Exam Mode</h3>
                <p className="muted-sm">One click (or <kbd>Alt+M</kbd>) hides every dragon element.</p>
                <ul className="clean-list">
                  <li>Section timers with CISIA scoring (<strong>+1</strong> right, <strong>−0.25</strong> wrong, <strong>0</strong> skip).</li>
                  <li>IB Paper 1 (no calc) and Paper 2 (GDC enabled) rules.</li>
                  <li>Built-in Formula Booklet, Periodic Table, and Scratchpad.</li>
                  <li>Ad-free browser app for phone and laptop.</li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section id="companions" className="band reveal">
          <div className="container">
            <div className="section-head"><h2>Study companions</h2><p>Unlock Fire and Electro evolutions as you practice. Switch to Serious Mode anytime to hide them.</p></div>
            {serious ? (
              <div className="serious-companions-note" style={{ display: 'flex' }}>
                <span><strong>Serious mode is on:</strong> Dragon companion previews are hidden so the interface stays distraction-free.</span>
                <button type="button" className="btn btn-sm" onClick={() => toggleMode()}>Turn Serious mode OFF</button>
              </div>
            ) : (
              <div id="companions-interactive">
                <div className="lp-carousel" id="lp-dragon-carousel" tabIndex="0" role="group" aria-label="Dragon companion showcase"
                  onKeyDown={(e) => { if (e.key === 'ArrowLeft') renderSlide(carIdx - 1); if (e.key === 'ArrowRight') renderSlide(carIdx + 1); }}>
                  <button type="button" className="lp-carousel-nav" aria-label="Previous dragon" onClick={() => renderSlide(carIdx - 1)}>‹</button>
                  <div className="lp-carousel-stage">
                    <div className="lp-carousel-pedestal">
                      <img className="lp-carousel-img" src={carPet ? slide.blink : slide.idle} alt={slide.name} />
                      <div className={`hero-hearts${carPet ? ' active' : ''}`} aria-hidden="true">
                        <img src="./assets/sprites/icon-heart.png?v=1" alt="" /><img src="./assets/sprites/icon-heart.png?v=1" alt="" /><img src="./assets/sprites/icon-heart.png?v=1" alt="" />
                      </div>
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                        <span className="card-tag" style={{ margin: 0 }}>{slide.lineage}</span>
                        <span className="tool-pill" style={{ padding: '3px 10px' }}>{slide.unlock}</span>
                      </div>
                      <h3 style={{ margin: '0 0 6px', fontSize: '1.35rem' }}>{slide.name}</h3>
                      <p className="muted-sm" style={{ margin: '0 0 14px', fontSize: '0.94rem' }}>{slide.desc}</p>
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                        <button type="button" className="btn btn-sm" onClick={goApp}>Raise in Sanctuary →</button>
                        <span className="muted-sm" aria-live="polite">{carIdx + 1} / {SLIDES.length}</span>
                      </div>
                    </div>
                  </div>
                  <button type="button" className="lp-carousel-nav" aria-label="Next dragon" onClick={() => renderSlide(carIdx + 1)}>›</button>
                </div>
                <p className="muted-sm" style={{ marginTop: 8 }}>Use ‹ › or arrow keys to browse companions.</p>
              </div>
            )}
          </div>
        </section>

        <section id="for-parents" className="band reveal">
          <div className="container">
            <div className="section-head"><h2>Built for real exams</h2><p>The dragon drives the daily habit. Timed mocks run in Serious Mode with official rules.</p></div>
            <div className="grid-2">
              <div className="objection-stack">
                {[
                  ['"Is the dragon a distraction?"', 'Short 15-minute streaks beat cramming. Timed mocks run in Serious Mode with all game visuals hidden.'],
                  ['"Does it teach negative marking?"', 'Yes. TOLC tracks enforce section timers and −0.25 penalties so students learn when to skip.'],
                  ['"How do we spot weak topics?"', 'Each skill tracks accuracy across drills and unit tests so study time goes straight to gaps.'],
                  ['"Is it ad-free?"', 'Yes. No ads, no lootboxes, and no ad trackers.'],
                ].map(([q, a]) => <div key={q} className="objection-item"><strong>{q}</strong><p>{a}</p></div>)}
              </div>
              <div className="card">
                <span className="card-tag">Sample Progress</span><h3>Readiness: 74%</h3>
                <p className="muted-sm" style={{ marginTop: 0 }}>14-day streak · 4 TOLC-I mocks</p>
                <div className="progress-row"><div className="progress-meta"><span>Mathematics (20 Qs)</span><strong>78%</strong></div><div className="progress-track"><div className="progress-fill" style={{ width: '78%' }} /></div></div>
                <div className="progress-row"><div className="progress-meta"><span>Logic (10 Qs)</span><strong>65%</strong></div><div className="progress-track"><div className="progress-fill" style={{ width: '65%', background: 'var(--accent)' }} /></div></div>
                <div className="progress-row"><div className="progress-meta"><span>Sciences (10 Qs)</span><strong>82%</strong></div><div className="progress-track"><div className="progress-fill" style={{ width: '82%' }} /></div></div>
                <div className="math-snippet" style={{ marginTop: 14 }}><span>Review next: <strong>Logarithms &amp; Stoichiometry</strong></span></div>
                <p className="muted-sm" style={{ margin: '12px 0 0' }}>Sample data. Share stats directly with a tutor.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="exams" className="band reveal">
          <div className="container">
            <div className="section-head"><h2>Exam tracks &amp; tools</h2><p>Built for Italian TOLC admission tests and IB STEM papers.</p></div>
            <div className="tracks-grid">
              <div className="track-card"><strong>TOLC-I</strong><span>Engineering · {TRACK_COUNTS['tolc-i'] || 0} Qs (+1 / −0.25)</span></div>
              <div className="track-card"><strong>TOLC-S</strong><span>Sciences · {TRACK_COUNTS['tolc-s'] || 0} Qs</span></div>
              <div className="track-card"><strong>TOLC-MED</strong><span>Medicine · {TRACK_COUNTS['tolc-med'] || 0} Qs</span></div>
              <div className="track-card"><strong>IB Math AA &amp; AI</strong><span>SL / HL · {(TRACK_COUNTS['ib-math-aa'] || 0) + (TRACK_COUNTS['ib-math-ai'] || 0)} Qs</span></div>
              <div className="track-card"><strong>IB Physics</strong><span>SL / HL · {TRACK_COUNTS['ib-physics'] || 0} Qs</span></div>
            </div>
            <p className="muted-sm" style={{ marginTop: 10 }}>Each exam brief shows exact question counts per section.</p>
            <div className="tool-strip"><span className="tool-pill">Formula Booklet</span><span className="tool-pill">Periodic Table</span><span className="tool-pill">IB Graphing Calculator</span><span className="tool-pill">Scratchpad &amp; Builder</span></div>
          </div>
        </section>

        <section id="tutoring" className="band reveal">
          <div className="container">
            <div className="section-head">
              <span className="card-tag">Tutoring</span>
              <h2>Webinars &amp; 1-to-1 lessons</h2>
              <p>Daily drills build speed. Tutors help fix stubborn gaps.</p>
            </div>
            <div className="grid-2">
              <article className="card">
                <span className="card-tag">Small Group</span><h3>Live Strategy Webinars</h3>
                <p className="muted-sm">60-minute live workshops covering TOLC and IB traps, pacing, and Q&amp;A.</p>
                <ul className="clean-list"><li>TOLC negative-marking strategy and mental math</li><li>IB Math AA Paper 1 and Physics markscheme tips</li><li>Open Q&amp;A for students and parents</li></ul>
                <div style={{ marginTop: 16 }}><button type="button" className="btn btn-sm" onClick={() => { setInqService('Live Strategy Webinar'); setInqOpen(true); }}>Reserve Webinar →</button></div>
              </article>
              <article className="card">
                <span className="card-tag">1-to-1</span><h3>Private Lessons</h3>
                <p className="muted-sm">Work directly with a STEM tutor in English or Italian using your PrepDragon stats.</p>
                <ul className="clean-list"><li>Focus straight on your weakest topics</li><li>Custom practice packs added to your path</li><li>Flexible timing around your exam date</li></ul>
                <div style={{ marginTop: 16 }}><button type="button" className="btn btn-sm btn-primary" onClick={() => { setInqService('1-to-1 Private Lesson'); setInqOpen(true); }}>Request Lesson →</button></div>
              </article>
            </div>
            {inqOpen && (
              <div className="tutor-inquiry-panel" id="tutor-inquiry-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <div><span className="card-tag" style={{ margin: 0 }}>Direct Tutoring &amp; Webinar Request</span><h3 style={{ margin: '4px 0 0' }}>Tell us what you are preparing for</h3></div>
                  <button type="button" className="btn btn-sm" onClick={() => setInqOpen(false)}>Close</button>
                </div>
                <form onSubmit={submitInquiry}>
                  <div className="form-grid">
                    <div className="lp-field"><label htmlFor="inq-service">Session Type</label>
                      <select id="inq-service" name="service" className="lp-select" value={inqService} onChange={(e) => setInqService(e.target.value)}>
                        <option>1-to-1 Private Lesson</option><option>Live Strategy Webinar</option><option value="Diagnostic Consultation">Free 15-min Study Plan Call</option>
                      </select></div>
                    <div className="lp-field"><label htmlFor="inq-track">Exam Track</label>
                      <select id="inq-track" name="track" className="lp-select" value={inqFields.track} onChange={(e) => setInqFields((f) => ({ ...f, track: e.target.value }))}>
                        <option>TOLC-I (Engineering)</option><option>TOLC-S (Sciences)</option><option>TOLC-MED (Medicine)</option><option>IB Math AA / AI</option><option>IB Physics</option>
                      </select></div>
                    <div className="lp-field"><label htmlFor="inq-name">Student or Parent Name</label><input ref={inqNameRef} id="inq-name" name="name" className="lp-input" type="text" required placeholder="e.g. Marco R." value={inqFields.name} onChange={(e) => setInqFields((f) => ({ ...f, name: e.target.value }))} /></div>
                    <div className="lp-field"><label htmlFor="inq-email">Contact Email</label><input id="inq-email" name="email" className="lp-input" type="email" required placeholder="you@example.com" value={inqFields.email} onChange={(e) => setInqFields((f) => ({ ...f, email: e.target.value }))} /></div>
                  </div>
                  <div className="lp-field" style={{ marginTop: 12 }}><label htmlFor="inq-goal">Target Exam Date &amp; Topics to Focus On</label><textarea id="inq-goal" name="goal" className="lp-textarea" rows="2" placeholder="e.g. Politecnico di Milano TOLC-I in April — logarithms & geometry" value={inqFields.goal} onChange={(e) => setInqFields((f) => ({ ...f, goal: e.target.value }))} /></div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14, alignItems: 'center' }}>
                    <button type="submit" className="btn btn-primary btn-sm">Prepare Email Request</button>
                    <span className="muted-sm">Nothing is sent yet. You’ll review a draft email next.</span>
                  </div>
                </form>
                {inqDone && (
                  <div className="inquiry-confirm" ref={inqConfirmRef} tabIndex={-1} role="status">
                    <strong>Your {inqDone.service} request ({inqDone.track}) is saved on this device. Nothing has been sent yet.</strong>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10, alignItems: 'center' }}>
                      <a className="btn btn-primary btn-sm" href={`mailto:tutoring@prepdragon.app?subject=${encodeURIComponent(`PrepDragon ${inqDone.service} - ${inqDone.track}`)}&body=${inqDone.mailBody}`}>
                        Email this to the tutoring team →
                      </a>
                      <button type="button" className="btn btn-sm" onClick={async () => {
                        const text = `Session: ${inqDone.service}\nTrack: ${inqDone.track}\nName: ${inqDone.name}\nEmail: ${inqDone.email}\nGoal: ${inqDone.goal || 'Not specified'}`;
                        try { await navigator.clipboard.writeText(text); setInqCopied(true); }
                        catch { setInqCopied('fail'); }
                      }}>
                        {inqCopied === true ? 'Copied ✓' : inqCopied === 'fail' ? 'Copy failed — try again' : 'Copy request details'}
                      </button>
                      <span className="muted-sm">
                        {inqCopied === 'fail'
                          ? 'Copy was blocked by the browser. Use the email button above, or type the details into any email to tutoring@prepdragon.app.'
                          : 'No mail app? Copy the details and paste them into any email to tutoring@prepdragon.app.'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <section id="pricing" className="band reveal">
          <div className="container">
            <div className="section-head"><h2>Plans</h2><p>Start free in your browser. No credit card required.</p></div>
            <div className="pricing-grid">
              {[
                ['Explore', 'Free Preview', '€0', 'Try lessons, both modes, and built-in tools in your browser.', '', 'Try Free Now'],
                ['CISIA', 'TOLC Pass', 'Coming soon', 'TOLC-I, S, and MED timed sets plus CISIA analytics.', '', 'Notify me'],
                ['IB Diploma', 'IB Pass', 'Coming soon', 'IB Math AA, AI, and Physics papers with GDC and Band insights.', '', 'Notify me'],
                ['Best Value', 'Dual Pass (IB + TOLC)', 'Coming soon', 'All IB and TOLC tracks, GDC, and cross-exam stats.', 'featured', 'Notify me'],
              ].map(([tag, name, price, desc, cls, cta]) => (
                <article key={name} className={`price-card ${cls}`}>
                  <div><span className="card-tag">{tag}</span><h3>{name}</h3><div className="price-num">{price}</div><p className="muted-sm">{desc}</p></div>
                  {name === 'Free Preview'
                    ? <button type="button" className="btn" onClick={goApp}>{cta}</button>
                    : (
                      <>
                        <span className="tool-pill" style={{ alignSelf: 'flex-start' }}>Coming soon</span>
                        <button type="button" className="btn" onClick={() => { setInqService('Diagnostic Consultation'); setInqOpen(true); document.getElementById('tutoring')?.scrollIntoView({ behavior: 'smooth' }); }}>
                          Notify me →
                        </button>
                        <span className="muted-sm">No payment yet. We’ll email you at launch.</span>
                      </>
                    )}
                </article>
              ))}
            </div>
            <p className="muted-sm" style={{ marginTop: 14 }}>Open browser preview. Book optional webinars or 1-to-1 lessons in Tutoring above.</p>
          </div>
        </section>

        <section id="faq" className="band reveal">
          <div className="container">
            <div className="section-head"><h2>FAQ</h2></div>
            <div className="faq-list">
              {[
                ["Isn't Dragon Mode a distraction?", 'No. It keeps daily drills light. Switch to Serious Mode anytime to hide all game visuals during timed mocks.'],
                ['Do mocks follow real CISIA and IB rules?', 'Yes. TOLC uses official timers and +1 / −0.25 / 0 scoring. IB separates no-calc Paper 1 and GDC Paper 2.'],
                ['Can I use PrepDragon with a tutor?', 'Yes. Students drill daily between lessons, and tutors can review weak-topic stats directly.'],
                ['Is PrepDragon affiliated with CISIA or IBO?', 'No. It is an independent practice tool with original questions.'],
                ['Does it work on phones?', 'Yes. It runs in modern mobile and desktop browsers.'],
                ['How is data stored?', 'Progress saves locally in your browser with no ads or ad trackers.'],
              ].map(([q, a]) => <details key={q} className="faq-item"><summary>{q}</summary><p>{a}</p></details>)}
            </div>
          </div>
        </section>

        <section className="band reveal">
          <div className="container">
            <div className="cta-banner">
              <div><h2 style={{ margin: '0 0 6px' }}>Ready to practice?</h2><p className="muted-sm" style={{ margin: 0 }}>Open the app in your browser or book a 1-to-1 lesson.</p></div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="btn" onClick={goAbout}>About Us</button>
                <button type="button" className="btn btn-primary" onClick={goApp}>Start Free →</button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="container">
          <div style={{ margin: '0 0 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
            <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
              <img className="brand-logo" src="./assets/brand/prepdragon-logo.png" alt="PrepDragon emblem" width="40" height="40" style={{ width: 40, height: 40, borderRadius: 10 }} />
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <strong className="brand-wordmark" style={{ fontSize: '1.25rem' }}>Prep<span>Dragon</span></strong>
                <span className="muted-sm">Independent TOLC &amp; IB STEM Exam Preparation</span>
              </span>
            </p>
            <nav style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontWeight: 600 }} aria-label="Footer links">
              <button type="button" onClick={goAbout} style={{ background: 'none', border: 0, fontWeight: 600, cursor: 'pointer' }}>About Us</button>
              <a href="#tutoring">Webinars &amp; 1-to-1 Tutoring</a><a href="#exams">Exams</a>
              <button type="button" onClick={goApp} style={{ background: 'none', border: 0, fontWeight: 600, cursor: 'pointer' }}>Open Web App</button>
            </nav>
          </div>
          <p style={{ margin: 0 }}>
            Disclaimer: PrepDragon is not affiliated with, approved by, or connected to CISIA or the International Baccalaureate Organization (IBO).
            TOLC, CISIA, and International Baccalaureate (IB) are trademarks of their respective owners. Practice simulations are for study purposes only
            and do not guarantee exam scores or university admission.
          </p>
        </div>
      </footer>
    </>
  );
}
