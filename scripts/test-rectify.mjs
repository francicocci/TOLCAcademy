import assert from 'node:assert/strict';
import fs from 'node:fs';
import { renderRichText } from '../src/utils/mathRender.js';

const read = (rel) => fs.readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

// 1. Node ESM KaTeX rendering works without CSS loader crash
const mathHtml = renderRichText('Solve $\\log_2(x-1)=3$');
assert.match(mathHtml, /class="katex"/, 'renderRichText must emit KaTeX markup in Node');

// 2. DragonShopModal: no strawberry emoji, hides food swatches, shows earn hint
const shop = read('src/features/dragon/DragonShopModal.jsx');
assert.doesNotMatch(shop, /🍓/, 'DragonShopModal must use icon-starberry.png instead of 🍓');
assert.match(shop, /active\._kind !== 'food' && palettes\.length > 1/, 'DragonShopModal must hide food-only swatches');
assert.match(shop, /shop2-disabled-hint/, 'DragonShopModal must render touch-visible disabled hint');

// 3. AppPage: unified shopping bag icon, distinct Train icon, dock hint, Profile identity
const appPage = read('src/pages/AppPage.jsx');
const shopBtnBlock = appPage.slice(appPage.indexOf('shop-header-btn'), appPage.indexOf('shop-header-btn') + 450);
assert.doesNotMatch(shopBtnBlock, /icon-chest\.png/, 'Header shop button must not use icon-chest.png');
assert.match(shopBtnBlock, /<CareIcon name="bag" \/>/, 'Header shop button must use CareIcon bag');
assert.match(appPage, /action: 'train', icon: 'spark'/, 'Train button must use distinct spark icon');
assert.match(appPage, /sanctuary-dock-hint/, 'Sanctuary dock must render tap feedback hint pill');

// 4. NavTour: trimmed to exactly 4 steps
const tour = read('src/features/onboarding/NavTour.jsx');
const stepsMatch = tour.match(/const STEPS = \[([\s\S]*?)\];/);
assert.ok(stepsMatch, 'NavTour must define STEPS array');
const stepCount = (stepsMatch[1].match(/\{\s*title:/g) || []).length;
assert.equal(stepCount, 4, `NavTour STEPS must contain 4 steps, found ${stepCount}`);

// 5. PathRoadmap: upcoming preview nodes from examSections
const roadmap = read('src/features/path/PathRoadmap.jsx');
assert.match(roadmap, /examSections/, 'PathRoadmap must derive upcoming preview nodes from examSections');
assert.match(roadmap, /is-upcoming/, 'PathRoadmap must render .is-upcoming preview nodes');

// 6. CSS hygiene & accessibility
const appCss = read('src/styles/app.css');
assert.match(appCss, /^:focus-visible\s*\{/m, 'app.css must define global :focus-visible');
const tourRule = appCss.match(/\.tour-popover\s*\{[\s\S]*?\}/);
assert.ok(tourRule, 'app.css must define .tour-popover');
assert.doesNotMatch(tourRule[0], /outline:\s*none/, '.tour-popover must not suppress focus outline unconditionally');
assert.doesNotMatch(appCss, /\.stats-overview-card::after/, 'app.css must not attach vine sprig to .stats-overview-card');
const passageRule = appCss.match(/\.passage-card\s*\{[\s\S]*?\}/);
assert.ok(passageRule, 'app.css must define .passage-card');
assert.doesNotMatch(passageRule[0], /border-left:\s*4px solid var\(--primary\)/, '.passage-card must not use side-tab border');
assert.match(appCss, /\.shop2-swatch\.is-locked::after[\s\S]*?background:\s*rgba\(18,\s*9,\s*6,\s*0\.92\)/, 'Locked swatch diamond must have dark backing');

const landingCss = read('src/styles/landing.css');
assert.doesNotMatch(landingCss, /background-clip:\s*text/, 'landing.css must not use background-clip: text');

// 7. Copy cleanup
const stats = read('src/features/stats/StatsView.jsx');
assert.doesNotMatch(stats, /Your stats start here/, 'StatsView must replace stock empty headline');
assert.doesNotMatch(stats, /Great standing across current topics!/, 'StatsView must replace stock standing copy');
assert.match(stats, /ICON_TROPHY/, 'StatsView League button must use trophy icon');

const exam = read('src/features/math/ExamRunner.jsx');
assert.doesNotMatch(exam, /Solid risk discipline/, 'ExamRunner must replace stiff risk discipline copy');

// 8. Performance invariants
const pinch = read('src/utils/useSpringPinchZoom.js');
assert.match(pinch, /if \(!moveBound\)/, 'useSpringPinchZoom must attach touchmove lazily on 2-finger touch');
const mainJsx = read('src/main.jsx');
assert.doesNotMatch(mainJsx, /app\.css/, 'main.jsx must not import app.css eagerly');
assert.match(appPage, /import '\.\.\/styles\/app\.css';/, 'AppPage.jsx must lazy-import app.css');
const indexHtml = read('index.html');
assert.match(indexHtml, /media="print"/, 'index.html must load Google Fonts non-blocking');

// Verify every .webp asset referenced in src/ exists in public/
const srcFiles = [
  'src/pages/LandingPage.jsx',
  'src/pages/AppPage.jsx',
  'src/components/DragonArt.js',
  'src/components/SageMascot.jsx',
  'src/features/path/PathRoadmap.jsx',
  'src/data/dragonSlides.js',
  'src/state/store.js',
];
const webpRefs = new Set();
for (const file of srcFiles) {
  const txt = read(file);
  for (const m of txt.matchAll(/\.\/(assets\/[^'"`?]+\.webp)/g)) webpRefs.add(m[1]);
}
assert.ok(webpRefs.size > 0, 'Expected WebP asset references in src/');
for (const rel of webpRefs) {
  const p = new URL(`../public/${rel}`, import.meta.url);
  assert.ok(fs.existsSync(p), `Missing referenced WebP asset: public/${rel}`);
}

assert.match(appCss, /\.pixel-room[\s\S]*?user-select:\s*none/, 'app.css must disable text/image selection inside .pixel-room');
assert.match(appCss, /\.pixel-room[\s\S]*?-webkit-tap-highlight-color:\s*transparent/, 'app.css must disable tap highlight inside .pixel-room');

// 9. Global artwork save/download UX lock
const appJsx = read('src/App.jsx');
assert.match(appJsx, /contextmenu/, 'App.jsx must block contextmenu on img elements');
assert.match(appJsx, /dragstart/, 'App.jsx must block dragstart on img elements');
const imgRule = landingCss.match(/^      img\s*\{[\s\S]*?\}/m);
assert.ok(imgRule, 'landing.css must define global img lock rule');
assert.match(imgRule[0], /user-select:\s*none/, 'global img rule must set user-select: none');
assert.match(imgRule[0], /-webkit-touch-callout:\s*none/, 'global img rule must set -webkit-touch-callout: none');
assert.match(imgRule[0], /-webkit-user-drag:\s*none/, 'global img rule must set -webkit-user-drag: none');

console.log('RECTIFY OK');
