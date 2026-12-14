import { useEffect, useRef, useState } from 'react';
import { onInstallAvailability, promptInstall } from '../pwa/registerPWA.js';
import { QUESTION_BANK } from '../data/questions.js';

const TRACK_COUNTS = QUESTION_BANK.reduce((m, q) => ({ ...m, [q.trackId]: (m[q.trackId] || 0) + 1 }), {});
import usePrepStore from '../state/usePrepStore.js';

// Ported 1:1 from the legacy inline <script> in index.html (see docs/legacy/index-vanilla.html).
export const SLIDES = [
  { name: 'Flame Hatchling', lineage: 'Fire Lineage', unlock: 'Starter · Lv 1', desc: 'Your first curious study partner—gains Effort XP on every try and celebrates daily study streaks.', idle: './assets/sprites/hatchling-idle.png', blink: './assets/sprites/hatchling-blink.png' },
  { name: 'Solar Wyvern', lineage: 'Fire Lineage', unlock: 'Evolves at Lv 6', desc: 'Spreads its wings as algebra, logarithms, and geometry skills progress to Proficient and Mastered.', idle: './assets/sprites/wyvern-idle.png', blink: './assets/sprites/wyvern-blink.png' },
  { name: 'Inferno Drake', lineage: 'Fire Lineage', unlock: 'Evolves at Lv 10', desc: 'Exam Vanguard form unlocked through persistent unit tests and disciplined CISIA mock performance.', idle: './assets/sprites/drake-idle.png', blink: './assets/sprites/drake-blink.png' },
  { name: 'Sparkling Boltling', lineage: 'Electro Lineage', unlock: 'Unlocks at Lv 5', desc: 'High-voltage companion unlocked at Level 5—equip an Everstone anytime if you want to keep a favorite stage.', idle: './assets/sprites/volt-hatchling-idle.png', blink: './assets/sprites/volt-hatchling-blink.png' },
  { name: 'Thunder Wyvern', lineage: 'Electro Lineage', unlock: 'Evolves at Lv 6', desc: 'Tactician evolution built for timed IB Paper 1 drills and crisp TOLC logic reasoning.', idle: './assets/sprites/volt-wyvern-idle.png', blink: './assets/sprites/volt-wyvern-blink.png' },
  { name: 'Tempest Drake', lineage: 'Electro Lineage', unlock: 'Evolves at Lv 10', desc: 'Storm-teal Sovereign vanguard earned by mastering syllabus units and helping your league climb.', idle: './assets/sprites/volt-drake-idle.png', blink: './assets/sprites/volt-drake-blink.png' },
];

/** Slide for a species+stage (ember 0-2, volt 3-5) — the equipped dragon's sprite set. */
export function dragonSlideFor(species, stageId) {
  const base = species === 'volt' ? 3 : 0;
  const stageIdx = stageId === 'wyvern' ? 1 : stageId === 'drake' ? 2 : 0;
  return SLIDES[base + stageIdx] || SLIDES[0];
}

