// Numerical engine for IB Graphing Display Calculator (GDC)
import { parseMathExpr, evaluateMathAst } from './safeMathEval.js';

const ALLOWED_IDS = new Set([
  'x', 'pi', 'e', 'ans', 'inf',
  'sin', 'cos', 'tan', 'asin', 'acos', 'atan',
  'ln', 'log', 'logb', 'sqrt', 'cbrt', 'abs', 'exp',
  'fact', 'nCr', 'nPr',
  'normPdf', 'normCdf', 'invNorm', 'binomPdf', 'binomCdf'
]);

function logFact(n) {
  if (!Number.isInteger(n) || n < 0) throw new Error('Invalid integer for factorial');
  let sum = 0;
  for (let i = 2; i <= n; i++) sum += Math.log(i);
  return sum;
}

function fact(n) {
  if (!Number.isInteger(n) || n < 0 || n > 170) throw new Error('Factorial domain 0..170');
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function nCr(n, r) {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) return 0;
  if (r === 0 || r === n) return 1;
  const k = Math.min(r, n - r);
  let res = 1;
  for (let i = 1; i <= k; i++) res = (res * (n - k + i)) / i;
  return Math.round(res);
}

function nPr(n, r) {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) return 0;
  let res = 1;
  for (let i = 0; i < r; i++) res *= n - i;
  return res;
}

// Abramowitz & Stegun 7.1.26 erf approximation (< 1.5e-7 error)
function erf(z) {
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z);
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return sign * y;
}

function stdNormCdf(z) {
  if (z === Infinity) return 1;
  if (z === -Infinity) return 0;
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

function normPdf(x, mu = 0, sigma = 1) {
  if (!(sigma > 0)) throw new Error('sigma must be > 0');
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.SQRT2 * Math.sqrt(Math.PI));
}

function normCdf(lo, hi, mu = 0, sigma = 1) {
  if (!(sigma > 0)) throw new Error('sigma must be > 0');
  if (hi < lo) return 0;
  return stdNormCdf((hi - mu) / sigma) - stdNormCdf((lo - mu) / sigma);
}

// Peter Acklam's inverse normal CDF rational approximation (~1e-9 accuracy)
function invNorm(area, mu = 0, sigma = 1) {
  if (!(sigma > 0) || !(area > 0 && area < 1)) throw new Error('Invalid invNorm arguments');
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.383577518672690e2, -3.066479806614716e1, 2.506628277459239e0];
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838e0, -2.549732539343734e0, 4.374664141464968e0, 2.938163982698783e0];
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996e0, 3.754408661907416e0];
  const pLow = 0.02425;
  const pHigh = 1 - pLow;
  let z;
  if (area < pLow) {
    const q = Math.sqrt(-2 * Math.log(area));
    z = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  } else if (area <= pHigh) {
    const q = area - 0.5;
    const r = q * q;
    z = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  } else {
    const q = Math.sqrt(-2 * Math.log(1 - area));
    z = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  return mu + sigma * z;
}

function binomPdf(n, p, k) {
  if (!Number.isInteger(n) || n < 0 || p < 0 || p > 1) throw new Error('Invalid binomial parameters');
  if (!Number.isInteger(k) || k < 0 || k > n) return 0;
  if (p === 0) return k === 0 ? 1 : 0;
  if (p === 1) return k === n ? 1 : 0;
  const lp = logFact(n) - logFact(k) - logFact(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p);
  return Math.exp(lp);
}

function binomCdf(n, p, lo, hi) {
  if (hi === undefined) {
    hi = lo;
    lo = 0;
  }
  if (!Number.isInteger(n) || n < 0 || p < 0 || p > 1) throw new Error('Invalid binomial parameters');
  const start = Math.max(0, Math.ceil(lo));
  const end = Math.min(n, Math.floor(hi));
  let sum = 0;
  for (let k = start; k <= end; k++) sum += binomPdf(n, p, k);
  return Math.min(1, sum);
}

