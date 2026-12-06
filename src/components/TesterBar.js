import { STAGE_TARGET_XP, computeLevelInfo, store } from '../state/store.js';

const ui = {
  open: false,
  note: '',
  statusMsg: '',
  confirmReset: false
};

const STAGE_BUTTONS = [
  { id: 'egg', label: 'Egg' },
  { id: 'hatchling', label: 'Hatchling' },
  { id: 'wyvern', label: 'Wyvern' },
  { id: 'drake', label: 'Drake' },
  { id: 'sovereign', label: 'Sovereign' }
];

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function isTesterModeEnabled() {
  if (typeof window === 'undefined') return true;
  return new URLSearchParams(window.location.search).get('tester') !== '0';
}

export function toggleTesterBar() {
  ui.open = !ui.open;
  ui.confirmReset = false;
  ui.statusMsg = '';
}

export function buildFeedbackReport(state, note = '', meta = {}) {
  const lvlInfo = computeLevelInfo(state?.dragon?.xp || 0, state?.dragon?.species);
  const bundles = state?.billing?.unlockedBundles?.join(', ') || 'none';
  const practicedSkills = Object.keys(state?.mastery || {}).length;
  const examsCount = Array.isArray(state?.examHistory) ? state.examHistory.length : 0;
  const url = meta.url ?? (typeof window !== 'undefined' ? window.location.href : '');
  const viewport = meta.viewport ?? (typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : '');
  const userAgent = meta.userAgent ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  const timestamp = meta.timestamp ?? new Date().toISOString();

  return [
    'PrepDragon Beta Feedback Report',
    `Timestamp: ${timestamp}`,
    `Note: ${String(note || '').trim() || '(no note added)'}`,
    `URL: ${url || 'n/a'}`,
    `View: ${state?.activeView || 'dashboard'} | Mode: ${state?.mode || 'gamified'}`,
    `Track: ${state?.selectedTrackId || 'n/a'} | Skill: ${state?.activeSkillId || 'n/a'}`,
    `Unlocked Bundles: ${bundles}`,
    `Dragon: ${state?.dragon?.species || 'ember'} | Lv ${lvlInfo.level} ${lvlInfo.stage.name} (${state?.dragon?.xp || 0} XP)`,
    `Progress: ${examsCount} exams | ${practicedSkills} practiced skills`,
    `Viewport: ${viewport || 'n/a'}`,
    `User-Agent: ${userAgent || 'n/a'}`
  ].join('\n');
}

export function renderTesterBar(state) {
  if (!ui.open) {
    return `
      <div class="tester-fab-wrap" data-tester-bar>
        <button type="button" class="tester-pill" data-tester-action="toggle" title="Open Beta Tester Tools">
          <span class="tester-dot" aria-hidden="true"></span>
          Beta Tools
        </button>
      </div>
    `;
  }

  const lvlInfo = computeLevelInfo(state.dragon.xp, state.dragon.species);
  const bundles = state.billing?.unlockedBundles || [];
  const allUnlocked = bundles.includes('tolc') && bundles.includes('ib');

  return `
    <div class="tester-fab-wrap" data-tester-bar>
      <aside class="tester-panel" aria-label="Beta Tester Tools">
        <div class="tester-panel-head">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <strong>Beta Tester Tools</strong>
            <span class="chip ${allUnlocked ? 'chip-mastered' : ''}" style="font-size:0.72rem;">
              ${allUnlocked ? 'All Tracks Unlocked' : esc(bundles.join(' + ').toUpperCase() || 'None')}
            </span>
          </div>
          <button type="button" class="btn btn-sm" data-tester-action="toggle" aria-label="Close Beta Tools">×</button>
        </div>

        <div class="tester-section">
          <div class="tester-section-label">Sample Progress</div>
          <div class="tester-btn-row">
            <button type="button" class="btn btn-sm" data-tester-preset="fresh">Fresh</button>
            <button type="button" class="btn btn-sm" data-tester-preset="mid">Mid Progress</button>
            <button type="button" class="btn btn-sm" data-tester-preset="max">Max Dragon</button>
          </div>
        </div>

        <div class="tester-section">
          <div class="tester-section-label">Dragon Stage (Lv ${lvlInfo.level} · ${esc(lvlInfo.stage.name)})</div>
          <div class="tester-btn-row">
            ${STAGE_BUTTONS.map(st => `
              <button
                type="button"
                class="btn btn-sm ${lvlInfo.stage.id === st.id ? 'btn-primary' : ''}"
                data-tester-stage="${st.id}"
              >${st.label}</button>
            `).join('')}
          </div>
        </div>

        <div class="tester-section">
          <div class="tester-section-label">Feedback Report</div>
          <textarea
            class="tester-note"
            rows="3"
            placeholder="Write bugs, feedback, or suggestions..."
            data-tester-note
          >${esc(ui.note)}</textarea>
          <div class="tester-btn-row" style="margin-top:6px;">
            <button type="button" class="btn btn-sm btn-primary" data-tester-action="copy">Copy Feedback</button>
            <button type="button" class="btn btn-sm" data-tester-action="download">Download .txt</button>
          </div>
          ${ui.statusMsg ? `<div class="tester-status">${esc(ui.statusMsg)}</div>` : ''}
        </div>

        <div class="tester-panel-foot">
          <button
            type="button"
            class="btn btn-sm ${ui.confirmReset ? 'btn-primary' : ''}"
            data-tester-action="reset"
          >${ui.confirmReset ? 'Confirm Reset?' : 'Reset Progress'}</button>
          <span class="small muted">?tester=0 hides bar</span>
        </div>
      </aside>
    </div>
  `;
}

