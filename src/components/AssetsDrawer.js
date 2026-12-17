import { FORMULA_SECTIONS, PERIODIC_ELEMENTS } from '../data/referenceAssets.js';
import { getTrackById } from '../data/curriculum.js';
import { renderMath, renderRichText } from '../utils/mathRender.js';
import { renderGraphingCalc, wireGraphingCalcEvents } from './GraphingCalc.js';
import { evaluateMathExpr } from '../utils/safeMathEval.js';
import { store } from '../state/store.js';

const isIbTrack = id => String(id || '').startsWith('ib-');

let calcExpr = '';
let calcVal = '0';
let calcAns = 0;
let calcDeg = true;
let formulaQuery = '';
let showAllTracksFormulas = false;
let collapsedSections = {};
let selectedZ = 6;
let scratchNotes = '';

export function renderAssetsDrawer(state) {
  const track = getTrackById(state.selectedTrackId);
  const tab = state.activeAssetTab || 'formulas';

  return `
    <aside class="card assets-drawer" aria-label="Exam Assets and Formula Booklet">
      <div class="section-header" style="margin-bottom: 6px;">
        <div>
          <div class="h3">${tab === 'formulas' ? 'Formulas' : 'Tools'}</div>
          <div class="small muted">${track.shortName}</div>
        </div>
        <button class="btn btn-sm" data-action="close-assets" aria-label="Close Drawer">✕</button>
      </div>

      <div class="tab-bar" role="tablist">
        <button class="tab-btn ${tab === 'formulas' ? 'active' : ''}" data-asset-tab="formulas">Formulas</button>
        <button class="tab-btn ${tab === 'periodic' ? 'active' : ''}" data-asset-tab="periodic">Elements</button>
        <button class="tab-btn ${tab === 'calculator' ? 'active' : ''}" data-asset-tab="calculator">${isIbTrack(track.id) ? 'GDC' : 'Calculator'}</button>
        <button class="tab-btn ${tab === 'scratchpad' ? 'active' : ''}" data-asset-tab="scratchpad">Notes</button>
      </div>

      ${tab === 'formulas' ? renderFormulasTab(track.id) : ''}
      ${tab === 'periodic' ? renderPeriodicTab() : ''}
      ${tab === 'calculator' ? renderCalculatorTab(state) : ''}
      ${tab === 'scratchpad' ? renderScratchpadTab() : ''}
    </aside>
  `;
}