function splitTopLevelArgs(str) {
  const args = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === '(') depth++;
    else if (ch === ')') {
      depth--;
      if (depth < 0) throw new Error('Mismatched parentheses');
    } else if (ch === ',' && depth === 0) {
      args.push(str.slice(start, i).trim());
      start = i + 1;
    }
  }
  if (depth !== 0) throw new Error('Mismatched parentheses');
  args.push(str.slice(start).trim());
  return args;
}

function parseMetaCall(trimmed) {
  const m = trimmed.match(/^(nInt|nDeriv|nSolve)\s*\(([\s\S]*)\)$/);
  if (!m) return null;
  let depth = 0;
  const openIdx = trimmed.indexOf('(');
  for (let i = openIdx; i < trimmed.length; i++) {
    if (trimmed[i] === '(') depth++;
    else if (trimmed[i] === ')') depth--;
    if (depth === 0 && i < trimmed.length - 1) return null;
  }
  if (depth !== 0) return null;
  return { cmd: m[1], args: splitTopLevelArgs(m[2]) };
}

function replacePostfixFactorial(expr) {
  let prev;
  let cur = expr;
  do {
    prev = cur;
    cur = cur.replace(/(\d+|\([^()]+\))!/g, 'fact($1)');
  } while (cur !== prev);
  return cur;
}

