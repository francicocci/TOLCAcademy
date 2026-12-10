import { store, computeLevelInfo } from './state/store.js';
import { renderDashboard, renderLearnView, wireDashboardAndLearnEvents } from './components/DashboardAndLearn.js?v=33';
import { renderSanctuaryView, wireSanctuaryEvents } from './components/SanctuaryView.js?v=33';
import { wireDragonRoomAnimations } from './components/DragonArt.js?v=33';
import { renderExamView, wireExamEvents, ensureExamTimer } from './components/ExamSimulator.js?v=33';
import { renderStatsView, wireStatsEvents } from './components/StatsView.js?v=34';
import { renderLeagueView } from './components/LeagueView.js?v=33';
import { renderBillingView, wireBillingEvents, selectCheckoutPlan } from './components/BillingView.js';
import { renderBuilderView, wireBuilderEvents } from './components/ModuleBuilder.js?v=33';
import { renderAssetsDrawer, wireAssetsEvents } from './components/AssetsDrawer.js';
import { isTesterModeEnabled, renderTesterBar, wireTesterBarEvents, toggleTesterBar } from './components/TesterBar.js?v=33';

const root = document.getElementById('app');

const TAB_ICONS = {
  dashboard: './assets/sprites/icon-dragon-head-cut.png?v=1',
  learn: './assets/sprites/icon-books-pi.png?v=3',
  sanctuary: './assets/sprites/icon-sanctuary.png?v=3',
  exam: './assets/sprites/icon-exam.png?v=3',
  stats: './assets/sprites/icon-abacus.png?v=3'
};

const TAB_SYMBOLS = {
  dashboard: 'home',
  learn: 'menu_book',
  sanctuary: 'pets',
  exam: 'hourglass',
  stats: 'bar_chart'
};

const TAB_LABELS = {
  dashboard: 'Home',
  learn: 'Learn',
  sanctuary: 'Sanctuary',
  exam: 'Exam',
  stats: 'Stats'
};

// Device detection: real mobile devices (phone/tablet UA or touch+coarse pointer
// on a narrow screen) get the bottom tab bar, even on larger tablet widths.
function isMobileDevice() {
  const uaMobile = /Android|iPhone|iPod|Windows Phone|IEMobile|Opera Mini|Mobile Safari/i.test(navigator.userAgent);
  const touch = (navigator.maxTouchPoints || 0) > 1;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const narrow = window.innerWidth <= 1024;
  return uaMobile || ((touch || coarse) && narrow);
}

function applyDeviceMode() {
  document.body.dataset.device = isMobileDevice() ? 'mobile' : 'desktop';
}

function renderMobileTabBar(state) {
  const isSerious = state.mode === 'serious';
  const tabs = ['dashboard', 'learn', isSerious ? null : 'sanctuary', 'exam', 'stats'].filter(Boolean);
  return `
    <nav class="mobile-tabbar" style="grid-template-columns: repeat(${tabs.length}, 1fr)" aria-label="Quick navigation">
      ${tabs.map(view => {
        const isLearnPill = view === 'learn';
        return `
        <button type="button" class="tab-item ${state.activeView === view ? 'active' : ''} ${isLearnPill ? 'tab-item-learn-pill' : ''}" data-nav="${view}">
          ${isSerious
            ? `<span class="material-symbols-outlined tab-item-symbol" aria-hidden="true">${TAB_SYMBOLS[view]}</span>`
            : `<img class="tab-item-icon" src="${TAB_ICONS[view]}" alt="" aria-hidden="true" />`}
          <span class="tab-item-label">${TAB_LABELS[view]}</span>
        </button>
      `;
      }).join('')}
    </nav>
  `;
}

