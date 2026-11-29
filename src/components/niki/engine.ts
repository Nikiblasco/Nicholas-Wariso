/**
 * Tiny maths engine for the Niki demo on the portfolio.
 * Parses an expression once into a tree, then evaluates it fast for graphing.
 * No eval(), no dependencies. The real Niki uses Python (SymPy) for exact maths.
 */

export type AngleMode = 'deg' | 'rad';
type Vars = { x?: number; y?: number };

type Node =
  | { t: 'num'; v: number }
  | { t: 'var'; n: 'x' | 'y' }
  | { t: 'const'; v: number }
  | { t: 'neg'; a: Node }
  | { t: 'bin'; op: '+' | '-' | '*' | '/' | '^'; a: Node; b: Node }
  | { t: 'post'; op: '!' | '%' | '°'; a: Node }
  | { t: 'call'; f: string; args: Node[] };

const CONSTS: Record<string, number> = { pi: Math.PI, 'π': Math.PI, e: Math.E, phi: (1 + Math.sqrt(5)) / 2, 'φ': (1 + Math.sqrt(5)) / 2, tau: Math.PI * 2 };
const TRIG = new Set(['sin', 'cos', 'tan', 'csc', 'sec', 'cot']);
const ATRIG = new Set(['asin', 'acos', 'atan']);
const FUNCS = new Set([
  ...TRIG, ...ATRIG, 'sinh', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh',
  'sqrt', 'cbrt', 'abs', 'ln', 'log', 'log2', 'log10', 'exp', 'floor', 'ceil', 'round', 'sign', 'min', 'max', 'root',
]);

/* ------------------------------------------------------------- Tokenizer */
type Tok = { k: 'num'; v: number } | { k: 'id'; v: string } | { k: 'op'; v: string };

function normalise(src: string) {
  return src
    .replace(/×|·/g, '*')
    .replace(/÷/g, '/')
    .replace(/−|–/g, '-')
    .replace(/√/g, 'sqrt')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/\*\*/g, '^');
}

function tokenize(src: string): Tok[] {
  const s = normalise(src);
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === ' ') { i++; continue; }
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      if (s[j] === 'E' && /[-+0-9]/.test(s[j + 1] ?? '')) { j += 2; while (j < s.length && /[0-9]/.test(s[j])) j++; }
      const v = Number(s.slice(i, j));
      if (Number.isNaN(v)) throw new Error(`Bad number "${s.slice(i, j)}"`);
      out.push({ k: 'num', v });
      i = j;
      continue;
    }
    if (/[a-zA-Zπφθ]/.test(c)) {
      let j = i;
      while (j < s.length && /[a-zA-Z0-9πφθ]/.test(s[j])) j++;
      splitIdent(s.slice(i, j)).forEach((id) => out.push({ k: 'id', v: id }));
      i = j;
      continue;
    }
    if ('+-*/^()!,%°'.includes(c)) { out.push({ k: 'op', v: c }); i++; continue; }
    throw new Error(`Unexpected "${c}"`);
  }
  return out;
}

/** "xsin" -> ["x","sin"], "2pi" handled by tokenizer, "xy" -> ["x","y"] */
function splitIdent(word: string): string[] {
  const w = word.toLowerCase();
  if (FUNCS.has(w) || w in CONSTS || w === 'x' || w === 'y') return [w];
  const names = [...FUNCS, ...Object.keys(CONSTS)].sort((a, b) => b.length - a.length);
  const parts: string[] = [];
  let i = 0;
  while (i < w.length) {
    const hit = names.find((n) => w.startsWith(n, i));
    if (hit) { parts.push(hit); i += hit.length; continue; }
    if (w[i] === 'x' || w[i] === 'y') { parts.push(w[i]); i++; continue; }
    throw new Error(`Unknown name "${word}"`);
  }
  return parts;
}