async function copyText(text) {
  if (navigator?.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall back to execCommand below
    }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  ta.remove();
  return ok;
}

export function wireTesterBarEvents(root, rerender) {
  const bar = root.querySelector('[data-tester-bar]');
  if (!bar) return;

  bar.querySelectorAll('[data-tester-action="toggle"]').forEach(btn => {
    btn.addEventListener('click', () => {
      toggleTesterBar();
      rerender();
    });
  });

  bar.querySelectorAll('[data-tester-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      ui.confirmReset = false;
      ui.statusMsg = '';
      store.applyTesterPreset(btn.dataset.testerPreset);
    });
  });

  bar.querySelectorAll('[data-tester-stage]').forEach(btn => {
    btn.addEventListener('click', () => {
      ui.confirmReset = false;
      ui.statusMsg = '';
      store.setDragonStage(btn.dataset.testerStage);
    });
  });

  const noteEl = bar.querySelector('[data-tester-note]');
  if (noteEl) {
    noteEl.addEventListener('input', e => {
      ui.note = e.target.value;
    });
  }

  const copyBtn = bar.querySelector('[data-tester-action="copy"]');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const report = buildFeedbackReport(store.getState(), ui.note);
      const ok = await copyText(report);
      ui.statusMsg = ok ? 'Copied! Paste into chat or email.' : 'Copy failed — try Download .txt.';
      rerender();
    });
  }

  const dlBtn = bar.querySelector('[data-tester-action="download"]');
  if (dlBtn) {
    dlBtn.addEventListener('click', () => {
      const report = buildFeedbackReport(store.getState(), ui.note);
      const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'prepdragon-feedback.txt';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      ui.statusMsg = 'Downloaded prepdragon-feedback.txt';
      rerender();
    });
  }

  const resetBtn = bar.querySelector('[data-tester-action="reset"]');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (!ui.confirmReset) {
        ui.confirmReset = true;
        rerender();
        return;
      }
      ui.confirmReset = false;
      ui.statusMsg = 'Progress reset to fresh tester defaults.';
      store.resetDemoProgress();
    });
  }
}

export function runTesterSelfCheck() {
  for (const [stageId, xp] of Object.entries(STAGE_TARGET_XP)) {
    const info = computeLevelInfo(xp, 'ember');
    if (info.stage.id !== stageId) {
      throw new Error(`Expected stage ${stageId} for xp=${xp}, got ${info.stage.id}`);
    }
  }
  const report = buildFeedbackReport(
    {
      activeView: 'exam',
      mode: 'serious',
      selectedTrackId: 'ib-math-aa',
      activeSkillId: 'ib-aa-logs',
      billing: { unlockedBundles: ['tolc', 'ib'] },
      dragon: { species: 'ember', xp: 700 },
      mastery: { 'ib-aa-logs': { attempts: 1, correct: 1 } },
      examHistory: [{}]
    },
    'Timer worked great',
    { url: 'https://example.test/app.html', viewport: '1280x800', userAgent: 'TestAgent', timestamp: '2026-12-05T00:00:00.000Z' }
  );
  if (!report.includes('Note: Timer worked great')) throw new Error('Report missing note');
  if (!report.includes('View: exam | Mode: serious')) throw new Error('Report missing view/mode');
  if (!report.includes('Track: ib-math-aa | Skill: ib-aa-logs')) throw new Error('Report missing track/skill');
  if (!report.includes('Lv 6 Solar Wyvern')) throw new Error('Report missing dragon level/stage');
  return true;
}
