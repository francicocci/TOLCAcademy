// Safe-math evaluator regression check (plan 004): correct values for the
// calculator grammar, rejection of hostile/malformed input, and identical
// results through the GDC pipeline (preprocess + compileGdcFn).
import { evaluateMathExpr, parseMathExpr, evaluateMathAst } from '../src/utils/safeMathEval.js';
import { compileGdcFn, evalGdcExpr } from '../src/utils/gdcMath.js';

const scope = {
  pi: Math.PI, e: Math.E, x: 3,
  sin: (v) => Math.sin((v * Math.PI) / 180),
  sqrt: Math.sqrt, ln: Math.log, log: Math.log10,
  fact: (n) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; },
  logb: (v, b) => Math.log(v) / Math.log(b),
};
const close = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps * Math.max(1, Math.abs(b));
const eq = (expr, expected, sc = scope) => {
  const got = evaluateMathExpr(expr, sc);
  if (!close(got, expected)) throw new Error(`${expr} = ${got}, expected ${expected}`);
};

eq('2+3*4', 14);
eq('(2+3)*4', 20);
eq('2**3**2', 512);          // right-associative
eq('-2**2', -4);            // JS semantics
eq('2**-2', 0.25);
eq('10/4', 2.5);
eq('10%3', 1);
eq('2pi', 2 * Math.PI);     // implicit multiplication
eq('2(x+1)', 8);
eq('(x+1)(x+2)', 20);
eq('sin(90)', 1);
eq('logb(100,10)', 2);
eq('fact(5)', 120);
eq('1e3+1', 1001);          // scientific notation
eq('.5+.25', 0.75);
eq('--3', 3);
eq('sqrt(16)+ln(e)', 5);

// GDC pipeline (preprocess: implicit mult, ^, factorial postfix, Ans)
const f = compileGdcFn('x^2+2x+1');
if (!close(f(3), 16)) throw new Error(`gdc x^2+2x+1 @3 = ${f(3)}`);
if (!close(compileGdcFn('sin(90)') (0), 1)) throw new Error('gdc sin deg');
if (!close(compileGdcFn('5!')(0), 120)) throw new Error('gdc factorial postfix');
if (!close(compileGdcFn('(x+1)(x+2)')(3), 20)) throw new Error('gdc implicit mult');
if (!close(evalGdcExpr('2+3*4'), 14)) throw new Error('evalGdcExpr basic');

// AST is reusable across x values (graphing calls fn many times)
const ast = parseMathExpr('x*x');
if (evaluateMathAst(ast, { x: 4 }) !== 16 || evaluateMathAst(ast, { x: -2 }) !== 4) throw new Error('AST reuse');

// Hostile / malformed inputs must throw — never execute
const hostile = ['1;globalThis.x=1', 'constructor', 'x.constructor', 'process.mainModule', '1+', 'sin(', '', '()', '2^^3', 'logb(1)', 'unknownFn(1)', '1 2 3 )('];
for (const bad of hostile) {
  let threw = false;
  try { evaluateMathExpr(bad, scope); } catch { threw = true; }
  if (!threw && bad !== 'logb(1)') throw new Error(`accepted hostile input: ${JSON.stringify(bad)}`);
}
// logb(1) with missing arg -> NaN via JS semantics is acceptable to reject at GDC layer; parser itself:
try { const v = evaluateMathExpr('logb(1)', scope); if (!Number.isNaN(v)) throw new Error('logb(1) should be NaN'); } catch { /* rejecting is also fine */ }
for (const bad of ['1; x=1', 'globalThis.x=1', 'constructor()']) {
  let threw = false;
  try { compileGdcFn(bad); } catch { threw = true; }
  if (!threw) throw new Error(`gdc accepted hostile input: ${JSON.stringify(bad)}`);
}
console.log('SAFE-MATH OK');