function renderFormulasTab(trackId) {
  const q = formulaQuery.trim().toLowerCase();
  const sections = FORMULA_SECTIONS.filter(sec => {
    const matchesTrack = showAllTracksFormulas || sec.tracks.includes(trackId);
    if (!q) return matchesTrack;
    return sec.title.toLowerCase().includes(q) || sec.items.some(i =>
      i.name.toLowerCase().includes(q) || i.tex.toLowerCase().includes(q) || i.note.toLowerCase().includes(q)
    );
  });

  return `
    <div>
      <div style="display:flex; gap:6px; margin-bottom:10px;">
        <input id="formula-search" class="input" type="search" placeholder="Search formulas, log, SUVAT, pH..." value="${escapeHtml(formulaQuery)}" />
        <button class="btn btn-sm" id="toggle-all-formulas" title="Switch between current track and all formulas">
          ${showAllTracksFormulas ? 'All' : 'Track'}
        </button>
      </div>

      ${sections.length === 0 ? '<p class="small muted">No matching formulas found.</p>' : sections.map(sec => {
        const isCollapsed = Boolean(collapsedSections[sec.id]) && !q;
        const items = sec.items.filter(i =>
          !q || i.name.toLowerCase().includes(q) || i.tex.toLowerCase().includes(q) || i.note.toLowerCase().includes(q)
        );
        return `
          <div class="booklet-section">
            <button class="booklet-header" data-toggle-section="${sec.id}">
              <span>${sec.title} (${items.length})</span>
              <span>${isCollapsed ? '▸' : '▾'}</span>
            </button>
            ${!isCollapsed ? `
              <div class="booklet-body">
                ${items.map(item => `
                  <div class="formula-row" style="margin-bottom:0;">
                    <div class="small" style="font-weight:700; margin-bottom:4px;">${escapeHtml(item.name)}</div>
                    ${renderMath(item.tex, true)}
                    <div class="small muted" style="font-size:0.78rem; margin-top:4px;">${renderRichText(item.note)}</div>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderPeriodicTab() {
  const activeEl = PERIODIC_ELEMENTS.find(e => e.z === selectedZ) || PERIODIC_ELEMENTS[0];
  return `
    <div>
      <div class="card" style="padding: 12px; margin-bottom: 12px; background: var(--bg-subtle);">
        <div style="display:flex; justify-content: space-between; align-items: center;">
          <div>
            <span class="chip">${activeEl.cat}</span>
            <div class="h2" style="margin-top: 4px;">${activeEl.z} · ${activeEl.name} (${activeEl.sym})</div>
          </div>
          <div class="mono" style="text-align:right;">
            <div style="font-weight:800; font-size:1.1rem;">${activeEl.mass} g/mol</div>
            <div class="small muted">Group ${activeEl.group} · Period ${activeEl.period}</div>
          </div>
        </div>
      </div>

      <div class="pt-grid">
        ${PERIODIC_ELEMENTS.map(el => `
          <button class="pt-cell ${el.z === activeEl.z ? 'active' : ''}" data-pt-z="${el.z}" title="${el.name}">
            <span class="pt-z">${el.z}</span>
            <span class="pt-sym">${el.sym}</span>
            <span class="pt-mass">${el.mass}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

function renderCalculatorTab(state) {
  const track = getTrackById(state.selectedTrackId);
  const examActive = Boolean(state.activeExam);
  // React ExamRunner drives examCalcLocked from the current section (plan 004/F2);
  // the legacy activeExam check remains as a fallback for the vanilla simulator.
  const restricted = state.examCalcLocked === true || (examActive && !state.activeExam.calculatorAllowed);
  const ibMode = isIbTrack(track.id);

  return `
    <div>
      ${restricted ? `
        <div class="formula-row" style="border-color: var(--danger); margin-bottom: 10px;">
          <div class="small" style="font-weight: 700; color: var(--danger);">Strict Exam Rule: ${ibMode ? 'GDC' : 'Calculator'} Disabled</div>
          <div class="small muted">Official ${track.shortName} / Paper 1 forbids calculators. End or pause strict mode to unlock.</div>
        </div>
      ` : ''}
      <div style="opacity: ${restricted ? '0.45' : '1'}; pointer-events: ${restricted ? 'none' : 'auto'};">
        ${ibMode ? renderGraphingCalc() : `
          <div style="display:flex; justify-content: space-between; align-items:center; margin-bottom:6px;">
            <span class="small muted">Scientific Calculator</span>
            <button class="btn btn-sm" data-calc-action="toggle-deg">${calcDeg ? 'DEG' : 'RAD'}</button>
          </div>
          <div class="calc-display">
            <div class="calc-expr">${escapeHtml(calcExpr || ' ')}</div>
            <div class="calc-val">${escapeHtml(calcVal)}</div>
          </div>
          <div class="calc-grid">
            ${[
              ['sin(', 'op'], ['cos(', 'op'], ['tan(', 'op'], ['(', 'op'], [')', 'op'],
              ['ln(', 'op'], ['log(', 'op'], ['√(', 'op'], ['^', 'op'], ['AC', 'op'],
              ['7', ''], ['8', ''], ['9', ''], ['/', 'op'], ['DEL', 'op'],
              ['4', ''], ['5', ''], ['6', ''], ['*', 'op'], ['π', 'op'],
              ['1', ''], ['2', ''], ['3', ''], ['-', 'op'], ['e', 'op'],
              ['0', ''], ['.', ''], ['Ans', 'op'], ['+', 'op'], ['=', 'eq']
            ].map(([label, cls]) => `
              <button class="calc-key ${cls}" data-calc-key="${label}">${label}</button>
            `).join('')}
          </div>
        `}
      </div>
    </div>
  `;
}

function renderScratchpadTab() {
  return `
    <div style="display:flex; flex-direction:column; gap:10px;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="small muted">Rough Work Canvas</span>
        <button class="btn btn-sm" data-scratch="clear">Clear Canvas</button>
      </div>
      <canvas id="scratchpad-canvas" class="scratch-canvas" width="360" height="210"></canvas>
      <div class="form-field">
        <label class="small muted" for="scratch-notes">Typed Rough Notes</label>
        <textarea id="scratch-notes" class="textarea" rows="4" placeholder="Jot equations, eliminations, or unit conversions...">${escapeHtml(scratchNotes)}</textarea>
      </div>
    </div>
  `;
}

export function wireAssetsEvents(root, rerender) {
  // Switch asset tabs via store so React re-renders with new activeAssetTab
  root.querySelectorAll('[data-asset-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      store.toggleAssetsDrawer(true, btn.dataset.assetTab);
    });
  });

  const searchEl = root.querySelector('#formula-search');
  if (searchEl) {
    searchEl.addEventListener('input', e => {
      formulaQuery = e.target.value;
      const pos = e.target.selectionStart;
      rerender();
      const next = document.querySelector('#formula-search');
      if (next) {
        next.focus();
        next.setSelectionRange(pos, pos);
      }
    });
  }

  const toggleAllBtn = root.querySelector('#toggle-all-formulas');
  if (toggleAllBtn) {
    toggleAllBtn.addEventListener('click', () => {
      showAllTracksFormulas = !showAllTracksFormulas;
      rerender();
    });
  }

  root.querySelectorAll('[data-toggle-section]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.toggleSection;
      collapsedSections[id] = !collapsedSections[id];
      rerender();
    });
  });

  root.querySelectorAll('[data-pt-z]').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedZ = Number(btn.dataset.ptZ);
      rerender();
    });
  });

  const degBtn = root.querySelector('[data-calc-action="toggle-deg"]');
  if (degBtn) {
    degBtn.addEventListener('click', () => {
      calcDeg = !calcDeg;
      degBtn.textContent = calcDeg ? 'DEG' : 'RAD';
      rerender();
    });
  }

  root.querySelectorAll('[data-calc-key]').forEach(btn => {
    btn.addEventListener('click', () => {
      handleCalcKey(btn.dataset.calcKey);
      // The React bridge passes a no-op rerender; update the display directly
      // (vanilla rerender re-rendered this drawer synchronously).
      const exprEl = root.querySelector('.calc-expr');
      if (exprEl) exprEl.textContent = calcExpr || ' ';
      const valEl = root.querySelector('.calc-val');
      if (valEl) valEl.textContent = calcVal;
      rerender();
    });
  });

  wireGraphingCalcEvents(root, rerender);

  const notesEl = root.querySelector('#scratch-notes');
  if (notesEl) {
    notesEl.addEventListener('input', e => {
      scratchNotes = e.target.value;
    });
  }

  const canvas = root.querySelector('#scratchpad-canvas');
  if (canvas) {
    setupCanvasDrawing(canvas);
    const clearBtn = root.querySelector('[data-scratch="clear"]');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      });
    }
  }
}