function preprocessExpr(raw, varAlias = null) {
  let s = String(raw || '').trim();
  if (!s) throw new Error('Empty expression');
  s = s
    .replace(/π/g, 'pi')
    .replace(/√\(/g, 'sqrt(')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/sin⁻¹\(/g, 'asin(')
    .replace(/cos⁻¹\(/g, 'acos(')
    .replace(/tan⁻¹\(/g, 'atan(')
    .replace(/\bAns\b/g, 'ans')
    .replace(/\b∞\b/g, 'inf');

  if (varAlias && varAlias !== 'x') {
    const re = new RegExp(`\\b${varAlias}\\b`, 'g');
    s = s.replace(re, 'x');
  }

  s = replacePostfixFactorial(s);

  // Implicit multiplication while preserving scientific notation (e.g. 6.63E-34) and function calls
  s = s
    .replace(/(\d)\s*\(/g, '$1*(')
    .replace(/\)\s*(\d|\(|[A-Za-z_])/g, ')*$1')
    .replace(/(\d)(?!(?:[eE][+-]?\d))([A-Za-z_])/g, '$1*$2')
    .replace(/\b(x|pi|e|ans)\s*\(/g, '$1*(');

  s = s.replace(/\^/g, '**');

  if (!/^[0-9+\-*/().,\sA-Za-z_]+$/.test(s)) {
    throw new Error('Unsupported character');
  }

  const strippedSci = s.replace(/(\d)[eE](?=[+-]?\d)/g, '$1 ');
  const ids = strippedSci.match(/[A-Za-z_][A-Za-z0-9_]*/g) || [];
  for (const id of ids) {
    if (!ALLOWED_IDS.has(id)) throw new Error(`Unknown identifier: ${id}`);
  }
  return s;
}

export function compileGdcFn(raw, { deg = true, ans = 0, varName = 'x' } = {}) {
  const sanitized = preprocessExpr(raw, varName);
  const toRad = v => (deg ? (v * Math.PI) / 180 : v);
  const fromRad = v => (deg ? (v * 180) / Math.PI : v);
  const scope = {
    pi: Math.PI,
    e: Math.E,
    ans,
    inf: Infinity,
    sin: v => Math.sin(toRad(v)),
    cos: v => Math.cos(toRad(v)),
    tan: v => Math.tan(toRad(v)),
    asin: v => fromRad(Math.asin(v)),
    acos: v => fromRad(Math.acos(v)),
    atan: v => fromRad(Math.atan(v)),
    ln: Math.log,
    log: Math.log10,
    logb: (val, base) => Math.log(val) / Math.log(base),
    sqrt: Math.sqrt,
    cbrt: Math.cbrt,
    abs: Math.abs,
    exp: Math.exp,
    fact,
    nCr,
    nPr,
    normPdf,
    normCdf,
    invNorm,
    binomPdf,
    binomCdf
  };
  // Parsed once to an AST (safeMathEval) — no code execution from strings.
  const ast = parseMathExpr(sanitized);
  return xVal => Number(evaluateMathAst(ast, { ...scope, x: xVal }));
}

function simpson(fn, a, b) {
  const mid = 0.5 * (a + b);
  return ((b - a) / 6) * (fn(a) + 4 * fn(mid) + fn(b));
}

function adaptiveSimpson(fn, a, b, tol, whole, depth) {
  const mid = 0.5 * (a + b);
  const left = simpson(fn, a, mid);
  const right = simpson(fn, mid, b);
  const delta = left + right - whole;
  if (depth <= 0 || Math.abs(delta) <= 15 * tol) {
    return left + right + delta / 15;
  }
  return (
    adaptiveSimpson(fn, a, mid, tol / 2, left, depth - 1) +
    adaptiveSimpson(fn, mid, b, tol / 2, right, depth - 1)
  );
}

export function numericIntegrate(fn, a, b) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) throw new Error('Invalid integration bounds');
  if (a === b) return 0;
  const sign = a > b ? -1 : 1;
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const segs = 8;
  const step = (hi - lo) / segs;
  let total = 0;
  for (let i = 0; i < segs; i++) {
    const s0 = lo + i * step;
    const s1 = s0 + step;
    total += adaptiveSimpson(fn, s0, s1, 1e-9 / segs, simpson(fn, s0, s1), 14);
  }
  return sign * total;
}

export function numericDeriv(fn, a) {
  const h = 1e-5 * Math.max(1, Math.abs(a));
  const d1 = (fn(a + h) - fn(a - h)) / (2 * h);
  const d2 = (fn(a + h / 2) - fn(a - h / 2)) / h;
  return (4 * d2 - d1) / 3;
}

function bisectRoot(fn, lo, hi, tol = 1e-10) {
  let flo = fn(lo);
  let fhi = fn(hi);
  if (Math.abs(flo) < tol) return lo;
  if (Math.abs(fhi) < tol) return hi;
  if (!(flo * fhi <= 0)) return null;
  for (let i = 0; i < 80; i++) {
    const mid = 0.5 * (lo + hi);
    const fmid = fn(mid);
    if (!Number.isFinite(fmid)) return null;
    if (Math.abs(fmid) < 1e-12 || 0.5 * (hi - lo) < tol) return mid;
    if (flo * fmid <= 0) {
      hi = mid;
      fhi = fmid;
    } else {
      lo = mid;
      flo = fmid;
    }
  }
  return 0.5 * (lo + hi);
}

function runNewton(fn, guess) {
  let x = guess;
  for (let i = 0; i < 60; i++) {
    const fx = fn(x);
    if (!Number.isFinite(fx)) return null;
    if (Math.abs(fx) < 1e-10) return x;
    const df = numericDeriv(fn, x);
    if (!Number.isFinite(df) || Math.abs(df) < 1e-14) return null;
    let step = fx / df;
    const maxStep = Math.max(10, Math.abs(x) * 2);
    if (Math.abs(step) > maxStep) step = Math.sign(step) * maxStep;
    const next = x - step;
    if (Math.abs(next - x) < 1e-11) {
      return Math.abs(fn(next)) < 1e-6 ? next : null;
    }
    x = next;
  }
  return Math.abs(fn(x)) < 1e-6 ? x : null;
}

function numericSolve(eqRaw, varName, guess, opts) {
  const parts = eqRaw.split(/(?<!=)=(?!=)/);
  if (parts.length !== 2) throw new Error('nSolve expects lhs = rhs');
  const fLhs = compileGdcFn(parts[0], { ...opts, varName });
  const fRhs = compileGdcFn(parts[1], { ...opts, varName });
  const g = v => fLhs(v) - fRhs(v);

  if (Number.isFinite(guess)) {
    const newtonHit = runNewton(g, guess);
    if (newtonHit !== null) return newtonHit;
  }

  for (const [minX, maxX, steps] of [[-10, 10, 200], [-100, 100, 400]]) {
    const dx = (maxX - minX) / steps;
    let prevX = minX;
    let prevY = g(prevX);
    let bestRoot = null;
    let bestDist = Infinity;
    for (let i = 1; i <= steps; i++) {
      const curX = minX + i * dx;
      const curY = g(curX);
      if (Number.isFinite(prevY) && Number.isFinite(curY) && prevY * curY <= 0) {
        const r = bisectRoot(g, prevX, curX);
        if (r !== null) {
          const dist = Number.isFinite(guess) ? Math.abs(r - guess) : Math.abs(r);
          if (dist < bestDist) {
            bestDist = dist;
            bestRoot = r;
          }
        }
      }
      prevX = curX;
      prevY = curY;
    }
    if (bestRoot !== null) return bestRoot;
  }
  throw new Error('No solution found');
}

export function evalGdcExpr(raw, opts = {}) {
  const { deg = true, ans = 0, x = undefined } = opts;
  const trimmed = String(raw || '').trim();
  const meta = parseMetaCall(trimmed);
  if (meta) {
    const { cmd, args } = meta;
    if (cmd === 'nInt') {
      if (args.length !== 4) throw new Error('nInt(expr, var, a, b)');
      const varName = args[1];
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(varName)) throw new Error('Invalid variable');
      const a = evalGdcExpr(args[2], opts);
      const b = evalGdcExpr(args[3], opts);
      const fn = compileGdcFn(args[0], { deg, ans, varName });
      return numericIntegrate(fn, a, b);
    }
    if (cmd === 'nDeriv') {
      if (args.length !== 3) throw new Error('nDeriv(expr, var, a)');
      const varName = args[1];
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(varName)) throw new Error('Invalid variable');
      const a = evalGdcExpr(args[2], opts);
      const fn = compileGdcFn(args[0], { deg, ans, varName });
      return numericDeriv(fn, a);
    }
    if (cmd === 'nSolve') {
      if (args.length < 2 || args.length > 3) throw new Error('nSolve(eq, var[, guess])');
      const varName = args[1];
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(varName)) throw new Error('Invalid variable');
      const guess = args[2] !== undefined && args[2] !== '' ? evalGdcExpr(args[2], opts) : NaN;
      return numericSolve(args[0], varName, guess, { deg, ans });
    }
  }
  const fn = compileGdcFn(trimmed, { deg, ans, varName: 'x' });
  return fn(x);
}

