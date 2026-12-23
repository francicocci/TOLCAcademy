import { registerSW } from 'virtual:pwa-register';

const RELOAD_KEY = 'prepdragon_sw_reload_ts';
const RELOAD_COOLDOWN_MS = 10_000;
let reloadPending = false;

function isExamActive() {
  return typeof document !== 'undefined' && document.body?.dataset?.examInProgress === '1';
}

function safeReloadOnce() {
  if (reloadPending) return;
  if (isExamActive()) {
    reloadPending = true;
    return;
  }
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last < RELOAD_COOLDOWN_MS) return;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch { /* private mode */ }
  window.location.reload();
}

/** Registers the vite-plugin-pwa service worker (autoUpdate) and surfaces update/offline state. */
export function registerPWA() {
  // Recover cleanly when a lazy route chunk hash goes stale right after a deploy.
  window.addEventListener('vite:preloadError', (e) => {
    e.preventDefault();
    safeReloadOnce();
  });

  if (!('serviceWorker' in navigator)) return () => {};
  const hadController = Boolean(navigator.serviceWorker.controller);

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController) safeReloadOnce();
  });

  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      // autoUpdate mode: activate new worker and reload via controllerchange (or fallback).
      updateSW(true).catch(() => safeReloadOnce());
    },
    onOfflineReady() {
      // App shell + visited artwork are cached — the sanctuary works offline.
    },
    onRegisteredSW(swUrl, registration) {
      if (registration) {
        const check = () => registration.update().catch(() => {});
        // Check immediately on launch, on resume, on reconnect, and every 15 minutes.
        check();
        setInterval(check, 15 * 60 * 1000);
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            if (reloadPending && !isExamActive()) safeReloadOnce();
            else check();
          }
        });
        window.addEventListener('online', check);
      }
      void swUrl;
    },
    onRegisterError() {
      // PWAs degrade gracefully to a normal web page (e.g. non-HTTPS preview).
    },
  });
  return updateSW;
}

/** Captures the Android/Chrome install prompt; iOS Safari uses Share → Add to Home Screen. */
let deferredPrompt = null;
const installListeners = new Set();
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installListeners.forEach((fn) => fn(true));
});
window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  installListeners.forEach((fn) => fn(false));
});
export function onInstallAvailability(fn) {
  installListeners.add(fn);
  fn(Boolean(deferredPrompt));
  return () => installListeners.delete(fn);
}
export async function promptInstall() {
  if (!deferredPrompt) return 'unavailable';
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  deferredPrompt = null;
  installListeners.forEach((fn) => fn(false));
  return outcome;
}