export function ExamModeSwitch({ compact = false }) {
  const mode = usePrepStore((s) => s.state.mode);
  const toggleMode = usePrepStore((s) => s.toggleMode);
  const serious = mode === 'serious';
  return (
    <button type="button" className="lp-exam-switch" role="switch" aria-checked={serious}
      title="Switch between Dragon Mode and Serious Exam Mode (Alt+M)" onClick={() => toggleMode()}>
      <span>{serious ? 'Serious' : 'Dragon'}</span>
      <span className="lp-switch-track" aria-hidden="true"><span className="lp-switch-thumb" /></span>
      <span className="lp-switch-state">{serious ? 'ON' : 'OFF'}</span>
    </button>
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

  useEffect(() => document.body.setAttribute('data-theme', serious ? 'serious' : 'gamified'), [serious]);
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
            <button type="button" className="brand-subtag" style={{ background: 'none', border: 0, cursor: 'pointer', fontSize: '0.9rem' }} onClick={goAbout}>About Us</button>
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
              <span className="eyebrow">Safe · Tutor-Built · CISIA TOLC &amp; IB Math / Physics</span>
              <h1>A calm, safe place to learn. <span className="accent-text">Real exam rigor when it counts.</span></h1>
              <p className="hero-sub">Built by an active STEM tutor and learner: PrepDragon pairs a pressure-free daily dragon habit—where mistakes earn Effort XP and never bring shame—with CISIA-style timed practice sets, IB section papers, and optional human tutoring.</p>
              <div className="hero-ctas">
                <button type="button" className="btn btn-primary" onClick={goApp}>Start Practicing Free →</button>
                <a className="btn" href="#tutoring">Webinars &amp; 1-to-1 Tutors</a>
              </div>
              <div className="hero-metrics" aria-label="Platform highlights">
                <div className="metric-box"><strong>5 Exam Tracks</strong><span>TOLC-I/S/MED + IB AA/AI/Phys</span></div>
                <div className="metric-box"><strong>Safe &amp; Ad-Free</strong><span>Zero trackers · Effort XP on tries</span></div>
                <div className="metric-box"><strong>Animated Switch</strong><span>Dragon Habit ↔ Serious Exam</span></div>
              </div>
            </div>

            <aside className="preview-card" aria-label="Live Dual-Mode App Preview">
              <div className="preview-topbar"><span className="preview-label">Interactive Preview</span><span className="muted-sm" title="Use the Exam Mode switch in the header to change the whole page">Demo — switch at top of page</span></div>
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
            <div className="section-head"><h2>Two modes. Zero compromise.</h2><p>Gamification makes daily practice inviting and calm; Serious Exam Mode strips away every game element when it is time to test under official conditions.</p></div>
            <div className="grid-2">
              <article className="card">
                <span className="card-tag">For Students</span><h3>Make daily practice safe &amp; rewarding</h3>
                <div className="evo-strip">
                  <div className="evo-stage"><img src="./assets/sprites/egg-idle.png" alt="Dragon Egg stage" /><span>1. Egg</span></div>
                  <div className="evo-stage"><img src="./assets/sprites/hatchling-idle.png" alt="Hatchling Dragon stage" /><span>2. Hatchling</span></div>
                  <div className="evo-stage"><img src="./assets/sprites/wyvern-idle.png" alt="Wyvern stage" /><span>3. Wyvern</span></div>
                </div>
                <ul className="clean-list">
                  <li>Khan-style Mastery Boxes turn missed problems into safe Effort XP and guided retries—never shame.</li>
                  <li>Unlock units, earn Starberries, and raise your sanctuary dragon—or equip an Everstone anytime.</li>
                  <li>Crisp LaTeX equations and step-by-step explanations after every check.</li>
                </ul>
              </article>
              <article className="card">
                <span className="card-tag">For Parents &amp; Tutors</span><h3>Academic rigor when the timer starts</h3>
                <p className="muted-sm">One animated click (or <kbd>Alt+M</kbd>) removes all dragon visuals and enforces strict exam-room discipline.</p>
                <ul className="clean-list">
                  <li>Exact section timers and CISIA negative marking (<strong>+1</strong> right, <strong>−0.25</strong> wrong, <strong>0</strong> skipped).</li>
                  <li>IB Paper 1 (calculator locked) vs. Paper 2 (Graphing Calculator enabled) enforcement.</li>
                  <li>Built-in Formula Booklet, Periodic Table, and digital Scratchpad.</li>
                  <li>100% ad-free, GDPR-conscious browser environment built for phone and laptop.</li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        <section id="companions" className="band reveal">
          <div className="container">
            <div className="section-head"><h2>Meet your study companions</h2><p>Cycle through Fire &amp; Electro evolutions unlocked through steady mastery—pet them right here to preview their Sanctuary animations, or switch to Serious mode to hide them cleanly.</p></div>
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
                        <span className="tool-pill" style={{ padding: '3px 10px', fontSize: '0.76rem' }}>{slide.unlock}</span>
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
            <div className="section-head"><h2>A safe environment parents and educators trust</h2><p>The dragon is purely the encouragement loop. Underneath is disciplined, exam-faithful preparation crafted by educators so students build real readiness without anxiety.</p></div>
            <div className="grid-2">
              <div className="objection-stack">
                {[
                  ['"Isn\u2019t a dragon app just a distraction?"', 'Short daily streaks replace last-minute cramming with steady 15-minute habits, while every timed mock runs in Serious Exam Mode with zero gamification on screen.'],
                  ['"Does it build real negative-marking discipline?"', 'Yes. Practice tracks enforce section splits, exact timers, and −0.25 penalties so students learn when to skip instead of guessing blindly.'],
                  ['"How do students & tutors spot weak topics early?"', 'Per-skill Mastery Boxes track accuracy across concepts, mini-quizzes, and unit tests so study sessions and human tutoring focus straight on the gaps.'],
                  ['"Is it safe and ad-free for younger students?"', 'Zero ads, zero manipulative pay-to-win lootboxes, and no third-party ad trackers—just calm practice and honest academic feedback.'],
                ].map(([q, a]) => <div key={q} className="objection-item"><strong>{q}</strong><p>{a}</p></div>)}
              </div>
              <div className="card">
                <span className="card-tag">Sample Progress Snapshot</span><h3>Readiness at a glance — 74%</h3>
                <p className="muted-sm" style={{ marginTop: 0 }}>14-day study streak · 4 timed TOLC-I simulations completed</p>
                <div className="progress-row"><div className="progress-meta"><span>Mathematics (20 Qs)</span><strong>78%</strong></div><div className="progress-track"><div className="progress-fill" style={{ width: '78%' }} /></div></div>
                <div className="progress-row"><div className="progress-meta"><span>Logic (10 Qs)</span><strong>65%</strong></div><div className="progress-track"><div className="progress-fill" style={{ width: '65%', background: 'var(--accent)' }} /></div></div>
                <div className="progress-row"><div className="progress-meta"><span>Sciences (10 Qs)</span><strong>82%</strong></div><div className="progress-track"><div className="progress-fill" style={{ width: '82%' }} /></div></div>
                <div className="math-snippet" style={{ marginTop: 14 }}><span>Priority review: <strong>Logarithms &amp; Stoichiometry</strong></span></div>
                <p className="muted-sm" style={{ margin: '12px 0 0' }}>Illustrative preview · Share diagnostics directly with a PrepDragon tutor in 1-to-1 lessons.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="exams" className="band reveal">
          <div className="container">
            <div className="section-head"><h2>Exam tracks &amp; built-in study tools</h2><p>Designed for Italian university admission tests and International Baccalaureate STEM exams.</p></div>
            <div className="tracks-grid">
              <div className="track-card"><strong>TOLC-I</strong><span>Engineering · Math, Logic &amp; Sciences (+1 / −0.25) · {TRACK_COUNTS['tolc-i'] || 0}-question practice set</span></div>
              <div className="track-card"><strong>TOLC-S</strong><span>Sciences · Basic Math &amp; Reasoning · {TRACK_COUNTS['tolc-s'] || 0}-question practice set</span></div>
              <div className="track-card"><strong>TOLC-MED</strong><span>Medicine · Chemistry, Stoichiometry &amp; Physics · {TRACK_COUNTS['tolc-med'] || 0}-question practice set</span></div>
              <div className="track-card"><strong>IB Math AA &amp; AI</strong><span>SL / HL · Paper 1 (No-Calc) &amp; Paper 2 (GDC) · {(TRACK_COUNTS['ib-math-aa'] || 0) + (TRACK_COUNTS['ib-math-ai'] || 0)}-question practice sets</span></div>
              <div className="track-card"><strong>IB Physics</strong><span>SL / HL · Mechanics, Waves &amp; Data Booklet · {TRACK_COUNTS['ib-physics'] || 0}-question practice set</span></div>
            </div>
            <p className="muted-sm" style={{ marginTop: 10 }}>Practice sets grow section by section — the exam brief always shows exactly how many questions are available per section.</p>
            <div className="tool-strip"><span className="tool-pill">LaTeX Math &amp; Formula Booklet</span><span className="tool-pill">Interactive Periodic Table</span><span className="tool-pill">IB Graphing Calculator (GDC)</span><span className="tool-pill">Scratchpad &amp; Custom Question Builder</span></div>
          </div>
        </section>

        <section id="tutoring" className="band reveal">
          <div className="container">
            <div className="section-head">
              <span className="card-tag">Human Mentorship + Daily Practice</span>
              <h2>Live webinars &amp; 1-to-1 lessons with specialized tutors</h2>
              <p>Apps build the daily study habit; experienced human tutors unlock deep intuition and exam confidence. Founded by an active tutor, PrepDragon connects your daily diagnostics directly to real mentoring.</p>
            </div>
            <div className="grid-2">
              <article className="card">
                <span className="card-tag">Small-Group Interactive</span><h3>Live Exam-Strategy Webinars</h3>
                <p className="muted-sm">Focused 60-minute workshops tackling high-yield TOLC &amp; IB traps live—interactive problem solving, pacing tactics, and open Q&amp;A in a calm, supportive room.</p>
                <ul className="clean-list"><li>TOLC-I / S / MED negative-marking risk strategy &amp; mental-math shortcuts</li><li>IB Math AA Paper 1 exact-value techniques &amp; IB Physics markscheme phrasing</li><li>Parent-friendly Q&amp;A on study timelines without burnout</li></ul>
                <div style={{ marginTop: 16 }}><button type="button" className="btn btn-sm" onClick={() => { setInqService('Live Strategy Webinar'); setInqOpen(true); }}>Reserve Next Webinar →</button></div>
              </article>
              <article className="card">
                <span className="card-tag">Personalized Guidance</span><h3>1-to-1 Private Lessons with Specialized Tutors</h3>
                <p className="muted-sm">Work one-on-one with vetted STEM tutors who speak both TOLC and IB fluently. Your Mastery Boxes show what to reinforce between sessions so lesson time goes straight to breakthroughs.</p>
                <ul className="clean-list"><li>Pre-session diagnostic alignment using your PrepDragon Weak-Topic stats</li><li>Custom practice packs loaded directly into your PrepDragon Learn path</li><li>Available in English and Italian, matched to your exam schedule</li></ul>
                <div style={{ marginTop: 16 }}><button type="button" className="btn btn-sm btn-primary" onClick={() => { setInqService('1-to-1 Private Lesson'); setInqOpen(true); }}>Request 1-to-1 Lesson →</button></div>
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
                    <span className="muted-sm">Nothing is sent yet — you’ll review a draft email next.</span>
                  </div>
                </form>
                {inqDone && (
                  <div className="inquiry-confirm" ref={inqConfirmRef} tabIndex={-1} role="status">
                    <strong>Your {inqDone.service} request ({inqDone.track}) is saved on this device — nothing has been sent yet.</strong>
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
            <div className="section-head"><h2>Simple, student-friendly plans — start free in your browser.</h2><p>Full daily practice and dual-mode preview available right now with zero credit card required.</p></div>
            <div className="pricing-grid">
              {[
                ['Explore', 'Free Preview', '€0', 'Try lessons, both modes, and built-in exam tools right in your browser.', '', 'Try Free Now'],
                ['CISIA', 'TOLC Pass', 'Coming soon', 'TOLC-I, TOLC-S & TOLC-MED timed practice sets + CISIA scoring analytics.', '', 'Notify me'],
                ['IB Diploma', 'IB Pass', 'Coming soon', 'IB Math AA, Math AI & Physics section papers + Exam GDC + Band 1–7 insights.', '', 'Notify me'],
                ['Best Value', 'Dual Pass (IB + TOLC)', 'Coming soon', 'Full access to every IB & TOLC track, GDC, and cross-exam stats.', 'featured', 'Notify me'],
              ].map(([tag, name, price, desc, cls, cta]) => (
                <article key={name} className={`price-card ${cls}`}>
                  <div><span className="card-tag">{tag}</span><h3>{name}</h3><div className="price-num">{price}</div><p className="muted-sm">{desc}</p></div>
                  {name === 'Free Preview'
                    ? <button type="button" className="btn" onClick={goApp}>{cta}</button>
                    : (
                      <>
                        <span className="tool-pill" style={{ alignSelf: 'flex-start' }}>Coming soon</span>
                        <button type="button" className="btn" onClick={() => { setInqService('Diagnostic Consultation'); setInqOpen(true); document.getElementById('tutoring')?.scrollIntoView({ behavior: 'smooth' }); }}>
                          Notify me at launch →
                        </button>
                        <span className="muted-sm">No payment yet — tell us your track below and we’ll email you at launch.</span>
                      </>
                    )}
                </article>
              ))}
            </div>
            <p className="muted-sm" style={{ marginTop: 14 }}>Open browser preview — no credit card required to start. Optional live webinars and 1-to-1 specialized tutor packages can be requested directly in the Tutoring section above.</p>
          </div>
        </section>

        <section id="faq" className="band reveal">
          <div className="container">
            <div className="section-head"><h2>Frequently asked questions</h2></div>
            <div className="faq-list">
              {[
                ["Isn't Dragon Mode a distraction from serious studying?", 'No. Dragon Mode is a calm daily habit loop (streaks, Effort XP, and Mastery Boxes) designed to remove study anxiety. Every timed simulation can be switched with one click to Serious Exam Mode, which hides all companion visuals.'],
                ['Do the mock exams follow real CISIA TOLC and IB rules?', 'Yes. TOLC tracks model section question counts, timers, and +1 / −0.25 / 0 negative marking. IB tracks separate no-calculator Paper 1 and GDC-enabled Paper 2 rules.'],
                ['Can PrepDragon work alongside my private tutor?', 'Yes — PrepDragon was created by a tutor specifically to support tutoring! Students use daily drills to lock in formulas between sessions, and you can also request live strategy webinars or 1-to-1 lessons with our specialized STEM tutors.'],
                ['Is PrepDragon affiliated with CISIA or the IB Organization?', 'No. PrepDragon is an independent practice tool and is not affiliated with, endorsed by, or sponsored by CISIA or the International Baccalaureate Organization (IBO). All questions are original practice items.'],
                ['Can students practice on a phone as well as a laptop?', 'Yes. PrepDragon runs in modern desktop and mobile browsers so students can drill questions on the go and take full timed simulations at a desk.'],
                ['How is student data stored and protected?', 'The current browser preview saves study progress locally on the user\u2019s device with no ads or third-party advertising trackers. Cloud accounts and parent reporting will follow strict GDPR minimization rules.'],
              ].map(([q, a]) => <details key={q} className="faq-item"><summary>{q}</summary><p>{a}</p></details>)}
            </div>
          </div>
        </section>

        <section className="band reveal">
          <div className="container">
            <div className="cta-banner">
              <div><h2 style={{ margin: '0 0 6px' }}>Ready for calm daily study and exam confidence?</h2><p className="muted-sm" style={{ margin: 0 }}>Open the app in your browser, meet the founder on About Us, or book a 1-to-1 tutoring session.</p></div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="btn" onClick={goAbout}>Read Our Story</button>
                <button type="button" className="btn btn-primary" onClick={goApp}>Launch PrepDragon Free</button>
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