export function formatGdcNumber(val, sigFigs = 10) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return 'Error';
  if (Math.abs(val) < 1e-12) return '0';
  const rounded = Number(val.toPrecision(sigFigs));
  if (Math.abs(rounded) >= 1e10 || (Math.abs(rounded) > 0 && Math.abs(rounded) < 1e-4)) {
    return rounded.toExponential(Math.min(sigFigs - 1, 6)).replace(/\.?0+e/, 'e');
  }
  return rounded.toString();
}

export function format3sf(val) {
  return formatGdcNumber(val, 3);
}

export function solveTvm({ target, N, I, PV, PMT, FV, PY = 12, CY = 12, pmtAt = 'END' }) {
  if (!(PY > 0) || !(CY > 0)) throw new Error('P/Y and C/Y must be > 0');
  const t = pmtAt === 'BEGIN' ? 1 : 0;
  const effRate = iPct => Math.pow(1 + iPct / (100 * CY), CY / PY) - 1;

  const balance = (nVal, iPct, pvVal, pmtVal, fvVal) => {
    const i = effRate(iPct);
    if (Math.abs(i) < 1e-12) return pvVal + pmtVal * nVal + fvVal;
    const pow = Math.pow(1 + i, nVal);
    return pvVal * pow + pmtVal * (1 + i * t) * ((pow - 1) / i) + fvVal;
  };

  if (target === 'PV') {
    const i = effRate(I);
    if (Math.abs(i) < 1e-12) return -(PMT * N + FV);
    const pow = Math.pow(1 + i, N);
    return -(PMT * (1 + i * t) * ((pow - 1) / i) + FV) / pow;
  }
  if (target === 'FV') {
    const i = effRate(I);
    if (Math.abs(i) < 1e-12) return -(PV + PMT * N);
    const pow = Math.pow(1 + i, N);
    return -(PV * pow + PMT * (1 + i * t) * ((pow - 1) / i));
  }
  if (target === 'PMT') {
    const i = effRate(I);
    if (Math.abs(i) < 1e-12) {
      if (N === 0) throw new Error('N cannot be 0');
      return -(PV + FV) / N;
    }
    const pow = Math.pow(1 + i, N);
    const factor = (1 + i * t) * ((pow - 1) / i);
    if (Math.abs(factor) < 1e-14) throw new Error('Cannot solve PMT for these inputs');
    return -(PV * pow + FV) / factor;
  }
  if (target === 'N') {
    const i = effRate(I);
    if (Math.abs(i) < 1e-12) {
      if (PMT === 0) throw new Error('PMT cannot be 0 when I=0');
      return -(PV + FV) / PMT;
    }
    const A = PMT * (1 + i * t) / i;
    const denom = PV + A;
    const numer = A - FV;
    if (denom === 0 || numer / denom <= 0) throw new Error('No real solution for N');
    return Math.log(numer / denom) / Math.log(1 + i);
  }
  if (target === 'I') {
    const g = iPct => balance(N, iPct, PV, PMT, FV);
    const pts = [];
    for (let p = -50; p <= 100; p += 1) pts.push(p);
    for (let p = 110; p <= 500; p += 10) pts.push(p);
    let prev = pts[0];
    let fPrev = g(prev);
    for (let idx = 1; idx < pts.length; idx++) {
      const cur = pts[idx];
      const fCur = g(cur);
      if (Number.isFinite(fPrev) && Number.isFinite(fCur) && fPrev * fCur <= 0) {
        const r = bisectRoot(g, prev, cur, 1e-9);
        if (r !== null) return r;
      }
      prev = cur;
      fPrev = fCur;
    }
    throw new Error('Could not solve I%');
  }
  throw new Error('Unknown TVM target');
}

