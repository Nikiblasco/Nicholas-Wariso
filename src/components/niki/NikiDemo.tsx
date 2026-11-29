'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useTranslations } from 'next-intl';
import { useMediaQuery, usePrefersReducedMotion } from '@/lib/hooks';
import { cn } from '@/lib/cn';
import { compile, run, type AngleMode, type Result } from './engine';
import { autoView, buildMesh, draw2D, draw3D, yScaleFor, CURVE_COLORS, type Camera, type Fn2, type Mesh, type View2D } from './plot';

import { NIKI_URL } from './links';

/* ------------------------------------------------------------- Keypad */
// [label, text to insert]; "|" marks where the cursor lands (same idea as the real Niki keypad)
type Key = [string, string, ('num' | 'op' | 'var' | 'fn')?];
const PADS: Record<'num' | 'func' | 'trig', Key[]> = {
  num: [
    ['(', '(', 'op'], [')', ')', 'op'], ['xʸ', '^', 'op'], ['÷', '/', 'op'],
    ['7', '7', 'num'], ['8', '8', 'num'], ['9', '9', 'num'], ['×', '*', 'op'],
    ['4', '4', 'num'], ['5', '5', 'num'], ['6', '6', 'num'], ['−', '-', 'op'],
    ['1', '1', 'num'], ['2', '2', 'num'], ['3', '3', 'num'], ['+', '+', 'op'],
    ['0', '0', 'num'], ['.', '.', 'num'], ['x', 'x', 'var'], ['a=b', '=', 'op'],
  ],
  func: [
    ['√', 'sqrt(|)'], ['∛', 'cbrt(|)'], ['x²', '^2'], ['xⁿ', '^(|)'], ['1/x', '1/(|)'],
    ['|x|', 'abs(|)'], ['n!', '!'], ['eˣ', 'e^(|)'], ['ln', 'ln(|)'], ['log', 'log(|)'],
    ['%', '%'], ['π', 'pi', 'var'], ['e', 'e', 'var'], ['y', 'y', 'var'], ['φ', 'phi', 'var'],
  ],
  trig: [
    ['sin', 'sin(|)'], ['cos', 'cos(|)'], ['tan', 'tan(|)'], ['°', '°', 'op'], ['π', 'pi', 'var'],
    ['sin⁻¹', 'asin(|)'], ['cos⁻¹', 'acos(|)'], ['tan⁻¹', 'atan(|)'], ['sinh', 'sinh(|)'], ['cosh', 'cosh(|)'],
  ],
};

