import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// PrepDragon PWA — see .agents/skills/progressive-web-app/SKILL.md
// base './' keeps the build working on the GitHub Pages project sub-path
// (and from file://-style static previews / legacy `?v=` asset URLs).
export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'spa-route-rewrite',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url && /^\/(app|about)(\/|\?|$)/.test(req.url)) req.url = '/index.html';
          next();
        });
      },
      configurePreviewServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url && /^\/(app|about)(\/|\?|$)/.test(req.url)) req.url = '/index.html';
          next();
        });
      },
    },
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false, // registered explicitly in src/pwa/registerPWA.js
      includeAssets: ['icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-192.png', 'icons/maskable-512.png', 'assets/brand/prepdragon-icon.svg', 'assets/brand/prepdragon-mark.svg'],
      manifest: {
        name: 'PrepDragon — TOLC & IB Exam Prep',
        short_name: 'PrepDragon',
        description:
          'A calm daily dragon-evolution habit paired with strict CISIA TOLC & IB simulations: real timers, -0.25 negative marking, crisp LaTeX math, and clear topic diagnostics.',
        id: './',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait-primary',
        background_color: '#1c1518',
        theme_color: '#1c1518',
        categories: ['education'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // SPA deep links (./app) resolve to the shell; offline fallback is the shell itself.
        navigateFallback: 'index.html',
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        // Precache app shell only; KaTeX fonts and artwork runtime-cache on first use.
        globPatterns: ['**/*.{js,css,html}'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.endsWith('.woff2') || url.pathname.endsWith('.woff'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'prepdragon-math-fonts',
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // Brand marks update cleanly across redesigns without waiting 30 days.
            urlPattern: ({ url }) => url.pathname.includes('/assets/brand/'),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'prepdragon-brand',
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // Dragon sprites, scenes, decor and any future audio: immutable-ish art, cache-first.
            urlPattern: ({ url }) => url.pathname.includes('/assets/sprites/') || url.pathname.includes('/assets/scenes/') || url.pathname.includes('roadmap-background'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'prepdragon-artwork',
              expiration: { maxEntries: 240, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: ({ request }) => request.destination === 'audio' || request.destination === 'video',
            handler: 'CacheFirst',
            options: {
              cacheName: 'prepdragon-media',
              expiration: { maxEntries: 40, maxAgeSeconds: 60 * 60 * 24 * 30 },
              rangeRequests: true,
            },
          },
          {
            // Google Fonts stylesheets + font files (the app loads fonts from Google CDN).
            urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com',
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'prepdragon-fonts',
              expiration: { maxEntries: 24, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
  build: { sourcemap: false, chunkSizeWarningLimit: 1200 },
});
