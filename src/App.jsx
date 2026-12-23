import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import usePrepStore from './state/usePrepStore.js';
import useSpringPinchZoom from './utils/useSpringPinchZoom.js';
import { attachButtonSounds } from './utils/soundEngine.js';

const loadAppPage = () => import('./pages/AppPage.jsx');
const LandingPage = lazy(() => import('./pages/LandingPage.jsx'));
const AppPage = lazy(loadAppPage);
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'));

export function prefetchApp() {
  loadAppPage();
}

/** Tiny history router: `/` landing · `/app` app · `/about` about (SPA fallback via PWA navigateFallback). */
function routeFromLocation() {
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path.endsWith('/app') || path.endsWith('/app.html')) return 'app';
  if (path.endsWith('/about') || path.endsWith('/about.html')) return 'about';
  return 'landing';
}

export default function App() {
  const [route, setRoute] = useState(routeFromLocation);
  const mode = usePrepStore((s) => s.state.mode);
  const toggleMode = usePrepStore((s) => s.toggleMode);
  const examInProgress = usePrepStore((s) => s.state.examInProgress);
  useSpringPinchZoom();

  // Keep both data-theme (landing.css) and data-mode (app.css) aligned across routes.
  useEffect(() => {
    document.body.setAttribute('data-theme', mode === 'serious' ? 'serious' : 'gamified');
    document.body.setAttribute('data-mode', mode);
  }, [mode]);

  // Flag active timed exams so service-worker updates defer reload until after submit/exit.
  useEffect(() => {
    document.body.setAttribute('data-exam-in-progress', examInProgress ? '1' : '0');
  }, [examInProgress]);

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

  // Block right-click Save Image and drag-to-desktop on all artwork (text remains selectable).
  useEffect(() => {
    const blockImgAction = (e) => {
      if (e.target instanceof Element && e.target.closest('img')) e.preventDefault();
    };
    document.addEventListener('contextmenu', blockImgAction);
    document.addEventListener('dragstart', blockImgAction);
    return () => {
      document.removeEventListener('contextmenu', blockImgAction);
      document.removeEventListener('dragstart', blockImgAction);
    };
  }, []);

  // Delegated tactile button sounds (skipped for controls tagged with data-sfx).
  useEffect(() => attachButtonSounds(), []);

  const fallback = <div className="app-shell" style={{ minHeight: '100vh' }} aria-busy="true" />;
  return (
    <Suspense fallback={fallback}>
      {route === 'app'
        ? <AppPage goLanding={goLanding} goAbout={goAbout} />
        : route === 'about'
          ? <AboutPage goLanding={goLanding} goApp={goApp} />
          : <LandingPage goApp={goApp} goAbout={goAbout} />}
    </Suspense>
  );
}