/* ---------------------------------------------------------------- Parser */
function parseTokens(tokens: Tok[]): Node {
  let p = 0;
  const peek = () => tokens[p];
  const isOp = (v: string) => peek()?.k === 'op' && peek()!.v === v;
  const expect = (v: string) => {
    if (!isOp(v)) throw new Error(`Expected "${v}"`);
    p++;
  };
  /** Can the next token start an implicit multiplication? (2x, 2(x+1), x sin x, (a)(b)) */
  const startsFactor = () => {
    const t = peek();
    if (!t) return false;
    return t.k === 'num' || t.k === 'id' || (t.k === 'op' && t.v === '(');
  };

  function expr(): Node {
    let a = term();
    while (isOp('+') || isOp('-')) {
      const op = (tokens[p++] as { v: '+' | '-' }).v;
      a = { t: 'bin', op, a, b: term() };
    }
    return a;
  }
  function term(): Node {
    let a = unary();
    for (;;) {
      if (isOp('*') || isOp('/')) {
        const op = (tokens[p++] as { v: '*' | '/' }).v;
        a = { t: 'bin', op, a, b: unary() };
      } else if (startsFactor()) {
        a = { t: 'bin', op: '*', a, b: power() };
      } else break;
    }
    return a;
  }
  function unary(): Node {
    if (isOp('-')) { p++; return { t: 'neg', a: unary() }; }
    if (isOp('+')) { p++; return unary(); }
    return power();
  }
  function power(): Node {
    const base = postfix();
    if (isOp('^')) {
      p++;
      return { t: 'bin', op: '^', a: base, b: unary() }; // right-assoc, allows 2^-1
    }
    return base;
  }
  function postfix(): Node {
    let a = atom();
    while (isOp('!') || isOp('%') || isOp('°')) a = { t: 'post', op: (tokens[p++] as { v: '!' | '%' | '°' }).v, a };
    return a;
  }
  function atom(): Node {
    const t = peek();
    if (!t) throw new Error('Incomplete expression');
    if (t.k === 'num') { p++; return { t: 'num', v: t.v }; }
    if (t.k === 'op' && t.v === '(') {
      p++;
      const e = expr();
      expect(')');
      return e;
    }
    if (t.k === 'id') {
      p++;
      if (t.v === 'x' || t.v === 'y') return { t: 'var', n: t.v };
      if (t.v in CONSTS) return { t: 'const', v: CONSTS[t.v] };
      if (FUNCS.has(t.v)) {
        if (isOp('(')) {
          p++;
          const args = [expr()];
          while (isOp(',')) { p++; args.push(expr()); }
          expect(')');
          return { t: 'call', f: t.v, args };
        }
        // "sin x", "sin 2x" style: binds to the next power-level factor
        return { t: 'call', f: t.v, args: [power()] };
      }
    }
    throw new Error(`Unexpected "${t.v}"`);
  }

  const tree = expr();
  if (p < tokens.length) throw new Error(`Unexpected "${(tokens[p] as { v: string | number }).v}"`);
  return tree;
}

/* ------------------------------------------------------------- Evaluator */
function gamma(z: number): number {
  if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
  z -= 1;
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  let x = c[0];
  for (let i = 1; i < 9; i++) x += c[i] / (z + i);
  const t = z + 7.5;
  return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
}
function factorial(n: number) {
  if (n >= 0 && n <= 170 && Number.isInteger(n)) { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }
  return gamma(n + 1);
}

