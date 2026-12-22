import ExamModeSwitch from '../components/ExamModeSwitch.jsx';

/** Ported from legacy about.html (docs/legacy/about-vanilla.html). */
export default function AboutPage({ goLanding, goApp }) {
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <button type="button" className="brand" onClick={goLanding} aria-label="PrepDragon Home">
            <img className="brand-mark" src="./assets/brand/prepdragon-mark.svg" alt="" width="34" height="34" />
            <span className="brand-name">Prep<span>Dragon</span></span>
          </button>
          <div className="header-controls">
            <div className="header-mode-switch">
              <ExamModeSwitch />
            </div>
            <button type="button" className="btn btn-sm btn-primary" onClick={goApp}>Open App</button>
          </div>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="container">
            <h1>Built by a physics student and tutor, so my students can succeed.</h1>
            <p className="hero-sub">I’m Francesco, an honors physics student with over three years of tutoring experience in IB Math, IB Physics, and Italian admission tests. I built PrepDragon so my students have a steady place to practice between lessons.</p>
          </div>
        </section>
        <section className="band">
          <div className="container grid-2">
            <article className="card">
              <span className="card-tag">My Background</span><h2>Physics student, 3+ years tutoring</h2>
              <p className="muted-sm">Studying honors physics keeps math at the center of my own week, so I know what it feels like to get stuck on a hard problem and not know where to start.</p>
              <p className="muted-sm" style={{ marginBottom: 0 }}>Over the past three years I have tutored students in IB Math AA and AI (SL/HL), IB Physics, CISIA TOLC-I and TOLC-S, SAT Math, the Bocconi test, and the Italian Esame di Stato.</p>
            </article>
            <article className="card">
              <span className="card-tag">Why PrepDragon</span><h2>A platform for my students to succeed</h2>
              <p className="muted-sm">In 1-to-1 lessons I write tailored LaTeX exercise sheets and walk through tricky problems one step at a time. What my students needed most between sessions was a structured place to keep practicing on their own.</p>
              <p className="muted-sm" style={{ marginBottom: 0 }}>PrepDragon brings daily drills, worked solutions, and timed mocks into one browser app so every lesson can focus on the concepts that actually make things click.</p>
            </article>
          </div>
        </section>
        <section className="band">
          <div className="container">
            <span className="card-tag">How I Teach</span><h2>Practice that backs up real tutoring</h2>
            <div className="pricing-grid about-principles-grid" style={{ marginTop: 16 }}>
              <article className="card"><h3>Step-by-step, zero panic</h3><p className="muted-sm" style={{ marginBottom: 0 }}>Wrong answers still earn Effort XP and open worked solutions right away, so students keep going after mistakes.</p></article>
              <article className="card"><h3>Tailored LaTeX drills</h3><p className="muted-sm" style={{ marginBottom: 0 }}>Clean math notation, topic-by-topic practice, and Serious Mode timers match real TOLC and IB exam conditions.</p></article>
              <article className="card"><h3>Built for real progress</h3><p className="muted-sm" style={{ marginBottom: 0 }}>No ads or trackers. Daily drills build speed on your own; 1-to-1 lessons and workshops fix the gaps that stay stubborn.</p></article>
            </div>
          </div>
        </section>
        <section className="band">
          <div className="container">
            <div className="cta-banner">
              <div><h2 style={{ marginBottom: 6 }}>Want to practice or book a lesson?</h2><p className="muted-sm" style={{ margin: 0 }}>Try the app free in your browser, or request a 1-to-1 session.</p></div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="btn" onClick={() => { goLanding(); setTimeout(() => document.getElementById('tutoring')?.scrollIntoView({ behavior: 'smooth' }), 50); }}>Webinars &amp; 1-to-1 Tutoring</button>
                <button type="button" className="btn btn-primary" onClick={goApp}>Start Free →</button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer>
        <div className="container footer-top" style={{ marginBottom: 0 }}>
          <div className="footer-brand">
            <img className="brand-mark-inline" src="./assets/brand/prepdragon-mark.svg" alt="" width="26" height="26" />
            <span className="brand-name" style={{ fontSize: '1.05rem' }}>Prep<span>Dragon</span></span>
          </div>
          <nav className="footer-nav" aria-label="Footer links">
            <button type="button" onClick={goLanding}>Home</button>
            <button type="button" onClick={goApp}>Open App</button>
          </nav>
        </div>
      </footer>
    </>
  );
}
