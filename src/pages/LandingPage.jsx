import { useEffect, useRef, useState } from 'react';
import { onInstallAvailability, promptInstall } from '../pwa/registerPWA.js';
import usePrepStore from '../state/usePrepStore.js';
import { SLIDES } from '../data/dragonSlides.js';
import ExamModeSwitch from '../components/ExamModeSwitch.jsx';
import { playSfx } from '../utils/soundEngine.js';

// Static counts keep the 50 KB question bank out of the Landing bundle.
const TRACK_COUNTS = { 'tolc-i': 36, 'tolc-s': 18, 'tolc-med': 16, 'ib-math-aa': 18, 'ib-math-ai': 18, 'ib-physics': 18, 'sat-math': 28 };
const HERO_TRACKS = ['TOLC-I', 'IB Math', 'Digital SAT', 'IB Physics'];
const prefetchApp = () => import('./AppPage.jsx');

const PLAN_GOALS = [
  { id: 'tolc', label: 'Italian Uni (TOLC)' },
  { id: 'ib', label: 'IB Diploma' },
  { id: 'sat', label: 'International Uni (SAT)' },
];

const PLANS_BY_GOAL = {
  tolc: [
    ['Explore', 'Free Preview', '€0', 'Lessons, both modes, and built-in tools in your browser.', '', 'Start Free'],
    ['CISIA', 'TOLC Pass', 'Coming soon', 'Timed TOLC-I, TOLC-S, and Med sets with +1 / −0.25 insights.', 'featured', 'Notify me'],
  ],
  ib: [
    ['Explore', 'Free Preview', '€0', 'IB lessons, Paper 1/2 rules, and formula booklet.', '', 'Start Free'],
    ['IB Diploma', 'IB Pass', 'Coming soon', 'Math AA, AI, and Physics papers with GDC and Band 1–7 tracking.', '', 'Notify me'],
    ['Best Value', 'IB + Uni Bridge', 'Coming soon', 'IB Diploma prep paired with Digital SAT Math & TOLC.', 'featured', 'Notify me'],
  ],
  sat: [
    ['Explore', 'Free Preview', '€0', 'Digital SAT Math drills and graphing calculator.', '', 'Start Free'],
    ['Bocconi · EU · US', 'SAT Math Pass', 'Coming soon', '2-module drills with no guessing penalty for Bocconi, Polimi & US/EU.', 'featured', 'Notify me'],
    ['IB + Uni', 'IB + SAT Bundle', 'Coming soon', 'Combine IB Math/Physics with Digital SAT Math in one place.', '', 'Notify me'],
  ],
};