function render() {
  const state = store.getState();
  const isSerious = state.mode === 'serious';
  const isIb = String(state.selectedTrackId || '').startsWith('ib-');
  document.body.setAttribute('data-mode', state.mode);

  const lvlInfo = computeLevelInfo(state.dragon.xp, state.dragon.species);
  const bookletOpen = state.assetsDrawerOpen && state.activeAssetTab === 'formulas';
  const toolsOpen = state.assetsDrawerOpen && state.activeAssetTab !== 'formulas';

  let mainContent = '';
  if (state.activeView === 'dashboard') mainContent = renderDashboard(state);
  else if (state.activeView === 'learn') mainContent = renderLearnView(state);
  else if (state.activeView === 'sanctuary' && !isSerious) mainContent = renderSanctuaryView(state);
  else if (state.activeView === 'exam') mainContent = renderExamView(state);
  else if (state.activeView === 'stats') mainContent = renderStatsView(state);
  else if (state.activeView === 'league') mainContent = renderLeagueView(state);
  else if (state.activeView === 'billing') mainContent = renderBillingView(state);
  else if (state.activeView === 'builder') mainContent = renderBuilderView(state);
  else mainContent = renderDashboard(state);

  root.innerHTML = `
    <div class="app-shell">
      <header class="top-header">
        <div class="header-inner">
          <div class="brand" data-nav="dashboard">
            <img class="brand-mark" src="./assets/brand/prepdragon-logo.png" alt="PrepDragon logo" style="object-fit:cover;padding:0;" />
            <div>
              <div class="brand-title">PrepDragon ${isTesterModeEnabled() ? '<button type="button" class="tester-header-badge" data-toggle-tester title="Open Beta Tester Tools">BETA</button>' : ''}</div>
              <div class="brand-sub">
                ${isSerious
                  ? 'Exam Mode'
                  : `Lv ${lvlInfo.level} ${state.dragon.name} · ${state.dragon.xp} XP`}
              </div>
            </div>
          </div>

          <nav class="nav-pills" aria-label="Main Navigation">
            <button class="nav-btn ${state.activeView === 'dashboard' ? 'active' : ''}" data-nav="dashboard">Overview</button>
            <button class="nav-btn ${state.activeView === 'learn' ? 'active' : ''}" data-nav="learn"><img class="ui-icon ui-icon-gamified" src="./assets/sprites/icon-books-pi.png?v=3" alt="" aria-hidden="true" /><span class="material-symbols-outlined ui-icon-symbol" aria-hidden="true">menu_book</span>Learn</button>
            ${!isSerious ? `
              <button class="nav-btn ${state.activeView === 'sanctuary' ? 'active' : ''}" data-nav="sanctuary"><img class="ui-icon ui-icon-gamified" src="./assets/sprites/icon-sanctuary.png?v=3" alt="" aria-hidden="true" />Sanctuary</button>
            ` : ''}
            <button class="nav-btn ${state.activeView === 'exam' ? 'active' : ''}" data-nav="exam"><img class="ui-icon ui-icon-gamified" src="./assets/sprites/icon-exam.png?v=3" alt="" aria-hidden="true" /><span class="material-symbols-outlined ui-icon-symbol" aria-hidden="true">hourglass</span>Exam</button>
            <button class="nav-btn ${state.activeView === 'stats' ? 'active' : ''}" data-nav="stats"><img class="ui-icon ui-icon-gamified" src="./assets/sprites/icon-abacus.png?v=3" alt="" aria-hidden="true" /><span class="material-symbols-outlined ui-icon-symbol" aria-hidden="true">bar_chart</span>Stats</button>
            <details class="nav-more-menu">
              <summary class="nav-btn ${state.activeView === 'billing' || state.activeView === 'builder' ? 'active' : ''}">More ▾</summary>
              <div class="nav-more-dropdown">
                <a class="nav-more-item" href="./index.html">Landing Page</a>
                <a class="nav-more-item" href="./about.html">About Us</a>
                <a class="nav-more-item" href="./index.html#tutoring">Webinars &amp; 1-to-1 Tutors</a>
                <button class="nav-more-item ${state.activeView === 'billing' ? 'active' : ''}" data-nav="billing">Plans &amp; Tracks</button>
                <button class="nav-more-item ${state.activeView === 'builder' ? 'active' : ''}" data-nav="builder">Add Questions</button>
              </div>
            </details>
          </nav>

          <div class="header-actions">
            <button class="asset-trigger-btn ${bookletOpen ? 'active' : ''}" id="toggle-booklet-btn" title="Formula & Data Booklet">Formulas</button>
            <button class="asset-trigger-btn ${toolsOpen ? 'active' : ''}" id="toggle-tools-btn" title="Periodic Table, ${isIb ? 'Graphing Calculator (GDC)' : 'Calculator'} & Scratchpad">Tools</button>

            <button
              type="button"
              class="exam-mode-toggle ${isSerious ? 'is-on' : ''}"
              id="exam-mode-toggle"
              role="switch"
              aria-checked="${isSerious}"
              title="Toggle Serious Exam Mode (Alt+M)"
            >
              <span class="exam-toggle-label">Exam Mode</span>
              <span class="exam-toggle-track" aria-hidden="true"><span class="exam-toggle-thumb"></span></span>
              <span class="exam-toggle-state">${isSerious ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>
      </header>

      <main class="main-wrap ${state.assetsDrawerOpen ? 'with-drawer' : ''}">
        <div>${mainContent}</div>
        ${state.assetsDrawerOpen ? renderAssetsDrawer(state) : ''}
      </main>
      ${isTesterModeEnabled() ? renderTesterBar(state) : ''}
      ${renderMobileTabBar(state)}
    </div>
  `;

  wireGlobalEvents();
  if (state.activeView === 'dashboard' || state.activeView === 'learn') {
    wireDashboardAndLearnEvents(root, render);
  } else if (state.activeView === 'sanctuary' && !isSerious) {
    wireSanctuaryEvents(root, render);
  } else if (state.activeView === 'exam') {
    wireExamEvents(root, render);
  } else if (state.activeView === 'stats') {
    wireStatsEvents(root, render);
  } else if (state.activeView === 'billing') {
    wireBillingEvents(root, render);
  } else if (state.activeView === 'builder') {
    wireBuilderEvents(root, render);
  }

  if (state.assetsDrawerOpen) {
    wireAssetsEvents(root, render);
  }

  if (isTesterModeEnabled()) {
    wireTesterBarEvents(root, render);
  }

  if (state.activeExam) {
    ensureExamTimer(null, () => {
      import('./components/ExamSimulator.js?v=33').then(m => m.gradeAndFinishExam());
    });
  }

  wireDragonRoomAnimations(root, { isSerious });
}