function evalNode(n: Node, v: Vars, mode: AngleMode): number {
  switch (n.t) {
    case 'num': return n.v;
    case 'const': return n.v;
    case 'var': {
      const val = v[n.n];
      if (val === undefined) throw new Error(`Unknown value for ${n.n}`);
      return val;
    }
    case 'neg': return -evalNode(n.a, v, mode);
    case 'post': {
      const a = evalNode(n.a, v, mode);
      if (n.op === '!') return factorial(a);
      if (n.op === '%') return a / 100;
      return mode === 'deg' ? a : (a * Math.PI) / 180; // ° : degrees literal
    }
    case 'bin': {
      const a = evalNode(n.a, v, mode), b = evalNode(n.b, v, mode);
      switch (n.op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': return a / b;
        case '^': {
          if (a < 0 && !Number.isInteger(b)) {
            const inv = 1 / b; // real odd roots: (-8)^(1/3) = -2
            if (Math.abs(inv - Math.round(inv)) < 1e-9 && Math.round(inv) % 2 !== 0) return -Math.pow(-a, b);
          }
          return Math.pow(a, b);
        }
      }
      return NaN;
    }
    case 'call': {
      const c = n;
      const args = c.args.map((a) => evalNode(a, v, mode));
      const x = args[0];
      const toRad = mode === 'deg' ? Math.PI / 180 : 1;
      const fromRad = mode === 'deg' ? 180 / Math.PI : 1;
      switch (c.f) {
        case 'sin': return Math.sin(x * toRad);
        case 'cos': return Math.cos(x * toRad);
        case 'tan': return Math.tan(x * toRad);
        case 'csc': return 1 / Math.sin(x * toRad);
        case 'sec': return 1 / Math.cos(x * toRad);
        case 'cot': return 1 / Math.tan(x * toRad);
        case 'asin': return Math.asin(x) * fromRad;
        case 'acos': return Math.acos(x) * fromRad;
        case 'atan': return Math.atan(x) * fromRad;
        case 'sinh': return Math.sinh(x);
        case 'cosh': return Math.cosh(x);
        case 'tanh': return Math.tanh(x);
        case 'asinh': return Math.asinh(x);
        case 'acosh': return Math.acosh(x);
        case 'atanh': return Math.atanh(x);
        case 'sqrt': return Math.sqrt(x);
        case 'cbrt': return Math.cbrt(x);
        case 'root': return args[1] !== undefined && x < 0 && args[1] % 2 === 1 ? -Math.pow(-x, 1 / args[1]) : Math.pow(x, 1 / (args[1] ?? 2));
        case 'abs': return Math.abs(x);
        case 'ln': return Math.log(x);
        case 'log': return args[1] !== undefined ? Math.log(x) / Math.log(args[1]) : Math.log10(x);
        case 'log2': return Math.log2(x);
        case 'log10': return Math.log10(x);
        case 'exp': return Math.exp(x);
        case 'floor': return Math.floor(x);
        case 'ceil': return Math.ceil(x);
        case 'round': return Math.round(x);
        case 'sign': return Math.sign(x);
        case 'min': return Math.min(...args);
        case 'max': return Math.max(...args);
      }
      throw new Error(`Unknown function ${c.f}`);
    }
  }
}

function usesVar(n: Node, name: 'x' | 'y'): boolean {
  switch (n.t) {
    case 'var': return n.n === name;
    case 'neg': case 'post': return usesVar(n.a, name);
    case 'bin': return usesVar(n.a, name) || usesVar(n.b, name);
    case 'call': return n.args.some((a) => usesVar(a, name));
    default: return false;
  }
}

/* ------------------------------------------------------------ Public API */
export type Compiled = { fn: (x: number, y?: number) => number; hasX: boolean; hasY: boolean };

/** Compile once, call many times (graphs). Graphs always use radians. */
export function compile(src: string, mode: AngleMode = 'rad'): Compiled {
  const body = src.replace(/^\s*(y|z|f\(x\))\s*=\s*/i, '');
  const tree = parseTokens(tokenize(body));
  return {
    fn: (x: number, y?: number) => evalNode(tree, { x, y }, mode),
    hasX: usesVar(tree, 'x'),
    hasY: usesVar(tree, 'y'),
  };
}

/** Notes are keys so the UI can translate them */
export type Note = { key: 'factored' | 'complex' | 'double' | 'numeric' | 'none' | 'exact'; value?: string };

export type Result =
  | { kind: 'value'; main: string; approx?: string }
  | { kind: 'roots'; main: string; approx?: string; note?: Note; graph: string[]; points: number[] }
  | { kind: 'function'; main: string; graph: string[]; dim: 2 | 3 }
  | { kind: 'error'; message: string };

const TOL = 1e-9;