export default function LandingPage({ goApp, goAbout }) {
  const mode = usePrepStore((s) => s.state.mode);
  const toggleMode = usePrepStore((s) => s.toggleMode);
  const serious = mode === 'serious';

  const [carIdx, setCarIdx] = useState(0);
  const [carPet, setCarPet] = useState(false);
  const [heroPet, setHeroPet] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [installable, setInstallable] = useState(false);
  const [planGoal, setPlanGoal] = useState('tolc');

  const [inqOpen, setInqOpen] = useState(false);
  const [inqService, setInqService] = useState('1-to-1 Private Lesson');
  const [inqDone, setInqDone] = useState(null);
  const [inqCopied, setInqCopied] = useState(false);
  const [inqFields, setInqFields] = useState({ track: 'TOLC-I (Engineering)', name: '', email: '', goal: '' });

  const inqNameRef = useRef(null);
  const inqConfirmRef = useRef(null);
  const blinkTimer = useRef(null);
  const heroPetTimer = useRef(null);

  useEffect(() => {
    if (inqOpen) inqNameRef.current?.focus({ preventScroll: true });
  }, [inqOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (menuOpen) setMenuOpen(false);
        if (inqOpen) setInqOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inqOpen, menuOpen]);

  useEffect(() => onInstallAvailability(setInstallable), []);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return undefined;
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    if (reducedMotion) return undefined;
    const id = setInterval(() => {
      if (!document.hidden) setTrackIdx((i) => (i + 1) % HERO_TRACKS.length);
    }, 2800);
    return () => clearInterval(id);
  }, [reducedMotion]);

  useEffect(() => {
    if (serious) return undefined;
    const id = setInterval(() => {
      if (carPet || document.hidden) return;
      setCarPet(true);
      blinkTimer.current = setTimeout(() => setCarPet(false), 240);
    }, 3200);
    return () => {
      clearInterval(id);
      clearTimeout(blinkTimer.current);
    };
  }, [serious, carPet]);

  useEffect(() => () => clearTimeout(heroPetTimer.current), []);

  const slide = SLIDES[carIdx];
  const renderSlide = (n) => setCarIdx(((n % SLIDES.length) + SLIDES.length) % SLIDES.length);
  const petHero = () => {
    playSfx('dragonPet', { mode: 'gamified', species: 'ember' });
    setHeroPet(true);
    clearTimeout(heroPetTimer.current);
    heroPetTimer.current = setTimeout(() => setHeroPet(false), 1450);
  };

  const trackWord = reducedMotion ? 'TOLC, IB & SAT' : HERO_TRACKS[trackIdx];
  const totalQuestions = Object.values(TRACK_COUNTS).reduce((sum, n) => sum + n, 0);

  const openAbout = () => {
    setMenuOpen(false);
    goAbout();
  };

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
            <img className="brand-mark" src="./assets/brand/prepdragon-mark.svg" alt="" width="34" height="34" fetchPriority="high" />
            <span className="brand-name">Prep<span>Dragon</span></span>
          </a>

          <nav className="nav-links" aria-label="Page navigation">
            <a href="#exams">Exams</a>
            <a href="#pricing">Plans</a>
            <button type="button" className="nav-link-btn" onClick={openAbout}>About</button>
          </nav>

          <div className="header-controls">
            <div className="header-mode-switch">
              <ExamModeSwitch />
            </div>
            <button type="button" className="btn btn-sm btn-primary" onPointerEnter={prefetchApp} onFocus={prefetchApp} onClick={goApp}>
              Open App
            </button>
            <button
              type="button"
              className="lp-menu-btn"
              aria-expanded={menuOpen}
              aria-controls="lp-mobile-drawer"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? (
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M3 6.5h14M3 13.5h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div id="lp-mobile-drawer" className="lp-mobile-drawer">
            <nav className="lp-mobile-drawer-links" aria-label="Mobile navigation">
              <a href="#companions" onClick={() => setMenuOpen(false)}>Companions</a>
              <a href="#exams" onClick={() => setMenuOpen(false)}>Exams</a>
              <a href="#pricing" onClick={() => setMenuOpen(false)}>Plans</a>
              <a href="#tutoring" onClick={() => setMenuOpen(false)}>Tutoring</a>
              <button type="button" onClick={openAbout}>About</button>
            </nav>
            <div className="lp-mobile-drawer-mode">
              <span>Mode</span>
              <ExamModeSwitch />
            </div>
          </div>
        )}
      </header>

      <main id="top">
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <h1>
                <span className="hero-line-mask"><span className="hero-line" style={{ '--d': '0ms' }}>Daily practice for</span></span>
                <span className="hero-line-mask">
                  <span className="hero-line" style={{ '--d': '90ms' }}>
                    <span className="hero-kinetic-wrap">
                      <span key={trackWord} className="hero-kinetic-word">{trackWord}</span>
                    </span>
                  </span>
                </span>
                <span className="hero-line-mask"><span className="hero-line" style={{ '--d': '180ms' }}>with real timed mocks.</span></span>
              </h1>
              <p className="hero-sub hero-fade-in" style={{ '--d': '220ms' }}>
                Build a daily habit with your dragon, or flip to Serious Mode for official exam rules.
              </p>
              <div className="hero-ctas hero-fade-in" style={{ '--d': '280ms' }}>
                <button type="button" className="btn btn-primary" onPointerEnter={prefetchApp} onFocus={prefetchApp} onClick={goApp}>
                  Start Free →
                </button>
                <a className="btn" href="#tutoring">Tutoring</a>
              </div>
              <div className="hero-highlights hero-fade-in" style={{ '--d': '340ms' }} aria-label="Platform highlights">
                <span>7 exam tracks</span>
                <span>{totalQuestions}+ questions</span>
                <span>Ad-free</span>
              </div>
            </div>

            <aside className="preview-card hero-fade-in" style={{ '--d': '180ms' }} aria-label="Live Dual-Mode App Preview">
              <div className="preview-topbar">
                <span className="preview-label">Live preview</span>
                <ExamModeSwitch />
              </div>
              <div className="preview-body">
                {!serious ? (
                  <div id="preview-dragon">
                    <div className="dragon-stage">
                      <img className="scene-bg" src="./assets/scenes/room-habbo-25d.webp?v=14" alt="Cozy pixel-art study sanctuary" fetchPriority="high" decoding="async" />
                      <img className="dragon-pet" src={heroPet ? './assets/sprites/hatchling-blink.webp' : './assets/sprites/hatchling-idle.webp'} alt="Hatchling dragon companion" fetchPriority="high" decoding="async" />
                      <div className={`hero-hearts${heroPet ? ' active' : ''}`} aria-hidden="true">
                        <img src="./assets/sprites/icon-heart.png?v=1" alt="" />
                        <img src="./assets/sprites/icon-heart.png?v=1" alt="" />
                        <img src="./assets/sprites/icon-heart.png?v=1" alt="" />
                      </div>
                      <span className="pixel-pill">LV 4 IGNIS · 7-DAY STREAK</span>
                      <button type="button" data-sfx="pet" className="stage-pet-btn" title="Pet Ignis" onClick={petHero}>
                        <img src="./assets/sprites/icon-pet.png?v=1" alt="" aria-hidden="true" />
                        <span>Pet</span>
                      </button>
                    </div>
                    <div className="xp-row"><span>Daily Study Quest</span><strong>240 / 300 XP</strong></div>
                    <div className="xp-bar" aria-hidden="true"><div className="xp-fill" /></div>
                    <div className="math-snippet">
                      <span className="math-expr">log<sub>2</sub>(x − 1) = 3 &nbsp;→&nbsp; x = 9</span>
                      <span className="xp-gain">+25 XP · 1 Starberry</span>
                    </div>
                  </div>
                ) : (
                  <div id="preview-serious" className="serious-panel">
                    <div className="serious-head">
                      <span>TOLC-I · Mathematics · 48:12</span>
                      <span className="score-chip">+1 · −0.25 · 0</span>
                    </div>
                    <div className="serious-q">
                      <strong>Q4.</strong> Solve for <em>x</em>: &nbsp;<span className="math-expr">log<sub>2</sub>(x − 1) = 3</span>
                    </div>
                    <div className="options-grid">
                      <div className="opt-chip">A. 7</div>
                      <div className="opt-chip selected">B. 9</div>
                      <div className="opt-chip">C. 10</div>
                      <div className="opt-chip">D. 11</div>
                    </div>
                    <div className="tools-row">
                      <span className="tool-tag">Formula Booklet</span>
                      <span className="tool-tag">Periodic Table</span>
                      <span className="tool-tag">Scratchpad</span>
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </section>

        <section id="companions" className="band reveal">
          <div className="container">
            <div className="section-head">
              <h2>Study companions</h2>
              <p>Unlock Fire and Electro dragons as you practice, or hide them anytime in Serious Mode.</p>
            </div>
            {serious ? (
              <div className="serious-companions-note">
                <span><strong>Serious Mode is on.</strong> Companions are hidden during focused practice.</span>
                <button type="button" className="btn btn-sm" onClick={() => toggleMode()}>Switch to Dragon</button>
              </div>
            ) : (
              <div
                className="lp-carousel"
                id="lp-dragon-carousel"
                tabIndex="0"
                role="group"
                aria-label="Dragon companion showcase"
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') renderSlide(carIdx - 1);
                  if (e.key === 'ArrowRight') renderSlide(carIdx + 1);
                }}
              >
                <button type="button" className="lp-carousel-nav" aria-label="Previous dragon" onClick={() => renderSlide(carIdx - 1)}>‹</button>
                <div className="lp-carousel-stage">
                  <div className="lp-carousel-pedestal">
                    <img className="lp-carousel-img" src={carPet ? slide.blink : slide.idle} alt={slide.name} loading="lazy" decoding="async" />
                    <div className={`hero-hearts${carPet ? ' active' : ''}`} aria-hidden="true">
                      <img src="./assets/sprites/icon-heart.png?v=1" alt="" />
                      <img src="./assets/sprites/icon-heart.png?v=1" alt="" />
                      <img src="./assets/sprites/icon-heart.png?v=1" alt="" />
                    </div>
                  </div>
                  <div>
                    <div className="lp-carousel-meta">
                      <span className="card-tag" style={{ margin: 0 }}>{slide.lineage}</span>
                      <span className="tool-pill">{slide.unlock}</span>
                    </div>
                    <h3 style={{ margin: '0 0 8px', fontSize: '1.45rem' }}>{slide.name}</h3>
                    <p className="muted-sm" style={{ margin: '0 0 18px', maxWidth: '46ch' }}>{slide.desc}</p>
                    <div className="lp-carousel-actions">
                      <button type="button" className="btn btn-sm" onClick={goApp}>Raise in Sanctuary →</button>
                      <span className="muted-sm" aria-live="polite">{carIdx + 1} / {SLIDES.length}</span>
                    </div>
                  </div>
                </div>
                <button type="button" className="lp-carousel-nav" aria-label="Next dragon" onClick={() => renderSlide(carIdx + 1)}>›</button>
              </div>
            )}
          </div>
        </section>

        <section id="exams" className="band reveal">
          <div className="container">
            <div className="section-head">
              <h2>Exam tracks</h2>
              <p>Official section rules for Italian TOLC, IB Diploma STEM, and Digital SAT Math.</p>
            </div>
            <div className="tracks-grid">
              <div className="track-card"><strong>TOLC-I</strong><span>Engineering · {TRACK_COUNTS['tolc-i']} Qs · +1 / −0.25</span></div>
              <div className="track-card"><strong>TOLC-S</strong><span>Sciences · {TRACK_COUNTS['tolc-s']} Qs</span></div>
              <div className="track-card"><strong>TOLC-MED</strong><span>Medicine · {TRACK_COUNTS['tolc-med']} Qs</span></div>
              <div className="track-card"><strong>IB Math AA &amp; AI</strong><span>SL / HL · {TRACK_COUNTS['ib-math-aa'] + TRACK_COUNTS['ib-math-ai']} Qs</span></div>
              <div className="track-card"><strong>IB Physics</strong><span>SL / HL · {TRACK_COUNTS['ib-physics']} Qs</span></div>
              <div className="track-card"><strong>Digital SAT Math</strong><span>MCQ + Free Response · {TRACK_COUNTS['sat-math']} Qs</span></div>
            </div>
            <div className="tool-strip">
              <span className="tool-pill">Formula Booklet</span>
              <span className="tool-pill">Periodic Table</span>
              <span className="tool-pill">Graphing Calculator</span>
              <span className="tool-pill">Scratchpad</span>
            </div>
          </div>
        </section>

        <section id="pricing" className="band reveal">
          <div className="container">
            <div className="section-head">
              <h2>Plans</h2>
              <p>Pick your goal. Start free right in your browser.</p>
            </div>
            <div className="plan-goal-tabs" role="tablist" aria-label="Choose your exam goal">
              {PLAN_GOALS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  role="tab"
                  aria-selected={planGoal === g.id}
                  className={`plan-goal-tab${planGoal === g.id ? ' is-active' : ''}`}
                  onClick={() => setPlanGoal(g.id)}
                >
                  {g.label}
                </button>
              ))}
            </div>
            <div className={`pricing-grid pricing-grid--${PLANS_BY_GOAL[planGoal].length}`}>
              {PLANS_BY_GOAL[planGoal].map(([tag, name, price, desc, cls, cta]) => (
                <article key={`${planGoal}-${name}`} className={`price-card ${cls}`}>
                  <div>
                    <span className="card-tag">{tag}</span>
                    <h3>{name}</h3>
                    <div className="price-num">{price}</div>
                    <p className="muted-sm" style={{ margin: 0 }}>{desc}</p>
                  </div>
                  {name === 'Free Preview' ? (
                    <button type="button" className="btn btn-primary" onClick={goApp}>{cta} →</button>
                  ) : (
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        setInqService('Diagnostic Consultation');
                        setInqOpen(true);
                        document.getElementById('tutoring')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                    >
                      {cta} →
                    </button>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="tutoring" className="band reveal">
          <div className="container">
            <div className="section-head">
              <h2>Tutoring</h2>
              <p>Daily drills build speed. Live sessions fix stubborn gaps.</p>
            </div>
            <div className="grid-2">
              <article className="card">
                <span className="card-tag">Small Group</span>
                <h3>Live Webinars</h3>
                <p className="muted-sm" style={{ margin: '0 0 18px' }}>60-minute workshops on pacing, traps, and live Q&amp;A.</p>
                <button type="button" className="btn btn-sm" onClick={() => { setInqService('Live Strategy Webinar'); setInqOpen(true); }}>
                  Reserve Webinar →
                </button>
              </article>
              <article className="card">
                <span className="card-tag">1-to-1</span>
                <h3>Private Lessons</h3>
                <p className="muted-sm" style={{ margin: '0 0 18px' }}>Work directly in English or Italian using your PrepDragon stats.</p>
                <button type="button" className="btn btn-sm btn-primary" onClick={() => { setInqService('1-to-1 Private Lesson'); setInqOpen(true); }}>
                  Request Lesson →
                </button>
              </article>
            </div>

            {inqOpen && (
              <div className="tutor-inquiry-panel" id="tutor-inquiry-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <span className="card-tag" style={{ margin: 0 }}>Tutoring Request</span>
                    <h3 style={{ margin: '4px 0 0' }}>Tell us what you are preparing for</h3>
                  </div>
                  <button type="button" className="btn btn-sm" onClick={() => setInqOpen(false)}>Close</button>
                </div>
                <form onSubmit={submitInquiry}>
                  <div className="form-grid">
                    <div className="lp-field">
                      <label htmlFor="inq-service">Session Type</label>
                      <select id="inq-service" name="service" className="lp-select" value={inqService} onChange={(e) => setInqService(e.target.value)}>
                        <option>1-to-1 Private Lesson</option>
                        <option>Live Strategy Webinar</option>
                        <option value="Diagnostic Consultation">Free 15-min Study Plan Call</option>
                      </select>
                    </div>
                    <div className="lp-field">
                      <label htmlFor="inq-track">Exam Track</label>
                      <select id="inq-track" name="track" className="lp-select" value={inqFields.track} onChange={(e) => setInqFields((f) => ({ ...f, track: e.target.value }))}>
                        <option>TOLC-I (Engineering)</option>
                        <option>TOLC-S (Sciences)</option>
                        <option>TOLC-MED (Medicine)</option>
                        <option>IB Math AA / AI</option>
                        <option>IB Physics</option>
                        <option>Digital SAT Math</option>
                      </select>
                    </div>
                    <div className="lp-field">
                      <label htmlFor="inq-name">Name</label>
                      <input ref={inqNameRef} id="inq-name" name="name" className="lp-input" type="text" required placeholder="e.g. Marco R." value={inqFields.name} onChange={(e) => setInqFields((f) => ({ ...f, name: e.target.value }))} />
                    </div>
                    <div className="lp-field">
                      <label htmlFor="inq-email">Email</label>
                      <input id="inq-email" name="email" className="lp-input" type="email" required placeholder="you@example.com" value={inqFields.email} onChange={(e) => setInqFields((f) => ({ ...f, email: e.target.value }))} />
                    </div>
                  </div>
                  <div className="lp-field" style={{ marginTop: 12 }}>
                    <label htmlFor="inq-goal">Target Date &amp; Focus Topics</label>
                    <textarea id="inq-goal" name="goal" className="lp-textarea" rows="2" placeholder="e.g. Politecnico di Milano TOLC-I in April — logarithms & geometry" value={inqFields.goal} onChange={(e) => setInqFields((f) => ({ ...f, goal: e.target.value }))} />
                  </div>
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 14, alignItems: 'center' }}>
                    <button type="submit" className="btn btn-primary btn-sm">Prepare Email Request</button>
                    <span className="muted-sm">Draft only — nothing is sent automatically.</span>
                  </div>
                </form>
                {inqDone && (
                  <div className="inquiry-confirm" ref={inqConfirmRef} tabIndex={-1} role="status">
                    <strong>Saved on this device: {inqDone.service} ({inqDone.track}).</strong>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10, alignItems: 'center' }}>
                      <a
                        className="btn btn-primary btn-sm"
                        href={`mailto:tutoring@prepdragon.app?subject=${encodeURIComponent(`PrepDragon ${inqDone.service} - ${inqDone.track}`)}&body=${inqDone.mailBody}`}
                      >
                        Open Email Draft →
                      </a>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={async () => {
                          const text = `Session: ${inqDone.service}\nTrack: ${inqDone.track}\nName: ${inqDone.name}\nEmail: ${inqDone.email}\nGoal: ${inqDone.goal || 'Not specified'}`;
                          try { await navigator.clipboard.writeText(text); setInqCopied(true); }
                          catch { setInqCopied('fail'); }
                        }}
                      >
                        {inqCopied === true ? 'Copied ✓' : inqCopied === 'fail' ? 'Copy failed' : 'Copy details'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <section id="faq" className="band reveal">
          <div className="container">
            <div className="section-head"><h2>FAQ</h2></div>
            <div className="faq-list">
              {[
                ["Isn't Dragon Mode a distraction?", 'Switch to Serious Mode anytime to hide every game element during timed mocks.'],
                ['Do mocks follow official rules?', 'Yes. TOLC uses +1 / −0.25 / 0 scoring, IB splits Paper 1 and Paper 2, and Digital SAT includes free-response math.'],
                ['Can I use PrepDragon with a tutor?', 'Yes. Students drill daily between lessons and share weak-topic stats directly.'],
                ['How is my data stored?', 'Progress saves locally in your browser with no ads or trackers.'],
              ].map(([q, a]) => (
                <details key={q} className="faq-item">
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="band reveal">
          <div className="container">
            <div className="cta-banner">
              <div>
                <h2>Ready to practice?</h2>
                <p className="muted-sm" style={{ margin: 0 }}>Start free in your browser — no account needed.</p>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="btn" onClick={openAbout}>About</button>
                <button type="button" className="btn btn-primary" onPointerEnter={prefetchApp} onFocus={prefetchApp} onClick={goApp}>
                  Start Free →
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="container">
          <div className="footer-top">
            <div className="footer-brand">
              <img className="brand-mark--sm" src="./assets/brand/prepdragon-mark.svg" alt="" width="26" height="26" loading="lazy" decoding="async" />
              <span className="brand-name" style={{ fontSize: '1.05rem' }}>Prep<span>Dragon</span></span>
            </div>
            <nav className="footer-nav" aria-label="Footer links">
              <button type="button" onClick={openAbout}>About</button>
              <a href="#exams">Exams</a>
              <a href="#tutoring">Tutoring</a>
              {installable && <button type="button" onClick={() => promptInstall()}>Install App</button>}
              <button type="button" onClick={goApp}>Open App</button>
            </nav>
          </div>
          <p className="footer-note">
            Independent practice tool. Not affiliated with CISIA, IBO, or College Board. Scores are for study use only.
          </p>
        </div>
      </footer>
    </>
  );
}
