// Safe arithmetic evaluator: tokenizer + recursive-descent parser + AST
// walker. Replaces the calculator's former `new Function(...)` evaluation
// (plan 004) — user-typed expressions are parsed, never executed as code.
//
// Grammar (after each caller's existing preprocessing):
//   expr    := term (('+' | '-') term)*
//   term    := factor (('*' | '/' | '%') factor | juxtaposed-factor)*
//   factor  := ('-' | '+') factor | power
//   power   := primary ('**' factor)?          (right-associative, JS-like)
//   primary := number | identifier | identifier '(' args ')' | '(' expr ')'
// Juxtaposition (e.g. `2pi`, `2(x+1)`, `3sin(1)`) is implicit multiplication.

const NUMBER_RE = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/;
const IDENT_RE = /^[A-Za-z_][A-Za-z0-9_]*/;

function tokenize(expr) {
  const tokens = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') { i++; continue; }
    if (expr.startsWith('**', i)) { tokens.push({ type: 'op', value: '**' }); i += 2; continue; }
    if ('+-*/%(),'.includes(ch)) { tokens.push({ type: 'op', value: ch }); i++; continue; }
    const num = NUMBER_RE.exec(expr.slice(i));
    if (num) { tokens.push({ type: 'num', value: Number(num[0]) }); i += num[0].length; continue; }
    const id = IDENT_RE.exec(expr.slice(i));
    if (id) { tokens.push({ type: 'ident', value: id[0] }); i += id[0].length; continue; }
    throw new Error(`Unsupported character in expression: ${ch}`);
  }
  tokens.push({ type: 'eof', value: null });
  return tokens;
}

export function parseMathExpr(expr) {
  const tokens = tokenize(String(expr ?? ''));
  if (tokens.length <= 1) throw new Error('Empty expression');
  let pos = 0;
  const peek = () => tokens[pos];
  const next = () => tokens[pos++];
  const expectOp = (v) => {
    const t = next();
    if (t.type !== 'op' || t.value !== v) throw new Error(`Expected '${v}' in expression`);
  };
  const startsPrimary = (t) => t.type === 'num' || t.type === 'ident' || (t.type === 'op' && t.value === '(');

  function parseExpr() {
    let left = parseTerm();
    while (peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
      const op = next().value;
      left = { type: 'binary', op, left, right: parseTerm() };
    }
    return left;
  }

  function parseTerm() {
    let left = parseFactor();
    for (;;) {
      const t = peek();
      if (t.type === 'op' && (t.value === '*' || t.value === '/' || t.value === '%')) {
        next();
        left = { type: 'binary', op: t.value, left, right: parseFactor() };
      } else if (startsPrimary(t)) {
        left = { type: 'binary', op: '*', left, right: parseFactor() };
      } else return left;
    }
  }

  function parseFactor() {
    const t = peek();
    if (t.type === 'op' && (t.value === '-' || t.value === '+')) {
      next();
      return { type: 'unary', op: t.value, arg: parseFactor() };
    }
    return parsePower();
  }

  function parsePower() {
    const base = parsePrimary();
    if (peek().type === 'op' && peek().value === '**') {
      next();
      return { type: 'binary', op: '**', left: base, right: parseFactor() };
    }
    return base;
  }

  function parsePrimary() {
    const t = next();
    if (t.type === 'num') return { type: 'num', value: t.value };
    if (t.type === 'ident') {
      if (peek().type === 'op' && peek().value === '(') {
        next();
        const args = [];
        if (!(peek().type === 'op' && peek().value === ')')) {
          args.push(parseExpr());
          while (peek().type === 'op' && peek().value === ',') { next(); args.push(parseExpr()); }
        }
        expectOp(')');
        return { type: 'call', name: t.value, args };
      }
      return { type: 'var', name: t.value };
    }
    if (t.type === 'op' && t.value === '(') {
      const inner = parseExpr();
      expectOp(')');
      return inner;
    }
    throw new Error(`Unexpected token in expression: ${t.value ?? t.type}`);
  }

  const ast = parseExpr();
  if (peek().type !== 'eof') throw new Error(`Unexpected trailing input in expression near '${peek().value}'`);
  return ast;
}

export function evaluateMathAst(node, scope) {
  switch (node.type) {
    case 'num': return node.value;
    case 'var': {
      if (!scope || !Object.prototype.hasOwnProperty.call(scope, node.name)) throw new Error(`Unknown identifier: ${node.name}`);
      const v = scope[node.name];
      if (typeof v === 'function') throw new Error(`'${node.name}' is a function, not a value`);
      return v;
    }
    case 'call': {
      const fn = scope?.[node.name];
      if (typeof fn !== 'function') throw new Error(`Unknown function: ${node.name}`);
      return fn(...node.args.map((a) => evaluateMathAst(a, scope)));
    }
    case 'unary': {
      const v = evaluateMathAst(node.arg, scope);
      return node.op === '-' ? -v : v;
    }
    case 'binary': {
      const l = evaluateMathAst(node.left, scope);
      const r = evaluateMathAst(node.right, scope);
      switch (node.op) {
        case '+': return l + r;
        case '-': return l - r;
        case '*': return l * r;
        case '/': return l / r;
        case '%': return l % r;
        case '**': return l ** r;
        default: throw new Error(`Unsupported operator: ${node.op}`);
      }
    }
    default: throw new Error(`Bad AST node: ${node.type}`);
  }
}

/** Parse + evaluate in one call. `scope` maps names to numbers or functions. */
export function evaluateMathExpr(expr, scope) {
  return evaluateMathAst(parseMathExpr(expr), scope);
}
