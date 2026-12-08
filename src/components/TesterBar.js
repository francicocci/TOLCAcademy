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

// --- Draggable panel position (offset from the bottom-right dock) ---
const PANEL_POS_KEY = 'prepdragon-tester-panel-pos';
let panelPos = loadPanelPos();

function loadPanelPos() {
  try {
    const raw = localStorage.getItem(PANEL_POS_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (typeof p?.x === 'number' && typeof p?.y === 'number') return p;
  } catch { /* ignore corrupt storage */ }
  return null;
}

function savePanelPos() {
  try {
    if (panelPos) localStorage.setItem(PANEL_POS_KEY, JSON.stringify(panelPos));
  } catch { /* storage unavailable */ }
}

function panelTransform() {
  return panelPos ? `transform: translate(${panelPos.x}px, ${panelPos.y}px);` : '';
}

// Clamp a position so the panel (whose current rect already reflects `pos`)
// stays fully on-screen with an 8px margin.
function clampPanelPos(pos, rect, dx, dy) {
  const baseLeft = rect.left - pos.x;
  const baseTop = rect.top - pos.y;
  const minX = 8 - baseLeft;
  const maxX = window.innerWidth - 8 - rect.width - baseLeft;
  const minY = 8 - baseTop;
  const maxY = window.innerHeight - 8 - rect.height - baseTop;
  return {
    x: Math.min(Math.max(pos.x + dx, minX), Math.max(minX, maxX)),
    y: Math.min(Math.max(pos.y + dy, minY), Math.max(minY, maxY))
  };
}

function wirePanelDrag(head) {
  head.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    const wrap = head.closest('[data-tester-bar]');
    const panel = wrap?.querySelector('.tester-panel');
    if (!panel) return;
    e.preventDefault();

    const startRect = panel.getBoundingClientRect();
    const startPos = { x: panelPos?.x || 0, y: panelPos?.y || 0 };
    const startX = e.clientX;
    const startY = e.clientY;
    head.classList.add('is-dragging');

    const onMove = ev => {
      const rect = panel.getBoundingClientRect();
      panelPos = clampPanelPos(startPos, rect, ev.clientX - startX, ev.clientY - startY);
      wrap.style.transform = `translate(${panelPos.x}px, ${panelPos.y}px)`;
    };
    const onUp = () => {
      head.classList.remove('is-dragging');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      savePanelPos();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  });
}

// Re-clamp the saved position when the viewport changes (e.g. phone rotation).
let resizeClampWired = false;
function wireResizeClamp() {
  if (resizeClampWired) return;
  resizeClampWired = true;
  window.addEventListener('resize', () => {
    const wrap = document.querySelector('[data-tester-bar]');
    const panel = wrap?.querySelector('.tester-panel');
    if (!panel || !panelPos) return;
    const clamped = clampPanelPos(panelPos, panel.getBoundingClientRect(), 0, 0);
    if (clamped.x !== panelPos.x || clamped.y !== panelPos.y) {
      panelPos = clamped;
      wrap.style.transform = `translate(${clamped.x}px, ${clamped.y}px)`;
      savePanelPos();
    }
  });
}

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
    <div class="tester-fab-wrap" data-tester-bar style="${panelTransform()}">
      <aside class="tester-panel" aria-label="Beta Tester Tools">
        <div class="tester-panel-head" title="Drag to move this panel">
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

  const panelHead = bar.querySelector('.tester-panel-head');
  if (panelHead) {
    wirePanelDrag(panelHead);
    wireResizeClamp();
  }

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
