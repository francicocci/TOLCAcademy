import {
  compileGdcFn,
  evalGdcExpr,
  findExtrema,
  findIntersections,
  findZeros,
  format3sf,
  formatGdcNumber,
  numericIntegrate,
  solveTvm
} from '../utils/gdcMath.js';

const gdc = {
  page: 'calc', // 'calc' | 'graph' | 'tvm' | 'dist'
  deg: true,
  ctrl: false,
  menuOpen: false,
  expr: '',
  ans: 0,
  history: [],
  histIdx: -1,
  graph: {
    f1: 'x^2 - 4',
    f2: '',
    xMin: -10,
    xMax: 10,
    yMin: -10,
    yMax: 10,
    analysisMode: null,
    analysisPoints: [],
    analysisText: ''
  },
  tvm: {
    N: '',
    I: '',
    PV: '',
    PMT: '',
    FV: '0',
    PY: '12',
    CY: '12',
    pmtAt: 'END',
    status: ''
  },
  dist: {
    mode: 'normCdf',
    lo: '-1',
    hi: '1',
    mu: '0',
    sigma: '1',
    area: '0.95',
    tail: 'left',
    n: '10',
    p: '0.5',
    k: '5',
    resultText: ''
  }
};

const KEYPAD_ROWS = [
  [
    { id: 'ctrl', label: '2nd', sub: '', cls: 'gdc-key-ctrl' },
    { id: 'menu', label: 'menu', sub: '', cls: 'gdc-key-fn' },
    { insert: 'x', sub: '', label: 'x', cls: 'gdc-key-fn' },
    { insert: '=', sub: '', label: '=', cls: 'gdc-key-fn' },
    { id: 'ac', label: 'AC', sub: '', cls: 'gdc-key-fn' }
  ],
  [
    { insert: 'sin(', sub: 'sin⁻¹', subInsert: 'asin(', label: 'sin', cls: 'gdc-key-fn' },
    { insert: 'cos(', sub: 'cos⁻¹', subInsert: 'acos(', label: 'cos', cls: 'gdc-key-fn' },
    { insert: 'tan(', sub: 'tan⁻¹', subInsert: 'atan(', label: 'tan', cls: 'gdc-key-fn' },
    { insert: '(', sub: '', label: '(', cls: 'gdc-key-fn' },
    { insert: ')', sub: '', label: ')', cls: 'gdc-key-fn' }
  ],
  [
    { insert: '^', sub: '√', subInsert: 'sqrt(', label: 'xʸ', cls: 'gdc-key-fn' },
    { insert: 'ln(', sub: 'eˣ', subInsert: 'exp(', label: 'ln', cls: 'gdc-key-fn' },
    { insert: 'log(', sub: '10ˣ', subInsert: '10^(', label: 'log', cls: 'gdc-key-fn' },
    { insert: 'logb(', sub: '|x|', subInsert: 'abs(', label: 'logₐ', cls: 'gdc-key-fn' },
    { id: 'del', label: 'del', sub: '', cls: 'gdc-key-fn' }
  ],
  [
    { insert: 'π', sub: 'e', subInsert: 'e', label: 'π', cls: 'gdc-key-fn' },
    { insert: '7', sub: '', label: '7', cls: 'gdc-key-num' },
    { insert: '8', sub: '', label: '8', cls: 'gdc-key-num' },
    { insert: '9', sub: '', label: '9', cls: 'gdc-key-num' },
    { insert: '/', sub: '', label: '÷', cls: 'gdc-key-fn' }
  ],
  [
    { insert: 'E', sub: '!', subInsert: '!', label: 'EE', cls: 'gdc-key-fn' },
    { insert: '4', sub: '', label: '4', cls: 'gdc-key-num' },
    { insert: '5', sub: '', label: '5', cls: 'gdc-key-num' },
    { insert: '6', sub: '', label: '6', cls: 'gdc-key-num' },
    { insert: '*', sub: '', label: '×', cls: 'gdc-key-fn' }
  ],
  [
    { insert: ',', sub: 'nCr', subInsert: 'nCr(', label: ',', cls: 'gdc-key-fn' },
    { insert: '1', sub: '', label: '1', cls: 'gdc-key-num' },
    { insert: '2', sub: '', label: '2', cls: 'gdc-key-num' },
    { insert: '3', sub: '', label: '3', cls: 'gdc-key-num' },
    { insert: '-', sub: '', label: '−', cls: 'gdc-key-fn' }
  ],
  [
    { insert: 'Ans', sub: '(-)', subInsert: '-', label: 'Ans', cls: 'gdc-key-fn' },
    { insert: '0', sub: '', label: '0', cls: 'gdc-key-num' },
    { insert: '.', sub: '', label: '.', cls: 'gdc-key-num' },
    { insert: '+', sub: '', label: '+', cls: 'gdc-key-fn' },
    { id: 'enter', label: 'enter', sub: '', cls: 'gdc-key-enter' }
  ]
];

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderGraphingCalc() {
  return `
    <div class="gdc-shell" role="region" aria-label="Graphing Calculator">
      <div class="gdc-screen">
        <div class="gdc-os-bar">
          <div class="gdc-doc-tabs" role="tablist">
            ${[
              ['calc', 'Calc'],
              ['graph', 'Graph'],
              ['tvm', 'TVM'],
              ['dist', 'Dist']
            ].map(([id, title]) => `
              <button type="button" class="gdc-doc-tab ${gdc.page === id ? 'active' : ''}" data-gdc-page="${id}">${title}</button>
            `).join('')}
          </div>
          <div class="gdc-os-flags">
            <span class="gdc-cas-off" title="IB Exam Mode (CAS Disabled)">No CAS</span>
            <button type="button" class="gdc-deg-btn" data-gdc-action="toggle-deg" title="Toggle Angle Mode">${gdc.deg ? 'DEG' : 'RAD'}</button>
          </div>
        </div>

        <div class="gdc-viewport">
          ${gdc.page === 'calc' ? renderCalcPage() : ''}
          ${gdc.page === 'graph' ? renderGraphPage() : ''}
          ${gdc.page === 'tvm' ? renderTvmPage() : ''}
          ${gdc.page === 'dist' ? renderDistPage() : ''}
          ${gdc.menuOpen ? renderMenuPopover() : ''}
        </div>
      </div>

      ${gdc.page === 'calc' ? renderKeypad() : ''}
    </div>
  `;
}