function handleCalcKey(key) {
  if (key === 'AC') {
    calcExpr = '';
    calcVal = '0';
    return;
  }
  if (key === 'DEL') {
    calcExpr = calcExpr.slice(0, -1);
    return;
  }
  if (key === '=') {
    try {
      const evaluated = evalMathExpr(calcExpr || calcVal);
      if (Number.isFinite(evaluated)) {
        calcAns = evaluated;
        calcVal = Number(evaluated.toPrecision(10)).toString();
      } else {
        calcVal = 'Error';
      }
    } catch {
      calcVal = 'Error';
    }
    return;
  }
  calcExpr += key;
}

function evalMathExpr(raw) {
  const toRad = x => (calcDeg ? (x * Math.PI) / 180 : x);
  const scope = {
    sin: x => Math.sin(toRad(x)),
    cos: x => Math.cos(toRad(x)),
    tan: x => Math.tan(toRad(x)),
    ln: Math.log,
    log: Math.log10,
    sqrt: Math.sqrt,
    pi: Math.PI,
    e: Math.E,
    Ans: calcAns
  };
  let sanitized = raw
    .replace(/√\(/g, 'sqrt(')
    .replace(/π/g, 'pi')
    .replace(/\^/g, '**');
  // Strict character allowlist before evaluating math expression
  if (!/^[0-9+\-*/().,\sA-Za-z*]+$/.test(sanitized)) {
    throw new Error('Invalid characters');
  }
  // Parsed evaluation (safeMathEval) — the expression is never executed as code.
  return evaluateMathExpr(sanitized, scope);
}

function setupCanvasDrawing(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  let drawing = false;

  const getPos = e => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height
    };
  };

  canvas.addEventListener('pointerdown', e => {
    drawing = true;
    canvas.setPointerCapture(e.pointerId);
    const p = getPos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  });
  canvas.addEventListener('pointermove', e => {
    if (!drawing) return;
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  });
  const stop = () => {
    drawing = false;
  };
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