function dedupeX(xs, minGap) {
  const out = [];
  for (const x of xs.sort((a, b) => a - b)) {
    if (out.length === 0 || Math.abs(x - out[out.length - 1]) > minGap) {
      out.push(x);
    }
  }
  return out;
}

export function findZeros(fn, xMin, xMax) {
  const samples = 400;
  const dx = (xMax - xMin) / samples;
  const roots = [];
  let px = xMin;
  let py = fn(px);
  if (Number.isFinite(py) && Math.abs(py) < 1e-8) roots.push(px);

  for (let i = 1; i <= samples; i++) {
    const cx = xMin + i * dx;
    const cy = fn(cx);
    if (Number.isFinite(py) && Number.isFinite(cy)) {
      if (py * cy <= 0 && Math.abs(cy - py) < 1e4 * Math.max(1, Math.abs(dx))) {
        const r = bisectRoot(fn, px, cx, 1e-9);
        if (r !== null && Math.abs(fn(r)) < 1e-4) roots.push(r);
      }
    }
    px = cx;
    py = cy;
  }
  return dedupeX(roots, (xMax - xMin) * 1e-4);
}

export function findIntersections(f1, f2, xMin, xMax) {
  const xs = findZeros(x => f1(x) - f2(x), xMin, xMax);
  return xs.map(x => ({ x, y: f1(x) })).filter(pt => Number.isFinite(pt.y));
}

