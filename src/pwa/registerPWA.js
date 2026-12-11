import { registerSW } from 'virtual:pwa-register';

/** Registers the vite-plugin-pwa service worker (autoUpdate) and surfaces update/offline state. */
export function registerPWA() {
  if (!('serviceWorker' in navigator)) return () => {};
  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      // autoUpdate mode: the new worker activates itself; just reload when it takes control.
      updateSW(true).catch(() => window.location.reload());
    },
    onOfflineReady() {
      // App shell + visited artwork are cached — the sanctuary works offline.
    },
    onRegisteredSW(swUrl, registration) {
      if (registration) {
        // Check immediately on launch (installed PWAs otherwise sit on a stale
        // precache for up to an hour), on every app resume (visibilitychange —
        // installed apps are usually resumed, not relaunched), then hourly.
        registration.update().catch(() => {});
        setInterval(() => registration.update().catch(() => {}), 60 * 60 * 1000);
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') registration.update().catch(() => {});
        });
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
