import { useCallback, useEffect, useState } from 'react';
import LandingPage from './pages/LandingPage.jsx';
import AppPage from './pages/AppPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import usePrepStore from './state/usePrepStore.js';

/** Tiny history router: `/` landing · `/app` app · `/about` about (SPA fallback via PWA navigateFallback). */
function routeFromLocation() {
  const path = window.location.pathname;
  if (path.endsWith('/app') || path.endsWith('/app.html')) return 'app';
  if (path.endsWith('/about') || path.endsWith('/about.html')) return 'about';
  return 'landing';
}

export default function App() {
  const [route, setRoute] = useState(routeFromLocation);
  const mode = usePrepStore((s) => s.state.mode);
  const toggleMode = usePrepStore((s) => s.toggleMode);
  const examInProgress = usePrepStore((s) => s.state.examInProgress);

  // Keep both data-theme (landing.css) and data-mode (app.css) aligned across routes.
  useEffect(() => {
    document.body.setAttribute('data-theme', mode === 'serious' ? 'serious' : 'gamified');
    document.body.setAttribute('data-mode', mode);
  }, [mode]);

  const go = useCallback((next, path) => {
    setRoute(next);
    if (path && window.location.pathname !== path) window.history.pushState({}, '', path);
    window.scrollTo({ top: 0 });
  }, []);
  const goApp = useCallback(() => go('app', 'app'), [go]);
  const goLanding = useCallback(() => go('landing', './'), [go]);
  const goAbout = useCallback(() => go('about', 'about'), [go]);

  useEffect(() => {
    const onPop = () => setRoute(routeFromLocation());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Alt+M toggles Serious Exam Mode everywhere (legacy behaviour, preserved).
  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey && (e.key === 'm' || e.key === 'M') && !examInProgress) { e.preventDefault(); toggleMode(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleMode, examInProgress]);

  if (route === 'app') return <AppPage goLanding={goLanding} goAbout={goAbout} />;
  if (route === 'about') return <AboutPage goLanding={goLanding} goApp={goApp} />;
  return <LandingPage goApp={goApp} goAbout={goAbout} />;
}