function toggleFormulaBooklet() {
  const s = store.getState();
  if (s.assetsDrawerOpen && s.activeAssetTab === 'formulas') {
    store.toggleAssetsDrawer(false);
  } else {
    store.toggleAssetsDrawer(true, 'formulas');
  }
}

function toggleExamTools() {
  const s = store.getState();
  if (s.assetsDrawerOpen && s.activeAssetTab !== 'formulas') {
    store.toggleAssetsDrawer(false);
  } else {
    store.toggleAssetsDrawer(true, 'calculator');
  }
}

function wireGlobalEvents() {
  root.querySelectorAll('[data-set-mode]').forEach(btn => {
    btn.addEventListener('click', () => store.setMode(btn.dataset.setMode));
  });

  const examToggle = root.querySelector('#exam-mode-toggle');
  if (examToggle) {
    examToggle.addEventListener('click', () => store.toggleMode());
  }

  const bookletBtn = root.querySelector('#toggle-booklet-btn');
  if (bookletBtn) {
    bookletBtn.addEventListener('click', toggleFormulaBooklet);
  }

  const toolsBtn = root.querySelector('#toggle-tools-btn');
  if (toolsBtn) {
    toolsBtn.addEventListener('click', toggleExamTools);
  }

  root.querySelectorAll('[data-toggle-booklet]').forEach(btn => {
    btn.addEventListener('click', toggleFormulaBooklet);
  });

  const closeAssets = root.querySelector('[data-action="close-assets"]');
  if (closeAssets) {
    closeAssets.addEventListener('click', () => store.toggleAssetsDrawer(false));
  }

  root.querySelectorAll('[data-asset-tab]').forEach(btn => {
    btn.addEventListener('click', () => store.toggleAssetsDrawer(true, btn.dataset.assetTab));
  });

  root.querySelectorAll('[data-open-asset]').forEach(btn => {
    btn.addEventListener('click', () => store.toggleAssetsDrawer(true, btn.dataset.openAsset));
  });

  root.querySelectorAll('[data-toggle-tester]').forEach(el => {
    el.addEventListener('click', e => {
      e.stopPropagation();
      toggleTesterBar();
      render();
    });
  });

  root.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', () => store.navigate(el.dataset.nav));
  });

  root.querySelectorAll('[data-open-billing]').forEach(el => {
    el.addEventListener('click', e => {
      e.stopPropagation();
      const planId = el.dataset.openBilling;
      if (planId) selectCheckoutPlan(planId);
      store.navigate('billing');
    });
  });
}

window.addEventListener('keydown', e => {
  if (e.altKey && (e.key === 'm' || e.key === 'M')) {
    e.preventDefault();
    store.toggleMode();
  }
});

// Keep body[data-device] in sync with orientation/resize; CSS reacts automatically.
window.addEventListener('resize', applyDeviceMode);
window.addEventListener('orientationchange', applyDeviceMode);

applyDeviceMode();
store.subscribe(() => render());
render();