function renderCalcPage() {
  return `
    <div class="gdc-calc-wrap">
      <div id="gdc-history" class="gdc-history">
        ${gdc.history.map((item, idx) => `
          <div class="gdc-hist-row">
            <button type="button" class="gdc-hist-in" data-gdc-recall="${idx}" title="Click to reuse expression">${esc(item.input)}</button>
            <button type="button" class="gdc-hist-out ${item.isError ? 'err' : ''}" data-gdc-recall-out="${idx}" title="Click to insert result">${esc(item.output)}</button>
          </div>
        `).join('')}
      </div>
      <div class="gdc-entry-row">
        <span class="gdc-prompt">▸</span>
        <input id="gdc-expr-input" class="gdc-entry-input" type="text" spellcheck="false" autocomplete="off"
          placeholder="Expression or menu (nSolve, nInt)..." value="${esc(gdc.expr)}" />
        ${gdc.ctrl ? '<span class="gdc-ctrl-pill">2nd</span>' : ''}
      </div>
    </div>
  `;
}

function renderMenuPopover() {
  const items = [
    { group: 'Algebra', label: 'nSolve(eq, x, guess)', cmd: 'nSolve(=, x, 1)' },
    { group: 'Calculus', label: 'nDeriv(expr, x, a)', cmd: 'nDeriv(, x, )' },
    { group: 'Calculus', label: 'nInt(expr, x, a, b)', cmd: 'nInt(, x, , )' },
    { group: 'Prob', label: 'normCdf(lo, hi, μ, σ)', cmd: 'normCdf(, , 0, 1)' },
    { group: 'Prob', label: 'invNorm(area, μ, σ)', cmd: 'invNorm(, 0, 1)' },
    { group: 'Prob', label: 'binomCdf(n, p, lo, hi)', cmd: 'binomCdf(, , 0, )' },
    { group: 'Prob', label: 'nCr(n, r)', cmd: 'nCr(, )' }
  ];
  return `
    <div class="gdc-menu-pop" role="menu">
      <div class="gdc-menu-head">
        <span>Functions</span>
        <button type="button" class="gdc-mini-btn" data-gdc-action="close-menu">✕</button>
      </div>
      <div class="gdc-menu-list">
        ${items.map((it, idx) => `
          <button type="button" class="gdc-menu-item" data-gdc-menu-idx="${idx}" data-cmd="${esc(it.cmd)}">
            <span class="gdc-menu-grp">${esc(it.group)}</span>
            <span>${esc(it.label)}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

function renderGraphPage() {
  const g = gdc.graph;
  return `
    <div class="gdc-graph-wrap">
      <div class="gdc-fn-rows">
        <label class="gdc-fn-row">
          <span class="gdc-dot f1"></span>
          <span class="gdc-fn-lbl">f1(x)=</span>
          <input id="gdc-f1" class="gdc-fn-input" type="text" value="${esc(g.f1)}" placeholder="e.g. x^2 - 4" />
        </label>
        <label class="gdc-fn-row">
          <span class="gdc-dot f2"></span>
          <span class="gdc-fn-lbl">f2(x)=</span>
          <input id="gdc-f2" class="gdc-fn-input" type="text" value="${esc(g.f2)}" placeholder="optional second curve" />
          <button type="button" class="gdc-mini-btn primary" data-gdc-action="plot">Plot</button>
        </label>
      </div>

      <div class="gdc-canvas-box">
        <canvas id="gdc-graph-canvas" class="gdc-graph-canvas" width="324" height="184"></canvas>
        <div id="gdc-trace-readout" class="gdc-trace-readout">Hover graph to trace (x, y)</div>
      </div>

      <div class="gdc-win-grid">
        <label><span>xMin</span><input id="gdc-xmin" type="number" step="any" value="${esc(g.xMin)}" /></label>
        <label><span>xMax</span><input id="gdc-xmax" type="number" step="any" value="${esc(g.xMax)}" /></label>
        <label><span>yMin</span><input id="gdc-ymin" type="number" step="any" value="${esc(g.yMin)}" /></label>
        <label><span>yMax</span><input id="gdc-ymax" type="number" step="any" value="${esc(g.yMax)}" /></label>
      </div>

      <div class="gdc-analyze-bar">
        <button type="button" class="gdc-mini-btn" data-gdc-zoom="in">Zoom +</button>
        <button type="button" class="gdc-mini-btn" data-gdc-zoom="out">Zoom −</button>
        <button type="button" class="gdc-mini-btn" data-gdc-zoom="std">Std</button>
        <button type="button" class="gdc-mini-btn" data-gdc-zoom="auto">Auto Y</button>
      </div>
      <div class="gdc-analyze-bar">
        <button type="button" class="gdc-mini-btn" data-gdc-analyze="zero">Zero</button>
        <button type="button" class="gdc-mini-btn" data-gdc-analyze="intersect">Intersect</button>
        <button type="button" class="gdc-mini-btn" data-gdc-analyze="extrema">Min/Max</button>
        <button type="button" class="gdc-mini-btn" data-gdc-analyze="integral">∫f1 dx</button>
      </div>
      ${g.analysisText ? `<div id="gdc-graph-analysis" class="gdc-analysis-out">${esc(g.analysisText)}</div>` : ''}
    </div>
  `;
}

function renderTvmPage() {
  const t = gdc.tvm;
  const rows = [
    { key: 'N', label: 'N', hint: 'Periods' },
    { key: 'I', label: 'I(%)', hint: 'Annual %' },
    { key: 'PV', label: 'PV', hint: 'Present Val' },
    { key: 'PMT', label: 'PMT', hint: 'Payment' },
    { key: 'FV', label: 'FV', hint: 'Future Val' }
  ];
  return `
    <div class="gdc-tvm-wrap">
      <div class="gdc-tvm-head">
        <span>TVM Solver</span>
        <button type="button" class="gdc-mini-btn" data-gdc-action="tvm-clear">Clear</button>
      </div>
      ${rows.map(r => `
        <div class="gdc-tvm-row">
          <label class="gdc-tvm-lbl" for="tvm-${r.key}">${r.label}</label>
          <input id="tvm-${r.key}" data-tvm-field="${r.key}" class="gdc-tvm-input" type="number" step="any" placeholder="${r.hint}" value="${esc(t[r.key])}" />
          <button type="button" class="gdc-mini-btn primary" data-tvm-solve="${r.key}">Solve</button>
        </div>
      `).join('')}
      <div class="gdc-tvm-meta">
        <label><span>P/Y</span><input id="tvm-PY" data-tvm-field="PY" type="number" min="1" value="${esc(t.PY)}" /></label>
        <label><span>C/Y</span><input id="tvm-CY" data-tvm-field="CY" type="number" min="1" value="${esc(t.CY)}" /></label>
        <button type="button" class="gdc-mini-btn" data-gdc-action="toggle-pmtat">PmtAt: ${t.pmtAt}</button>
      </div>
      ${t.status ? `<div class="gdc-analysis-out">${esc(t.status)}</div>` : ''}
    </div>
  `;
}

function renderDistPage() {
  const d = gdc.dist;
  return `
    <div class="gdc-dist-wrap">
      <div class="gdc-dist-tabs">
        ${[
          ['normCdf', 'Normal Cdf'],
          ['invNorm', 'InvNorm'],
          ['binomPdf', 'Binom Pdf'],
          ['binomCdf', 'Binom Cdf']
        ].map(([id, lbl]) => `
          <button type="button" class="gdc-mini-btn ${d.mode === id ? 'primary' : ''}" data-dist-mode="${id}">${lbl}</button>
        `).join('')}
      </div>

      <div class="gdc-dist-grid">
        ${d.mode === 'normCdf' ? `
          <label><span>Lower</span><input data-dist-field="lo" type="text" value="${esc(d.lo)}" placeholder="-inf or num" /></label>
          <label><span>Upper</span><input data-dist-field="hi" type="text" value="${esc(d.hi)}" placeholder="inf or num" /></label>
          <label><span>Mean (μ)</span><input data-dist-field="mu" type="number" step="any" value="${esc(d.mu)}" /></label>
          <label><span>Std Dev (σ)</span><input data-dist-field="sigma" type="number" step="any" value="${esc(d.sigma)}" /></label>
        ` : ''}
        ${d.mode === 'invNorm' ? `
          <label><span>Area</span><input data-dist-field="area" type="number" step="any" min="0" max="1" value="${esc(d.area)}" /></label>
          <label><span>Tail</span>
            <select data-dist-field="tail">
              <option value="left" ${d.tail === 'left' ? 'selected' : ''}>Left (P ≤ x)</option>
              <option value="right" ${d.tail === 'right' ? 'selected' : ''}>Right (P ≥ x)</option>
              <option value="center" ${d.tail === 'center' ? 'selected' : ''}>Center</option>
            </select>
          </label>
          <label><span>Mean (μ)</span><input data-dist-field="mu" type="number" step="any" value="${esc(d.mu)}" /></label>
          <label><span>Std Dev (σ)</span><input data-dist-field="sigma" type="number" step="any" value="${esc(d.sigma)}" /></label>
        ` : ''}
        ${d.mode === 'binomPdf' ? `
          <label><span>Trials (n)</span><input data-dist-field="n" type="number" min="0" step="1" value="${esc(d.n)}" /></label>
          <label><span>Prob (p)</span><input data-dist-field="p" type="number" min="0" max="1" step="any" value="${esc(d.p)}" /></label>
          <label><span>Exact x (k)</span><input data-dist-field="k" type="number" min="0" step="1" value="${esc(d.k)}" /></label>
        ` : ''}
        ${d.mode === 'binomCdf' ? `
          <label><span>Trials (n)</span><input data-dist-field="n" type="number" min="0" step="1" value="${esc(d.n)}" /></label>
          <label><span>Prob (p)</span><input data-dist-field="p" type="number" min="0" max="1" step="any" value="${esc(d.p)}" /></label>
          <label><span>Lower Bound</span><input data-dist-field="lo" type="number" min="0" step="1" value="${esc(d.lo)}" /></label>
          <label><span>Upper Bound</span><input data-dist-field="hi" type="number" min="0" step="1" value="${esc(d.hi)}" /></label>
        ` : ''}
      </div>

      <button type="button" class="gdc-mini-btn primary" style="width:100%;" data-gdc-action="dist-compute">Compute</button>
      ${d.resultText ? `<div class="gdc-analysis-out">${esc(d.resultText)}</div>` : ''}
    </div>
  `;
}

function renderKeypad() {
  return `
    <div class="gdc-keypad">
      ${KEYPAD_ROWS.flat().map(k => {
        const isCtrlActive = k.id === 'ctrl' && gdc.ctrl;
        const attrs = k.id
          ? `data-gdc-key-id="${k.id}"`
          : `data-gdc-insert="${esc(k.insert)}" data-gdc-sub="${esc(k.subInsert || '')}"`;
        return `
          <button type="button" class="gdc-key ${k.cls} ${isCtrlActive ? 'ctrl-on' : ''}" ${attrs}>
            <span class="gdc-key-sub">${esc(k.sub)}</span>
            <span class="gdc-key-main">${esc(k.label)}</span>
          </button>
        `;
      }).join('')}
    </div>
  `;
}

function evaluateCurrentExpr() {
  const input = gdc.expr.trim();
  if (!input) return;
  try {
    const val = evalGdcExpr(input, { deg: gdc.deg, ans: gdc.ans });
    if (!Number.isFinite(val)) throw new Error('Non-finite result');
    gdc.ans = val;
    gdc.history.push({ input, output: formatGdcNumber(val), isError: false });
  } catch (err) {
    gdc.history.push({ input, output: err?.message || 'Error', isError: true });
  }
  if (gdc.history.length > 40) gdc.history = gdc.history.slice(-40);
  gdc.expr = '';
  gdc.histIdx = -1;
}

function focusExprAtEnd(root) {
  requestAnimationFrame(() => {
    const histEl = root.querySelector('#gdc-history');
    if (histEl) histEl.scrollTop = histEl.scrollHeight;
    const inputEl = root.querySelector('#gdc-expr-input');
    if (inputEl) {
      inputEl.focus();
      const len = inputEl.value.length;
      inputEl.setSelectionRange(len, len);
    }
  });
}

function syncGraphInputs(root) {
  const g = gdc.graph;
  const f1El = root.querySelector('#gdc-f1');
  const f2El = root.querySelector('#gdc-f2');
  const xMinEl = root.querySelector('#gdc-xmin');
  const xMaxEl = root.querySelector('#gdc-xmax');
  const yMinEl = root.querySelector('#gdc-ymin');
  const yMaxEl = root.querySelector('#gdc-ymax');
  if (f1El) g.f1 = f1El.value;
  if (f2El) g.f2 = f2El.value;
  if (xMinEl && Number.isFinite(Number(xMinEl.value))) g.xMin = Number(xMinEl.value);
  if (xMaxEl && Number.isFinite(Number(xMaxEl.value))) g.xMax = Number(xMaxEl.value);
  if (yMinEl && Number.isFinite(Number(yMinEl.value))) g.yMin = Number(yMinEl.value);
  if (yMaxEl && Number.isFinite(Number(yMaxEl.value))) g.yMax = Number(yMaxEl.value);
  if (g.xMax <= g.xMin) g.xMax = g.xMin + 10;
  if (g.yMax <= g.yMin) g.yMax = g.yMin + 10;
}

function compileGraphCurves() {
  const g = gdc.graph;
  let fn1 = null;
  let fn2 = null;
  if (g.f1.trim()) fn1 = compileGdcFn(g.f1, { deg: gdc.deg, ans: gdc.ans, varName: 'x' });
  if (g.f2.trim()) fn2 = compileGdcFn(g.f2, { deg: gdc.deg, ans: gdc.ans, varName: 'x' });
  return { fn1, fn2 };
}

function drawGraphCanvas(canvas, tracePt = null) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const g = gdc.graph;
  const xSpan = g.xMax - g.xMin;
  const ySpan = g.yMax - g.yMin;
  const toPx = x => ((x - g.xMin) / xSpan) * W;
  const toPy = y => H - ((y - g.yMin) / ySpan) * H;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  const niceStep = span => {
    const raw = span / 6;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const norm = raw / mag;
    if (norm < 1.5) return mag;
    if (norm < 3.5) return 2 * mag;
    if (norm < 7.5) return 5 * mag;
    return 10 * mag;
  };
  const xStep = niceStep(xSpan);
  const yStep = niceStep(ySpan);

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let gx = Math.ceil(g.xMin / xStep) * xStep; gx <= g.xMax; gx += xStep) {
    const px = toPx(gx);
    ctx.moveTo(px, 0);
    ctx.lineTo(px, H);
  }
  for (let gy = Math.ceil(g.yMin / yStep) * yStep; gy <= g.yMax; gy += yStep) {
    const py = toPy(gy);
    ctx.moveTo(0, py);
    ctx.lineTo(W, py);
  }
  ctx.stroke();

  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  if (g.yMin <= 0 && g.yMax >= 0) {
    const y0 = toPy(0);
    ctx.moveTo(0, y0);
    ctx.lineTo(W, y0);
  }
  if (g.xMin <= 0 && g.xMax >= 0) {
    const x0 = toPx(0);
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0, H);
  }
  ctx.stroke();

  let fn1 = null;
  let fn2 = null;
  try {
    ({ fn1, fn2 } = compileGraphCurves());
  } catch (err) {
    ctx.fillStyle = '#dc2626';
    ctx.font = '11px sans-serif';
    ctx.fillText(`Syntax: ${err.message}`, 8, 16);
    return;
  }

  const plotCurve = (fn, color) => {
    if (!fn) return;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    let drawing = false;
    let prevY = null;
    for (let px = 0; px <= W; px += 1.5) {
      const x = g.xMin + (px / W) * xSpan;
      let y;
      try {
        y = fn(x);
      } catch {
        y = NaN;
      }
      if (!Number.isFinite(y) || (prevY !== null && Math.abs(y - prevY) > ySpan * 4)) {
        drawing = false;
        prevY = null;
        continue;
      }
      const py = toPy(y);
      if (!drawing) {
        ctx.moveTo(px, py);
        drawing = true;
      } else {
        ctx.lineTo(px, py);
      }
      prevY = y;
    }
    ctx.stroke();
  };

  plotCurve(fn1, '#2563eb');
  plotCurve(fn2, '#dc2626');

  for (const pt of g.analysisPoints) {
    const px = toPx(pt.x);
    const py = toPy(pt.y);
    if (px < -10 || px > W + 10 || py < -10 || py > H + 10) continue;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(px, py, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (tracePt && Number.isFinite(tracePt.y)) {
    const px = toPx(tracePt.x);
    const py = toPy(tracePt.y);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, H);
    ctx.moveTo(0, py);
    ctx.lineTo(W, py);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.arc(px, py, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function wireGraphingCalcEvents(root, rerender) {
  const shell = root.querySelector('.gdc-shell');
  if (!shell) return;

  shell.querySelectorAll('[data-gdc-page]').forEach(btn => {
    btn.addEventListener('click', () => {
      gdc.page = btn.dataset.gdcPage;
      gdc.menuOpen = false;
      rerender();
      if (gdc.page === 'calc') focusExprAtEnd(document);
    });
  });

  const degBtn = shell.querySelector('[data-gdc-action="toggle-deg"]');
  if (degBtn) {
    degBtn.addEventListener('click', () => {
      gdc.deg = !gdc.deg;
      rerender();
    });
  }

  const closeMenu = shell.querySelector('[data-gdc-action="close-menu"]');
  if (closeMenu) {
    closeMenu.addEventListener('click', () => {
      gdc.menuOpen = false;
      rerender();
    });
  }

  shell.querySelectorAll('[data-gdc-menu-idx]').forEach(btn => {
    btn.addEventListener('click', () => {
      const cmd = btn.dataset.cmd;
      gdc.menuOpen = false;
      if (cmd) {
        gdc.expr += cmd;
        rerender();
        focusExprAtEnd(document);
      }
    });
  });

  const histEl = shell.querySelector('#gdc-history');
  if (histEl) histEl.scrollTop = histEl.scrollHeight;

  const exprInput = shell.querySelector('#gdc-expr-input');
  if (exprInput) {
    exprInput.addEventListener('input', e => {
      gdc.expr = e.target.value;
    });
    exprInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        evaluateCurrentExpr();
        rerender();
        focusExprAtEnd(document);
      } else if (e.key === 'ArrowUp') {
        if (gdc.history.length === 0) return;
        e.preventDefault();
        gdc.histIdx = gdc.histIdx === -1 ? gdc.history.length - 1 : Math.max(0, gdc.histIdx - 1);
        gdc.expr = gdc.history[gdc.histIdx].input;
        exprInput.value = gdc.expr;
      } else if (e.key === 'ArrowDown') {
        if (gdc.histIdx === -1) return;
        e.preventDefault();
        if (gdc.histIdx >= gdc.history.length - 1) {
          gdc.histIdx = -1;
          gdc.expr = '';
        } else {
          gdc.histIdx += 1;
          gdc.expr = gdc.history[gdc.histIdx].input;
        }
        exprInput.value = gdc.expr;
      } else if (e.key === 'Escape') {
        gdc.expr = '';
        gdc.menuOpen = false;
        rerender();
        focusExprAtEnd(document);
      }
    });
  }

  shell.querySelectorAll('[data-gdc-recall]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = gdc.history[Number(btn.dataset.gdcRecall)];
      if (!item) return;
      gdc.expr += item.input;
      rerender();
      focusExprAtEnd(document);
    });
  });

  shell.querySelectorAll('[data-gdc-recall-out]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = gdc.history[Number(btn.dataset.gdcRecallOut)];
      if (!item || item.isError) return;
      gdc.expr += item.output;
      rerender();
      focusExprAtEnd(document);
    });
  });

  shell.querySelectorAll('[data-gdc-key-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.gdcKeyId;
      if (id === 'ctrl') {
        gdc.ctrl = !gdc.ctrl;
        rerender();
        return;
      }
      if (id === 'menu') {
        gdc.menuOpen = !gdc.menuOpen;
        gdc.ctrl = false;
        rerender();
        return;
      }
      if (id === 'ac') {
        gdc.expr = '';
        gdc.ctrl = false;
        rerender();
        focusExprAtEnd(document);
        return;
      }
      if (id === 'del') {
        gdc.expr = gdc.expr.slice(0, -1);
        gdc.ctrl = false;
        rerender();
        focusExprAtEnd(document);
        return;
      }
      if (id === 'enter') {
        gdc.ctrl = false;
        evaluateCurrentExpr();
        rerender();
        focusExprAtEnd(document);
      }
    });
  });

  shell.querySelectorAll('[data-gdc-insert]').forEach(btn => {
    btn.addEventListener('click', () => {
      const useSub = gdc.ctrl && btn.dataset.gdcSub;
      gdc.expr += useSub ? btn.dataset.gdcSub : btn.dataset.gdcInsert;
      gdc.ctrl = false;
      rerender();
      focusExprAtEnd(document);
    });
  });

  const canvas = shell.querySelector('#gdc-graph-canvas');
  if (canvas) {
    drawGraphCanvas(canvas);
    const traceReadout = shell.querySelector('#gdc-trace-readout');

    ['#gdc-f1', '#gdc-f2', '#gdc-xmin', '#gdc-xmax', '#gdc-ymin', '#gdc-ymax'].forEach(sel => {
      const el = shell.querySelector(sel);
      if (!el) return;
      el.addEventListener('input', () => syncGraphInputs(shell));
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          syncGraphInputs(shell);
          gdc.graph.analysisPoints = [];
          gdc.graph.analysisText = '';
          rerender();
        }
      });
    });

    const plotBtn = shell.querySelector('[data-gdc-action="plot"]');
    if (plotBtn) {
      plotBtn.addEventListener('click', () => {
        syncGraphInputs(shell);
        gdc.graph.analysisPoints = [];
        gdc.graph.analysisText = '';
        rerender();
      });
    }

    shell.querySelectorAll('[data-gdc-zoom]').forEach(btn => {
      btn.addEventListener('click', () => {
        syncGraphInputs(shell);
        const g = gdc.graph;
        const z = btn.dataset.gdcZoom;
        if (z === 'std') {
          g.xMin = -10; g.xMax = 10; g.yMin = -10; g.yMax = 10;
        } else if (z === 'in' || z === 'out') {
          const factor = z === 'in' ? 0.5 : 2;
          const cx = 0.5 * (g.xMin + g.xMax);
          const cy = 0.5 * (g.yMin + g.yMax);
          const hw = 0.5 * (g.xMax - g.xMin) * factor;
          const hh = 0.5 * (g.yMax - g.yMin) * factor;
          g.xMin = Number((cx - hw).toPrecision(6));
          g.xMax = Number((cx + hw).toPrecision(6));
          g.yMin = Number((cy - hh).toPrecision(6));
          g.yMax = Number((cy + hh).toPrecision(6));
        } else if (z === 'auto') {
          try {
            const { fn1, fn2 } = compileGraphCurves();
            let lo = Infinity;
            let hi = -Infinity;
            for (let i = 0; i <= 120; i++) {
              const x = g.xMin + ((g.xMax - g.xMin) * i) / 120;
              for (const fn of [fn1, fn2]) {
                if (!fn) continue;
                const y = fn(x);
                if (Number.isFinite(y)) {
                  lo = Math.min(lo, y);
                  hi = Math.max(hi, y);
                }
              }
            }
            if (Number.isFinite(lo) && Number.isFinite(hi)) {
              const pad = Math.max(1, (hi - lo) * 0.12);
              g.yMin = Number((lo - pad).toPrecision(4));
              g.yMax = Number((hi + pad).toPrecision(4));
            }
          } catch {
            // ignore syntax error during auto-y
          }
        }
        rerender();
      });
    });

    shell.querySelectorAll('[data-gdc-analyze]').forEach(btn => {
      btn.addEventListener('click', () => {
        syncGraphInputs(shell);
        const mode = btn.dataset.gdcAnalyze;
        const g = gdc.graph;
        g.analysisMode = mode;
        try {
          const { fn1, fn2 } = compileGraphCurves();
          if (!fn1) throw new Error('Enter f1(x) first');
          if (mode === 'zero') {
            const xs = findZeros(fn1, g.xMin, g.xMax);
            g.analysisPoints = xs.map(x => ({ x, y: 0 }));
            g.analysisText = xs.length
              ? `Zeros of f1: ${xs.map(x => `(${formatGdcNumber(x, 6)}, 0)`).join(', ')}`
              : 'No zeros found in current window.';
          } else if (mode === 'intersect') {
            if (!fn2) throw new Error('Enter f2(x) to find intersections');
            const pts = findIntersections(fn1, fn2, g.xMin, g.xMax);
            g.analysisPoints = pts;
            g.analysisText = pts.length
              ? `Intersect: ${pts.map(p => `(${formatGdcNumber(p.x, 6)}, ${formatGdcNumber(p.y, 6)})`).join(', ')}`
              : 'No intersection in current window.';
          } else if (mode === 'extrema') {
            const pts = findExtrema(fn1, g.xMin, g.xMax);
            g.analysisPoints = pts;
            g.analysisText = pts.length
              ? pts.map(p => `${p.type === 'min' ? 'Min' : 'Max'}(${formatGdcNumber(p.x, 5)}, ${formatGdcNumber(p.y, 5)})`).join(' · ')
              : 'No local extrema in current window.';
          } else if (mode === 'integral') {
            const area = numericIntegrate(fn1, g.xMin, g.xMax);
            g.analysisPoints = [];
            g.analysisText = `∫f1(x)dx on [${g.xMin}, ${g.xMax}] = ${formatGdcNumber(area, 8)} (3 s.f.: ${format3sf(area)})`;
          }
        } catch (err) {
          g.analysisPoints = [];
          g.analysisText = `Error: ${err.message}`;
        }
        rerender();
      });
    });

    canvas.addEventListener('pointermove', e => {
      const rect = canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * canvas.width;
      const g = gdc.graph;
      const x = g.xMin + (px / canvas.width) * (g.xMax - g.xMin);
      let y = NaN;
      try {
        const { fn1 } = compileGraphCurves();
        if (fn1) y = fn1(x);
      } catch {
        y = NaN;
      }
      drawGraphCanvas(canvas, Number.isFinite(y) ? { x, y } : null);
      if (traceReadout) {
        traceReadout.textContent = Number.isFinite(y)
          ? `f1(${formatGdcNumber(x, 4)}) = ${formatGdcNumber(y, 5)}`
          : `x = ${formatGdcNumber(x, 4)}`;
      }
    });

    canvas.addEventListener('pointerleave', () => {
      drawGraphCanvas(canvas, null);
      if (traceReadout) traceReadout.textContent = 'Hover graph to trace (x, y)';
    });
  }

  shell.querySelectorAll('[data-tvm-field]').forEach(el => {
    el.addEventListener('input', e => {
      gdc.tvm[el.dataset.tvmField] = e.target.value;
    });
  });

  const tvmClear = shell.querySelector('[data-gdc-action="tvm-clear"]');
  if (tvmClear) {
    tvmClear.addEventListener('click', () => {
      gdc.tvm = { N: '', I: '', PV: '', PMT: '', FV: '0', PY: '12', CY: '12', pmtAt: 'END', status: '' };
      rerender();
    });
  }

  const pmtAtBtn = shell.querySelector('[data-gdc-action="toggle-pmtat"]');
  if (pmtAtBtn) {
    pmtAtBtn.addEventListener('click', () => {
      gdc.tvm.pmtAt = gdc.tvm.pmtAt === 'END' ? 'BEGIN' : 'END';
      rerender();
    });
  }

  shell.querySelectorAll('[data-tvm-solve]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tvmSolve;
      const t = gdc.tvm;
      try {
        const num = key => {
          if (key === target) return 0;
          const v = Number(t[key]);
          if (t[key] === '' || !Number.isFinite(v)) throw new Error(`Enter ${key} first`);
          return v;
        };
        const res = solveTvm({
          target,
          N: num('N'),
          I: num('I'),
          PV: num('PV'),
          PMT: num('PMT'),
          FV: num('FV'),
          PY: Number(t.PY) || 12,
          CY: Number(t.CY) || 12,
          pmtAt: t.pmtAt
        });
        t[target] = String(Number(res.toFixed(6)));
        t.status = `${target} = ${formatGdcNumber(res, 8)} (3 s.f.: ${format3sf(res)})`;
      } catch (err) {
        t.status = `Error: ${err.message}`;
      }
      rerender();
    });
  });

  shell.querySelectorAll('[data-dist-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      gdc.dist.mode = btn.dataset.distMode;
      gdc.dist.resultText = '';
      rerender();
    });
  });

  shell.querySelectorAll('[data-dist-field]').forEach(el => {
    const evt = el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(evt, e => {
      gdc.dist[el.dataset.distField] = e.target.value;
    });
  });

  const distCompute = shell.querySelector('[data-gdc-action="dist-compute"]');
  if (distCompute) {
    distCompute.addEventListener('click', () => {
      const d = gdc.dist;
      try {
        let cmd = '';
        if (d.mode === 'normCdf') {
          const loStr = d.lo.trim().toLowerCase() === '-inf' ? '-inf' : d.lo;
          const hiStr = d.hi.trim().toLowerCase() === 'inf' ? 'inf' : d.hi;
          cmd = `normCdf(${loStr}, ${hiStr}, ${d.mu}, ${d.sigma})`;
        } else if (d.mode === 'invNorm') {
          const areaNum = Number(d.area);
          if (!(areaNum > 0 && areaNum < 1)) throw new Error('Area must be in (0, 1)');
          if (d.tail === 'left') {
            cmd = `invNorm(${areaNum}, ${d.mu}, ${d.sigma})`;
          } else if (d.tail === 'right') {
            cmd = `invNorm(${1 - areaNum}, ${d.mu}, ${d.sigma})`;
          } else {
            const leftTail = (1 - areaNum) / 2;
            const loVal = evalGdcExpr(`invNorm(${leftTail}, ${d.mu}, ${d.sigma})`);
            const hiVal = evalGdcExpr(`invNorm(${1 - leftTail}, ${d.mu}, ${d.sigma})`);
            d.resultText = `Center ${areaNum}: [${formatGdcNumber(loVal, 7)}, ${formatGdcNumber(hiVal, 7)}] (3 s.f.: [${format3sf(loVal)}, ${format3sf(hiVal)}])`;
            gdc.history.push({ input: `invNormCenter(${areaNum}, ${d.mu}, ${d.sigma})`, output: `${formatGdcNumber(loVal, 6)} .. ${formatGdcNumber(hiVal, 6)}`, isError: false });
            rerender();
            return;
          }
        } else if (d.mode === 'binomPdf') {
          cmd = `binomPdf(${d.n}, ${d.p}, ${d.k})`;
        } else if (d.mode === 'binomCdf') {
          cmd = `binomCdf(${d.n}, ${d.p}, ${d.lo}, ${d.hi})`;
        }
        const val = evalGdcExpr(cmd, { deg: gdc.deg, ans: gdc.ans });
        gdc.ans = val;
        d.resultText = `Result = ${formatGdcNumber(val, 8)} (3 s.f.: ${format3sf(val)})`;
        gdc.history.push({ input: cmd, output: formatGdcNumber(val), isError: false });
      } catch (err) {
        d.resultText = `Error: ${err.message}`;
      }
      rerender();
    });
  }
}