/** Turn 0.75 into "3/4", 0.333333 into "1/3". Returns null if no small fraction fits. */
export function toFraction(v: number, maxDen = 1000): string | null {
  if (!Number.isFinite(v) || Math.abs(v - Math.round(v)) < 1e-10) return null;
  for (let d = 2; d <= maxDen; d++) {
    const n = Math.round(v * d);
    if (n !== 0 && Math.abs(n / d - v) < 1e-10) return `${n}/${d}`.replace('-', '−');
  }
  return null;
}

export function fmt(v: number): string {
  if (!Number.isFinite(v)) return Number.isNaN(v) ? 'undefined' : v > 0 ? '∞' : '−∞';
  if (Math.abs(v - Math.round(v)) < 1e-10 && Math.abs(v) < 1e15) return String(Math.round(v)).replace('-', '−');
  const s = Math.abs(v) >= 1e12 || Math.abs(v) < 1e-6 ? v.toExponential(8) : v.toPrecision(12);
  return s.replace(/(\.\d*?)0+(e|$)/, '$1$2').replace(/\.(e|$)/, '$1').replace('-', '−');
}

/** Solve f(x) = 0: exact for linear and quadratic, numeric otherwise. */
function solveEquation(lhs: string, rhs: string, mode: AngleMode): Result {
  const L = compile(lhs, mode), R = compile(rhs, mode);
  if (!L.hasX && !R.hasX) {
    const ok = Math.abs(L.fn(0) - R.fn(0)) < TOL;
    return { kind: 'value', main: ok ? 'True' : 'False' };
  }
  const f = (x: number) => L.fn(x) - R.fn(x);
  // Plot both sides so the solutions show up as intersections
  const rhsZero = !R.hasX && Math.abs(R.fn(0)) < TOL;
  const graph = rhsZero ? [lhs.trim()] : [lhs.trim(), rhs.trim()];

  // Fit a x² + b x + c and check it really is a polynomial of degree ≤ 2
  const f0 = f(0), f1 = f(1), fm1 = f(-1);
  const a = (f1 + fm1 - 2 * f0) / 2, b = (f1 - fm1) / 2, c = f0;
  const isPoly = [2, -2, 3, -3.5, 7].every((x) => {
    const want = a * x * x + b * x + c, got = f(x);
    return Number.isFinite(got) && Math.abs(want - got) <= 1e-7 * Math.max(1, Math.abs(got));
  });

  if (isPoly && Math.abs(a) < TOL && Math.abs(b) > TOL) {
    const r = -c / b;
    return { kind: 'roots', main: `x = ${exact(r)}`, approx: toFraction(r) ? `≈ ${fmt(r)}` : undefined, note: { key: 'exact' }, graph, points: [r] };
  }
  if (isPoly && Math.abs(a) > TOL) {
    const disc = b * b - 4 * a * c;
    if (Math.abs(disc) < 1e-12) {
      const r = -b / (2 * a);
      return { kind: 'roots', main: `x = ${exact(r)}`, note: { key: 'double' }, graph, points: [r] };
    }
    if (disc > 0) {
      const s = Math.sqrt(disc);
      const r1 = (-b - s) / (2 * a), r2 = (-b + s) / (2 * a);
      const [lo, hi] = r1 < r2 ? [r1, r2] : [r2, r1];
      const exactRoots = Number.isInteger(Math.round(disc)) && Math.abs(disc - Math.round(disc)) < 1e-9 && !Number.isInteger(s);
      const surd = exactRoots ? surdForm(-b / (2 * a), Math.round(disc), 2 * a) : null;
      return {
        kind: 'roots',
        main: surd ?? `x = ${exact(lo)},  x = ${exact(hi)}`,
        approx: surd ? `≈ ${fmt(lo)},  ${fmt(hi)}` : undefined,
        note: factorHint(a, lo, hi) ?? { key: 'exact' },
        graph,
        points: [lo, hi],
      };
    }
    const re = -b / (2 * a), im = Math.sqrt(-disc) / Math.abs(2 * a);
    return { kind: 'roots', main: `x = ${fmt(re)} ± ${fmt(im)}i`, note: { key: 'complex' }, graph, points: [] };
  }

  // Numeric: scan for sign changes, refine by bisection
  const roots: number[] = [];
  const N = 4000, lo = -50, hi = 50;
  let px = lo, py = f(px);
  for (let i = 1; i <= N && roots.length < 6; i++) {
    const x = lo + ((hi - lo) * i) / N, y = f(x);
    if (Number.isFinite(py) && Number.isFinite(y)) {
      if (y === 0) roots.push(x);
      else if (py * y < 0 && Math.abs(py - y) < 1e3) {
        let a0 = px, b0 = x;
        for (let k = 0; k < 60; k++) { const m = (a0 + b0) / 2; if (f(a0) * f(m) <= 0) b0 = m; else a0 = m; }
        roots.push((a0 + b0) / 2);
      }
    }
    px = x; py = y;
  }
  if (!roots.length) return { kind: 'roots', main: '∅', note: { key: 'none' }, graph, points: [] };
  const clean = roots.map((r) => {
    const n = Math.round(r);
    return Math.abs(r - n) < 1e-7 && Math.abs(f(n)) < 1e-12 ? { v: n, exact: true } : { v: r, exact: false };
  });
  const allExact = clean.every((r) => r.exact);
  return {
    kind: 'roots',
    main: clean.map((r) => `x ${r.exact ? '=' : '≈'} ${fmt(r.v)}`).join(',  '),
    note: { key: allExact ? 'exact' : 'numeric' },
    graph,
    points: clean.map((r) => r.v),
  };
}

