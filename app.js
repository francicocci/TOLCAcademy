import { store, computeLevelInfo } from './state/store.js';
import { renderDashboard, renderLearnView, wireDashboardAndLearnEvents } from './components/DashboardAndLearn.js';
import { renderSanctuaryView, wireSanctuaryEvents } from './components/SanctuaryView.js';
import { renderExamView, wireExamEvents, ensureExamTimer } from './components/ExamSimulator.js';
import { renderBuilderView, wireBuilderEvents } from './components/ModuleBuilder.js';
import { renderAssetsDrawer, wireAssetsEvents } from './components/AssetsDrawer.js';

const root = document.getElementById('app');

function render() {
  const state = store.getState();
  const isSerious = state.mode === 'serious';
  document.body.setAttribute('data-mode', state.mode);

  const lvlInfo = computeLevelInfo(state.dragon.xp);
  const bookletOpen = state.assetsDrawerOpen && state.activeAssetTab === 'formulas';
  const toolsOpen = state.assetsDrawerOpen && state.activeAssetTab !== 'formulas';

  let mainContent = '';
  if (state.activeView === 'dashboard') mainContent = renderDashboard(state);
  else if (state.activeView === 'learn') mainContent = renderLearnView(state);
  else if (state.activeView === 'sanctuary' && !isSerious) mainContent = renderSanctuaryView(state);
  else if (state.activeView === 'exam') mainContent = renderExamView(state);
  else if (state.activeView === 'builder') mainContent = renderBuilderView(state);
  else mainContent = renderDashboard(state);

  root.innerHTML = `
    <div class="app-shell">
      <header class="top-header">
        <div class="header-inner">
          <div class="brand" data-nav="dashboard">
            <div class="brand-mark">${isSerious ? 'EX' : 'DR'}</div>
            <div>
              <div class="brand-title">Scholaris ${isSerious ? 'Exam Environment' : 'Dragon Academy'}</div>
              <div class="brand-sub">
                ${isSerious
                  ? 'TOLC-I · TOLC-S · TOLC-MED · IB Math & Physics'
                  : `Lv ${lvlInfo.level} ${state.dragon.name} · ${state.dragon.xp} XP · ${state.dragon.starberries} Berries`}
              </div>
            </div>
          </div>

          <nav class="nav-pills" aria-label="Main Navigation">
            <button class="nav-btn ${state.activeView === 'dashboard' ? 'active' : ''}" data-nav="dashboard">Overview</button>
            <button class="nav-btn ${state.activeView === 'learn' ? 'active' : ''}" data-nav="learn">${isSerious ? 'Topic Drills' : 'Learn & Practice'}</button>
            ${!isSerious ? `
              <button class="nav-btn ${state.activeView === 'sanctuary' ? 'active' : ''}" data-nav="sanctuary">Dragon Sanctuary</button>
            ` : ''}
            <button class="nav-btn ${state.activeView === 'exam' ? 'active' : ''}" data-nav="exam">${isSerious ? 'Practice Exam' : 'Exam Simulator'}</button>
            <button class="nav-btn ${state.activeView === 'builder' ? 'active' : ''}" data-nav="builder">Add Questions</button>
          </nav>

          <div class="header-actions">
            <button class="asset-trigger-btn ${bookletOpen ? 'active' : ''}" id="toggle-booklet-btn" title="Toggle LaTeX Formula & Data Booklet">
              ${bookletOpen ? 'Formula Booklet ON' : 'Formula Booklet'}
            </button>
            <button class="asset-trigger-btn ${toolsOpen ? 'active' : ''}" id="toggle-tools-btn" title="Periodic Table, Scientific Calculator & Scratchpad">
              ${toolsOpen ? 'Exam Tools ON' : 'Exam Tools'}
            </button>

            <div class="mode-switch-group" role="group" aria-label="Mode Switcher">
              <button class="mode-seg-btn ${!isSerious ? 'active gamified' : ''}" data-set-mode="gamified" title="Gamified Dragon Academy Mode (Alt+M)">
                <span>Dragon Mode</span>
              </button>
              <button class="mode-seg-btn ${isSerious ? 'active serious' : ''}" data-set-mode="serious" title="Serious Practice Exam Environment (Alt+M)">
                <span>Serious Exam</span>
                <span class="kbd-hint">Alt+M</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      ${isSerious ? `
        <div class="serious-strip">
          <div class="serious-strip-inner">
            <span><strong>EXAM ENVIRONMENT ACTIVE</strong> — Gamification, XP, and companion animations are turned off.</span>
            <span>Ready: LaTeX Formula Booklet · Periodic Table · Scientific Calculator · Scratchpad</span>
          </div>
        </div>
      ` : ''}

      <main class="main-wrap ${state.assetsDrawerOpen ? 'with-drawer' : ''}">
        <div>${mainContent}</div>
        ${state.assetsDrawerOpen ? renderAssetsDrawer(state) : ''}
      </main>
    </div>
  `;

  wireGlobalEvents();
  if (state.activeView === 'dashboard' || state.activeView === 'learn') {
    wireDashboardAndLearnEvents(root, render);
  } else if (state.activeView === 'sanctuary' && !isSerious) {
    wireSanctuaryEvents(root);
  } else if (state.activeView === 'exam') {
    wireExamEvents(root, render);
  } else if (state.activeView === 'builder') {
    wireBuilderEvents(root, render);
  }

  if (state.assetsDrawerOpen) {
    wireAssetsEvents(root, render);
  }

  if (state.activeExam) {
    ensureExamTimer(null, () => {
      import('./components/ExamSimulator.js').then(m => m.gradeAndFinishExam());
    });
  }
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

  root.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', () => store.navigate(el.dataset.nav));
  });
}

window.addEventListener('keydown', e => {
  if (e.altKey && (e.key === 'm' || e.key === 'M')) {
    e.preventDefault();
    store.toggleMode();
  }
});

store.subscribe(() => render());
render();