/* ----------------------------------------------------------- Showcase */
type Showcase = { input: string; out?: string; plot?: string[] };
const SHOWCASE: Showcase[] = [
  { input: 'x^2 - 5x + 6 = 0' },
  { input: 'integrate(x*sin(x), x)', out: 'sin(x) − x·cos(x) + C', plot: ['x*sin(x)', 'sin(x) - x*cos(x)'] },
  { input: 'diff(x^3 + 2x, x)', out: '3x² + 2', plot: ['x^3 + 2x', '3x^2 + 2'] },
  { input: 'x^2 - y^2' },
  { input: 'cos(x) = x' },
  { input: 'limit(sin(x)/x, x, 0)', out: '1', plot: ['sin(x)/x'] },
  { input: 'sin(30°)' },
];
const SYMBOLIC = /^\s*(integrate|diff|limit|series|factor|expand|simplify|dsolve|solve|matrix|summation|product)\s*\(/i;

const PRESETS_3D = [
  { id: 'saddle', expr: 'x^2 - y^2', R: 3 },
  { id: 'ripples', expr: '3sin(sqrt(x^2+y^2))/sqrt(x^2+y^2+1)', R: 8 },
  { id: 'egg', expr: 'sin(x)*cos(y)', R: 6 },
  { id: 'hill', expr: '4e^(-(x^2+y^2)/4)', R: 5 },
] as const;

/* ------------------------------------------------------------ Display */
function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
/** Light maths typesetting: superscripts, π, √, ·, italic variables. */
function pretty(src: string) {
  return esc(src)
    .replace(/\*\*/g, '^')
    .replace(/\bsqrt\b/g, '√')
    .replace(/\bpi\b/g, 'π')
    .replace(/\bphi\b/g, 'φ')
    .replace(/\^\(([^()]{1,24})\)/g, '<sup>$1</sup>')
    .replace(/\^(−?-?[0-9a-zπ.]+)/g, '<sup>$1</sup>')
    .replace(/(\d)\*([a-zπ(])/g, '$1$2')
    .replace(/\*/g, '·')
    .replace(/-/g, '−')
    .replace(/(^|[^a-zA-Z<\/])([xy])(?![a-zA-Z])/g, '$1<i>$2</i>');
}

type Shown =
  | { type: 'empty' }
  | { type: 'result'; r: Result }
  | { type: 'python'; input: string; out: string }
  | { type: 'symbolic' };

/* ============================================================ Component */
export default function NikiDemo() {
  const t = useTranslations('niki');
  const reduced = usePrefersReducedMotion();
  const coarse = useMediaQuery('(pointer: coarse)', false);
  const [kbd, setKbd] = useState(false);

  const [mode, setMode] = useState<AngleMode>('deg');
  const [pad, setPad] = useState<'num' | 'func' | 'trig'>('num');
  const [expr, setExpr] = useState('');
  const [shown, setShown] = useState<Shown>({ type: 'empty' });
  const [curves, setCurves] = useState<string[]>(['x*sin(x)']);
  const [points, setPoints] = useState<number[]>([]);
  const [dim, setDim] = useState<2 | 3>(2);
  const [surface, setSurface] = useState<{ expr: string; R: number; id?: string }>({ expr: PRESETS_3D[1].expr, R: 8, id: 'ripples' });
  const inputRef = useRef<HTMLInputElement>(null);

  /* ---------- evaluate ---------- */
  const evaluate = useCallback(
    (text: string, angle = mode) => {
      const input = text.trim();
      if (!input) return;
      const show = SHOWCASE.find((s) => s.input === input && s.out);
      if (show) {
        setShown({ type: 'python', input, out: show.out! });
        if (show.plot) { setCurves(show.plot); setPoints([]); setDim(2); }
        return;
      }
      if (SYMBOLIC.test(input)) { setShown({ type: 'symbolic' }); return; }
      const r = run(input, angle);
      setShown({ type: 'result', r });
      if (r.kind === 'function') {
        if (r.dim === 3) { setSurface({ expr: r.graph[0], R: 5 }); setDim(3); }
        else { setCurves(r.graph); setPoints([]); setDim(2); }
      } else if (r.kind === 'roots') {
        setCurves(r.graph); setPoints(r.points); setDim(2);
      }
    },
    [mode],
  );

  function insert(raw: string) {
    const el = inputRef.current;
    if (!el) return;
    const mark = raw.indexOf('|');
    const s = el.selectionStart ?? expr.length, e = el.selectionEnd ?? expr.length;
    let next: string, caret: number;
    if (mark >= 0 && s !== e) {
      next = expr.slice(0, s) + raw.slice(0, mark) + expr.slice(s, e) + raw.slice(mark + 1) + expr.slice(e);
      caret = s + raw.length - 1 + (e - s);
    } else {
      const clean = raw.replace('|', '');
      next = expr.slice(0, s) + clean + expr.slice(e);
      caret = mark >= 0 ? s + mark : s + clean.length;
    }
    setExpr(next);
    requestAnimationFrame(() => { el.focus({ preventScroll: true }); el.setSelectionRange(caret, caret); });
  }
  function backspace() {
    const el = inputRef.current;
    if (!el) return;
    const s = el.selectionStart ?? expr.length, e = el.selectionEnd ?? expr.length;
    const from = s === e ? Math.max(0, s - 1) : s;
    setExpr(expr.slice(0, from) + expr.slice(e));
    requestAnimationFrame(() => { el.focus({ preventScroll: true }); el.setSelectionRange(from, from); });
  }
  function toggleMode(m: AngleMode) {
    setMode(m);
    if (expr.trim()) evaluate(expr, m);
  }
  function tryExample(s: Showcase) {
    setExpr(s.input);
    evaluate(s.input);
  }

  /* ---------- graph canvas ---------- */
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useRef({ w: 0, h: 0, dpr: 1 });
  const view = useRef<View2D>({ cx: 0, cy: 0, span: 20 });
  const ySpp = useRef(0.05);
  const progress = useRef(1);
  const trace = useRef<{ px: number } | null>(null);
  const cam = useRef<Camera>({ yaw: -0.75, pitch: 0.55, zoom: 1 });
  const mesh = useRef<Mesh | null>(null);
  const dragging = useRef<{ x: number; y: number } | null>(null);
  const visible = useRef(false);
  const raf = useRef(0);
  const last = useRef(0);
  const mono = useRef('monospace');

  const fns = useMemo<Fn2[]>(() => {
    const out: Fn2[] = [];
    for (const c of curves) {
      try { const f = compile(c, 'rad'); out.push((x) => f.fn(x)); } catch { /* skip */ }
    }
    return out;
  }, [curves]);
  const fnsRef = useRef(fns);
  fnsRef.current = fns;
  const pointsRef = useRef<{ x: number; y: number }[]>([]);
  pointsRef.current = points.map((x) => ({ x, y: fns[0] ? fns[0](x) : 0 }));

  const paint = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const { w, h, dpr } = size.current;
    if (!w || !h) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (dim === 2) {
      draw2D(ctx, w, h, { fns: fnsRef.current, view: view.current, progress: progress.current, points: pointsRef.current, trace: trace.current, mono: mono.current }, ySpp.current);
    } else if (mesh.current) {
      draw3D(ctx, w, h, mesh.current, cam.current, mono.current);
    }
  }, [dim]);

  // one animation loop: draw-in for 2D, slow spin for 3D; idles when nothing moves
  const loop = useCallback(
    (ts: number) => {
      const dt = last.current ? Math.min((ts - last.current) / 1000, 0.05) : 0;
      last.current = ts;
      let again = false;
      if (dim === 2 && progress.current < 1) {
        progress.current = Math.min(1, progress.current + dt / 0.9);
        again = true;
      }
      if (dim === 3 && !reduced && !dragging.current && visible.current) {
        cam.current.yaw += dt * 0.32;
        again = true;
      }
      paint();
      raf.current = again ? requestAnimationFrame(loop) : 0;
      if (!again) last.current = 0;
    },
    [dim, paint, reduced],
  );
  const kick = useCallback(() => {
    if (!raf.current) raf.current = requestAnimationFrame(loop);
  }, [loop]);

  // size the canvas to its box
  useEffect(() => {
    const wrap = wrapRef.current, c = canvasRef.current;
    if (!wrap || !c) return;
    mono.current = getComputedStyle(document.documentElement).getPropertyValue('--font-mono-face').trim() || 'ui-monospace, monospace';
    const ro = new ResizeObserver(() => {
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size.current = { w: r.width, h: r.height, dpr };
      c.width = Math.round(r.width * dpr);
      c.height = Math.round(r.height * dpr);
      if (dim === 2) ySpp.current = yScaleFor(fnsRef.current, view.current, r.width, r.height);
      paint();
    });
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; if (e.isIntersecting) kick(); });
    io.observe(wrap);
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf.current); raf.current = 0; };
  }, [dim, kick, paint]);

  // new 2D curves: fit the window (around any solutions) and replay the draw-in
  useEffect(() => {
    if (dim !== 2) return;
    view.current = autoView(fns, 20, points);
    const { w, h } = size.current;
    if (w && h) ySpp.current = yScaleFor(fns, view.current, w, h);
    progress.current = reduced ? 1 : 0;
    trace.current = null;
    kick();
  }, [fns, points, dim, reduced, kick]);

  // new 3D surface
  useEffect(() => {
    if (dim !== 3) return;
    try {
      const f = compile(surface.expr, 'rad');
      const small = (size.current.w || 600) < 520;
      mesh.current = buildMesh((x, y) => f.fn(x, y), surface.R, small ? 30 : 40);
    } catch {
      mesh.current = null;
    }
    kick();
  }, [surface, dim, kick]);

  function zoom(f: number) {
    if (dim === 3) { cam.current.zoom = Math.min(Math.max(cam.current.zoom * f, 0.5), 2.5); paint(); return; }
    view.current = { ...view.current, span: view.current.span * f };
    ySpp.current *= f;
    paint();
  }
  function reset() {
    if (dim === 3) cam.current = { yaw: -0.75, pitch: 0.55, zoom: 1 };
    else {
      view.current = autoView(fnsRef.current, 20, points);
      ySpp.current = yScaleFor(fnsRef.current, view.current, size.current.w, size.current.h);
    }
    paint();
    kick();
  }

  function onPointerDown(e: ReactPointerEvent<HTMLCanvasElement>) {
    (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
    dragging.current = { x: e.clientX, y: e.clientY };
  }
  function onPointerMove(e: ReactPointerEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    if (dragging.current) {
      const dx = e.clientX - dragging.current.x, dy = e.clientY - dragging.current.y;
      dragging.current = { x: e.clientX, y: e.clientY };
      if (dim === 3) {
        cam.current.yaw += dx * 0.008;
        cam.current.pitch = Math.min(Math.max(cam.current.pitch + dy * 0.006, 0.05), 1.35);
      } else {
        view.current = { ...view.current, cx: view.current.cx - (dx * view.current.span) / size.current.w, cy: view.current.cy + dy * ySpp.current };
        trace.current = null;
      }
      paint();
      return;
    }
    if (dim === 2 && e.pointerType === 'mouse') {
      trace.current = { px: e.clientX - r.left };
      paint();
    }
  }
  function onPointerUp() {
    dragging.current = null;
    kick();
  }
  function onLeave() {
    if (!dragging.current && trace.current) { trace.current = null; paint(); }
  }

  /* ---------- render ---------- */
  const noteText = (r: Extract<Result, { kind: 'roots' }>) => {
    if (!r.note) return null;
    if (r.note.key === 'factored') return `${t('note.factored')} ${r.note.value}`;
    return t(`note.${r.note.key}`);
  };

  return (
    <div className="niki-demo" role="region" aria-label={t('aria')}>
      <div className="niki-aurora" aria-hidden="true"><span /><span /><span /></div>

      <div className="relative grid grid-cols-1 gap-4 p-3 sm:p-4 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
        {/* ============ Calculator ============ */}
        <div className="flex min-w-0 flex-col gap-3">
          <header className="flex items-center justify-between gap-3 px-1 pt-1">
            <p className="niki-logo"><b>∑</b> NIKI</p>
            <div className="flex items-center gap-2">
              <div className="niki-seg" role="group" aria-label={t('angle')}>
                {(['deg', 'rad'] as const).map((m) => (
                  <button key={m} type="button" aria-pressed={mode === m} className={cn(mode === m && 'on')} onClick={() => toggleMode(m)}>
                    {m.toUpperCase()}
                  </button>
                ))}
              </div>
              <span className="niki-status"><i aria-hidden="true" />{t('demo')}</span>
            </div>
          </header>

          <div className="niki-glass niki-display" aria-live="polite">
            {shown.type === 'empty' && <p className="niki-hint">{t('hint')}</p>}
            {shown.type === 'symbolic' && (
              <div>
                <p className="niki-note">{t('symbolic')}</p>
                <a href={NIKI_URL} target="_blank" rel="noopener noreferrer" className="niki-link">{t('openFull')} ↗</a>
              </div>
            )}
            {shown.type === 'python' && (
              <div>
                <p className="niki-main" dangerouslySetInnerHTML={{ __html: pretty(shown.out) }} />
                <p className="niki-badge"><span className="niki-py" aria-hidden="true">py</span> {t('python')}</p>
              </div>
            )}
            {shown.type === 'result' && shown.r.kind === 'error' && (
              <div>
                <p className="niki-error">{t('error')}</p>
                {shown.r.message && <p className="niki-note mt-1 font-mono text-xs">{shown.r.message}</p>}
              </div>
            )}
            {shown.type === 'result' && shown.r.kind === 'value' && (
              <div>
                <p className="niki-main">{shown.r.main === 'True' ? t('true') : shown.r.main === 'False' ? t('false') : shown.r.main}</p>
                {shown.r.approx && <p className="niki-approx">{shown.r.approx}</p>}
              </div>
            )}
            {shown.type === 'result' && shown.r.kind === 'roots' && (
              <div>
                <p className="niki-main" dangerouslySetInnerHTML={{ __html: pretty(shown.r.main.replace('∅', t('noReal'))) }} />
                {shown.r.approx && <p className="niki-approx">{shown.r.approx}</p>}
                {noteText(shown.r) && <p className="niki-note">{noteText(shown.r)}</p>}
              </div>
            )}
            {shown.type === 'result' && shown.r.kind === 'function' && (
              <div>
                <p className="niki-main">
                  <span className="niki-fx">{shown.r.dim === 3 ? 'z =' : 'f(x) ='}</span>{' '}
                  <span dangerouslySetInnerHTML={{ __html: pretty(shown.r.main) }} />
                </p>
                <p className="niki-note">{shown.r.dim === 3 ? t('plotted3d') : t('plotted2d')}</p>
              </div>
            )}
          </div>

          <form
            className="niki-glass niki-input"
            onSubmit={(e) => { e.preventDefault(); evaluate(expr); }}
          >
            <input
              ref={inputRef}
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              placeholder={t('placeholder')}
              aria-label={t('placeholder')}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              inputMode={coarse && !kbd ? 'none' : 'text'}
            />
            <button type="submit" aria-label={t('equals')}>=</button>
          </form>

          <div className="niki-glass niki-keypad" onMouseDown={(e) => e.preventDefault()}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="niki-tabs" role="tablist" aria-label={t('keypad')}>
                {(['num', 'func', 'trig'] as const).map((p) => (
                  <button key={p} type="button" role="tab" aria-selected={pad === p} className={cn(pad === p && 'on')} onClick={() => setPad(p)}>
                    {p === 'num' ? '123' : p === 'func' ? 'f(x)' : 'Trig'}
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5">
                {coarse && (
                  <button
                    type="button"
                    className={cn('niki-ctl', kbd && 'on')}
                    aria-label={t('keyboard')}
                    aria-pressed={kbd}
                    onClick={() => { setKbd(!kbd); requestAnimationFrame(() => inputRef.current?.focus()); }}
                  >
                    ⌨
                  </button>
                )}
                <button type="button" className="niki-ctl" aria-label={t('del')} onClick={backspace}>⌫</button>
                <button type="button" className="niki-ctl ac" aria-label={t('clear')} onClick={() => { setExpr(''); setShown({ type: 'empty' }); }}>AC</button>
              </div>
            </div>
            <div className={cn('niki-pad', pad === 'num' ? 'cols-4' : 'cols-5')}>
              {PADS[pad].map(([label, ins, kind]) => (
                <button key={label + ins} type="button" className={cn('niki-key', kind ?? 'fn')} onClick={() => insert(ins)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ============ Graph ============ */}
        <div className="niki-glass flex min-h-[380px] min-w-0 flex-col overflow-hidden lg:min-h-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3 py-2.5">
            <div className="niki-seg" role="group" aria-label={t('graph')}>
              <button type="button" aria-pressed={dim === 2} className={cn(dim === 2 && 'on')} onClick={() => setDim(2)}>2D</button>
              <button type="button" aria-pressed={dim === 3} className={cn(dim === 3 && 'on')} onClick={() => setDim(3)}>3D</button>
            </div>
            <div className="flex items-center gap-1.5">
              <button type="button" className="niki-ctl" aria-label={t('zoomIn')} onClick={() => zoom(dim === 3 ? 1.15 : 0.8)}>+</button>
              <button type="button" className="niki-ctl" aria-label={t('zoomOut')} onClick={() => zoom(dim === 3 ? 0.87 : 1.25)}>−</button>
              <button type="button" className="niki-ctl" aria-label={t('reset')} onClick={reset}>⌂</button>
            </div>
          </div>

          <div ref={wrapRef} className="relative min-h-[300px] flex-1">
            <canvas
              ref={canvasRef}
              className={cn('absolute inset-0 h-full w-full touch-pan-y', dim === 3 ? 'cursor-grab active:cursor-grabbing' : 'cursor-crosshair')}
              role="img"
              aria-label={dim === 2 ? `${t('graph')}: ${curves.join(', ')}` : `${t('graph')}: z = ${surface.expr}`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onPointerLeave={onLeave}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-white/10 px-3 py-2.5">
            {dim === 2 ? (
              <ul className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs">
                {curves.map((c, i) => (
                  <li key={c + i} className="flex items-center gap-2 text-[#eef0ff]/85">
                    <span className="inline-block h-0.5 w-4 rounded-full" style={{ background: CURVE_COLORS[i % CURVE_COLORS.length], boxShadow: `0 0 8px ${CURVE_COLORS[i % CURVE_COLORS.length]}` }} />
                    <span dangerouslySetInnerHTML={{ __html: pretty(c) }} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {PRESETS_3D.map((p) => (
                  <button key={p.id} type="button" className={cn('niki-chip', surface.id === p.id && 'on')} onClick={() => setSurface({ expr: p.expr, R: p.R, id: p.id })}>
                    {t(`presets.${p.id}`)}
                  </button>
                ))}
              </div>
            )}
            <p className="font-mono text-[0.68rem] text-[#8a8fb5]">{dim === 2 ? t('hint2d') : t('hint3d')}</p>
          </div>
        </div>
      </div>

      {/* ============ Try + install ============ */}
      <div className="relative flex min-w-0 flex-col gap-3 border-t border-white/10 px-3 pb-4 pt-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          <span className="shrink-0 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-[#8a8fb5]">{t('try')}</span>
          {SHOWCASE.map((s) => (
            <button key={s.input} type="button" className="niki-chip shrink-0 font-mono" onClick={() => tryExample(s)}>
              {s.input}
              {s.out && <span className="niki-py" aria-label={t('pythonShort')}>py</span>}
            </button>
          ))}
        </div>
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span aria-hidden="true" className="niki-pwa-icon">⤓</span>
            <div>
              <p className="text-sm font-medium text-[#eef0ff]">{t('pwaTitle')}</p>
              <p className="mt-1 max-w-[60ch] text-[0.8rem] leading-relaxed text-[#8a8fb5]">{t('pwaBody')}</p>
            </div>
          </div>
          <a href={NIKI_URL} target="_blank" rel="noopener noreferrer" className="niki-open">
            {t('open')} <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </div>
  );
}