function goldenSearch(fn, a, b, isMax) {
  const phi = (Math.sqrt(5) - 1) / 2;
  let x1 = b - phi * (b - a);
  let x2 = a + phi * (b - a);
  let f1 = fn(x1);
  let f2 = fn(x2);
  for (let i = 0; i < 55; i++) {
    const pickLeft = isMax ? f1 > f2 : f1 < f2;
    if (pickLeft) {
      b = x2;
      x2 = x1;
      f2 = f1;
      x1 = b - phi * (b - a);
      f1 = fn(x1);
    } else {
      a = x1;
      x1 = x2;
      f1 = f2;
      x2 = a + phi * (b - a);
      f2 = fn(x2);
    }
  }
  const xm = 0.5 * (a + b);
  return { x: xm, y: fn(xm) };
}

export function findExtrema(fn, xMin, xMax) {
  const samples = 400;
  const dx = (xMax - xMin) / samples;
  const xs = [];
  const ys = [];
  for (let i = 0; i <= samples; i++) {
    const x = xMin + i * dx;
    xs.push(x);
    ys.push(fn(x));
  }
  const results = [];
  for (let i = 1; i < samples; i++) {
    const a = ys[i - 1];
    const b = ys[i];
    const c = ys[i + 1];
    if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) continue;
    if (b < a && b < c) {
      const pt = goldenSearch(fn, xs[i - 1], xs[i + 1], false);
      if (Number.isFinite(pt.y)) results.push({ type: 'min', ...pt });
    } else if (b > a && b > c) {
      const pt = goldenSearch(fn, xs[i - 1], xs[i + 1], true);
      if (Number.isFinite(pt.y)) results.push({ type: 'max', ...pt });
    }
  }
  return results;
}

export function runGdcSelfCheck() {
  const approx = (actual, expected, tol = 1e-4, label = '') => {
    if (!Number.isFinite(actual) || Math.abs(actual - expected) > tol) {
      throw new Error(`GDC Self-Check failed [${label}]: got ${actual}, expected ${expected}`);
    }
  };

  approx(evalGdcExpr('sin(30)', { deg: true }), 0.5, 1e-9, 'sin(30) DEG');
  approx(evalGdcExpr('sin(pi/6)', { deg: false }), 0.5, 1e-9, 'sin(pi/6) RAD');
  approx(evalGdcExpr('6.63E-34*(7.5E14 - 5.2E14)/1.6E-19'), 0.9530625, 1e-6, 'IB Physics Q6');
  approx(evalGdcExpr('2(3+4) + 3x', { x: 5 }), 29, 1e-9, 'implicit mult');
  approx(evalGdcExpr('nInt(abs(3*x^2-12*x+9), x, 0, 4)'), 12, 1e-4, 'IB AA Q6 nInt');
  approx(evalGdcExpr('nDeriv(x^3, x, 2)'), 12, 1e-6, 'nDeriv');
  approx(evalGdcExpr('nSolve(50000*1.05^x = 50000+3000*x, x, 8)'), 8.20445, 1e-4, 'IB AI Q1 nSolve');
  approx(evalGdcExpr('binomCdf(18, 0.65, 0, 7)'), 0.02122, 1e-4, 'IB AI Q4 binomCdf');
  approx(evalGdcExpr('normCdf(-1, 1, 0, 1)'), 0.68269, 1e-4, 'normCdf');
  approx(evalGdcExpr('invNorm(0.975, 0, 1)'), 1.95996, 1e-4, 'invNorm');
  approx(
    solveTvm({ target: 'PMT', N: 60, I: 6, PV: 60000, FV: 0, PY: 12, CY: 12, pmtAt: 'END' }),
    -1159.97,
    0.01,
    'IB AI Q2 TVM'
  );
  const hits = findIntersections(x => -2 * x + 62, x => x - 25, 0, 40);
  if (hits.length !== 1) throw new Error('Expected 1 intersection for IB AI Q3');
  approx(hits[0].x, 29, 1e-6, 'IB AI Q3 x');
  approx(hits[0].y, 4, 1e-6, 'IB AI Q3 y');
  return true;
}