function exact(v: number) {
  return toFraction(v, 100) ?? fmt(v);
}
function surdForm(p: number, disc: number, den: number): string | null {
  // (-b ± √disc) / 2a, simplified when the square part comes out cleanly
  let k = 1, rest = disc;
  for (let i = Math.floor(Math.sqrt(disc)); i > 1; i--) if (disc % (i * i) === 0) { k = i; rest = disc / (i * i); break; }
  const q = k / Math.abs(den);
  const pStr = Math.abs(p) < TOL ? '' : `${exact(p)} `;
  const qStr = Math.abs(q - 1) < TOL ? '' : (toFraction(q, 100) ?? fmt(q));
  if (!Number.isInteger(Math.round(p * 100)) && !toFraction(p, 100)) return null;
  return `x = ${pStr}± ${qStr}√${rest}`.replace(/\s+/g, ' ');
}
function factorHint(a: number, r1: number, r2: number): Note | undefined {
  const nice = (r: number) => Number.isInteger(Math.round(r * 1e9) / 1e9);
  if (!nice(r1) || !nice(r2)) return undefined;
  const term = (r: number) => (Math.round(r) === 0 ? 'x' : `(x ${r > 0 ? '−' : '+'} ${Math.abs(Math.round(r))})`);
  const lead = Math.abs(a - 1) < TOL ? '' : fmt(a);
  return { key: 'factored', value: `${lead}${term(r1)}${term(r2)}` };
}

/** Evaluate whatever the user typed in the demo. */
export function run(src: string, mode: AngleMode): Result {
  const text = src.trim();
  if (!text) return { kind: 'error', message: '' };
  try {
    if (text.includes('=') && !/^\s*(y|z|f\(x\))\s*=/i.test(text)) {
      const [lhs, rhs] = text.split('=', 2);
      if (!lhs.trim() || !rhs.trim()) throw new Error('Both sides of = are needed');
      return solveEquation(lhs, rhs, mode);
    }
    const c = compile(text, mode);
    if (c.hasX || c.hasY) {
      const body = text.replace(/^\s*(y|z|f\(x\))\s*=\s*/i, '');
      return { kind: 'function', main: body, graph: [body], dim: c.hasY ? 3 : 2 };
    }
    const v = c.fn(0);
    const frac = toFraction(v, 1000);
    if (frac && Math.abs(v) < 1e6) return { kind: 'value', main: frac.replace('-', '−'), approx: `≈ ${fmt(v)}` };
    return { kind: 'value', main: fmt(v) };
  } catch (err) {
    return { kind: 'error', message: err instanceof Error ? err.message : 'Could not read that' };
  }
}
