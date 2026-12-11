import { ExamModeSwitch } from './LandingPage.jsx';

/** Ported from legacy about.html (docs/legacy/about-vanilla.html). */
export default function AboutPage({ goLanding, goApp }) {
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <button type="button" className="brand" onClick={goLanding} style={{ background: 'none', border: 0, cursor: 'pointer' }} aria-label="PrepDragon Home">
            <img className="brand-logo" src="./assets/brand/prepdragon-logo.png" alt="PrepDragon emblem" width="50" height="50" />
            <div className="brand-text-stack">
              <span className="brand-wordmark">Prep<span>Dragon</span></span>
              <span className="brand-subtag">TOLC · IB · STEM</span>
            </div>
          </button>
          <div className="header-controls">
            <ExamModeSwitch />
            <button type="button" className="btn btn-sm btn-primary" onClick={goApp}>Open App</button>
          </div>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="container">
            <span className="eyebrow">About Us · Built by a Tutor &amp; Learner</span>
            <h1>From both sides of the desk: making hard exam prep feel safe, steady, and human.</h1>
            <p className="hero-sub">PrepDragon started with a simple observation after years spent both sitting STEM exams as a student and coaching students one-on-one as a tutor: most learners do not fail because they lack ability — they shut down when practice feels punitive, chaotic, or lonely.</p>
          </div>
        </section>
        <section className="band">
          <div className="container grid-2">
            <article className="card">
              <span className="card-tag">As a Learner</span><h2>Knowing how exam pressure feels</h2>
              <p className="muted-sm">Preparing for timed STEM admission tests like CISIA TOLC or IB Math &amp; Physics can feel overwhelming: negative-marking penalties, dense formula booklets, and giant question PDFs make it hard to know where to start without burning out.</p>
              <p className="muted-sm" style={{ marginBottom: 0 }}>What turns anxiety into momentum is clear structure—small daily units, visual Mastery Boxes that show honest progress, and step-by-step explanations that treat every wrong attempt as feedback rather than failure.</p>
            </article>
            <article className="card">
              <span className="card-tag">As a Tutor</span><h2>Seeing what helps students click</h2>
              <p className="muted-sm">Sitting across from students in private lessons teaches you what software alone cannot replace: encouragement, calm pacing, and spotting the exact misconception behind a recurring mistake.</p>
              <p className="muted-sm" style={{ marginBottom: 0 }}>A great tutor should not have to spend half a lesson drilling basic arithmetic tables or guessing which unit went cold during the week. PrepDragon handles the daily habit and skill tracking so human mentoring goes further.</p>
            </article>
          </div>
        </section>
        <section className="band">
          <div className="container">
            <span className="card-tag">Our Principles</span><h2>A safe environment with real academic standards</h2>
            <div className="pricing-grid" style={{ marginTop: 16, gridTemplateColumns: 'repeat(3, 1fr)' }}>
              <article className="card"><h3>Zero Shame on Mistakes</h3><p className="muted-sm" style={{ marginBottom: 0 }}>Effort XP rewards showing up, reading worked steps, and retrying until you truly earn Proficiency or Mastery—never mocking wrong answers.</p></article>
              <article className="card"><h3>Pro-Tutor Philosophy</h3><p className="muted-sm" style={{ marginBottom: 0 }}>Built by a tutor, PrepDragon respects teaching. Pair daily self-paced practice with our live strategy webinars and 1-to-1 lessons whenever you want human depth.</p></article>
              <article className="card"><h3>Safe, Ad-Free Space</h3><p className="muted-sm" style={{ marginBottom: 0 }}>Zero third-party ads, zero predatory mechanics, and a 1-click Serious mode toggle so younger learners practice in peace and test with discipline.</p></article>
            </div>
          </div>
        </section>
        <section className="band">
          <div className="container">
            <div className="cta-banner">
              <div><h2 style={{ marginBottom: 6 }}>Start practicing or meet a specialized tutor</h2><p className="muted-sm" style={{ margin: 0 }}>Jump straight into the interactive app or request a webinar / 1-to-1 lesson.</p></div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="btn" onClick={() => { goLanding(); setTimeout(() => document.getElementById('tutoring')?.scrollIntoView({ behavior: 'smooth' }), 50); }}>Webinars &amp; 1-to-1 Tutoring</button>
                <button type="button" className="btn btn-primary" onClick={goApp}>Launch PrepDragon Free →</button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <span><strong>PrepDragon</strong> · Independent TOLC &amp; IB STEM Preparation</span>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <button type="button" onClick={goLanding} style={{ background: 'none', border: 0, fontWeight: 600, cursor: 'pointer' }}>Home</button>
            <button type="button" onClick={goApp} style={{ background: 'none', border: 0, fontWeight: 600, cursor: 'pointer' }}>Open App</button>
          </div>
        </div>
      </footer>
    </>
  );
}
