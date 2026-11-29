/**
 * Canvas renderers for the Niki demo: a neon 2D plotter and a shaded 3D surface.
 * Pure drawing functions; the component owns state and animation.
 */

export const NIKI = {
  cyan: '#5ef2ff',
  pink: '#ff4fd8',
  violet: '#8b5cff',
  green: '#3dffa2',
  gold: '#ffc857',
  text: '#eef0ff',
  muted: '#8a8fb5',
};
export const CURVE_COLORS = [NIKI.cyan, NIKI.pink, NIKI.gold, NIKI.green];

export type Fn2 = (x: number) => number;
export type Fn3 = (x: number, y: number) => number;

/* ------------------------------------------------------------------ 2D */
export type View2D = { cx: number; cy: number; span: number }; // span = visible width in units

export type Draw2DInput = {
  fns: Fn2[];
  view: View2D;
  progress: number; // 0..1 draw-in animation
  points: { x: number; y: number }[];
  trace: { px: number } | null;
  mono: string;
};

function niceStep(range: number) {
  const raw = range / 8;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / mag;
  return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * mag;
}
function label(v: number) {
  const s = Math.abs(v) < 1e-10 ? '0' : Math.abs(v) >= 1e4 || Math.abs(v) < 1e-3 ? v.toExponential(0) : String(parseFloat(v.toPrecision(4)));
  return s.replace('-', '−');
}

/**
 * Fit a sensible window: x from −10 to 10 by default, or centred on the solutions when there are
 * some; y from the middle 90% of values.
 */
export function autoView(fns: Fn2[], span = 20, focus: number[] = []): View2D {
  let cx = 0;
  if (focus.length) {
    const lo = Math.min(...focus), hi = Math.max(...focus);
    cx = (lo + hi) / 2;
    span = Math.max(8, (hi - lo) * 3);
  }
  const ys: number[] = [];
  for (const f of fns) {
    for (let i = 0; i <= 400; i++) {
      const x = cx - span / 2 + (span * i) / 400;
      const y = f(x);
      if (Number.isFinite(y)) ys.push(y);
    }
  }
  if (!ys.length) return { cx, cy: 0, span };
  ys.sort((a, b) => a - b);
  let lo = ys[Math.floor(ys.length * 0.05)], hi = ys[Math.floor(ys.length * 0.95)];
  lo = Math.min(lo, 0);
  hi = Math.max(hi, 0);
  const cy = (lo + hi) / 2;
  return { cx, cy: Math.abs(cy) < 1e-9 ? 0 : cy, span };
}
/** Vertical units per pixel matching the fitted y-range. */
export function yScaleFor(fns: Fn2[], view: View2D, w: number, h: number) {
  const ys: number[] = [];
  for (const f of fns) {
    for (let i = 0; i <= 400; i++) {
      const y = f(view.cx - view.span / 2 + (view.span * i) / 400);
      if (Number.isFinite(y)) ys.push(y);
    }
  }
  const xUnitsPerPx = view.span / w;
  if (!ys.length) return xUnitsPerPx;
  ys.sort((a, b) => a - b);
  const lo = Math.min(ys[Math.floor(ys.length * 0.05)], 0), hi = Math.max(ys[Math.floor(ys.length * 0.95)], 0);
  const range = Math.max((hi - lo) * 1.35, 2);
  return range / h;
}

export function draw2D(ctx: CanvasRenderingContext2D, w: number, h: number, inp: Draw2DInput, ySpp: number) {
  const { view, fns, progress, points, trace, mono } = inp;
  const xSpp = view.span / w;
  const X = (x: number) => (x - view.cx) / xSpp + w / 2;
  const Y = (y: number) => h / 2 - (y - view.cy) / ySpp;
  const toX = (px: number) => view.cx + (px - w / 2) * xSpp;

  ctx.clearRect(0, 0, w, h);

  // Grid
  const sx = niceStep(view.span), sy = niceStep(ySpp * h);
  ctx.lineWidth = 1;
  ctx.font = `10px ${mono}`;
  ctx.fillStyle = 'rgba(138,143,181,0.85)';
  const x0 = Math.ceil(toX(0) / sx) * sx;
  for (let gx = x0; X(gx) < w; gx += sx) {
    const px = Math.round(X(gx)) + 0.5;
    ctx.strokeStyle = Math.abs(gx) < sx / 2 ? 'rgba(238,240,255,0.55)' : 'rgba(238,240,255,0.07)';
    ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, h); ctx.stroke();
    if (Math.abs(gx) > sx / 2) {
      const ly = Math.min(Math.max(Y(0) + 14, 12), h - 6);
      ctx.fillText(label(gx), px + 3, ly);
    }
  }
  const yTop = view.cy + (h / 2) * ySpp;
  for (let gy = Math.floor(yTop / sy) * sy; Y(gy) < h; gy -= sy) {
    const py = Math.round(Y(gy)) + 0.5;
    ctx.strokeStyle = Math.abs(gy) < sy / 2 ? 'rgba(238,240,255,0.55)' : 'rgba(238,240,255,0.07)';
    ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(w, py); ctx.stroke();
    if (Math.abs(gy) > sy / 2) {
      const lx = Math.min(Math.max(X(0) + 4, 4), w - 34);
      ctx.fillText(label(gy), lx, py - 3);
    }
  }

  // Curves with neon glow, revealed left to right
  const limit = w * progress;
  fns.forEach((f, i) => {
    const color = CURVE_COLORS[i % CURVE_COLORS.length];
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, limit, h);
    ctx.clip();
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    let pen = false, prevPy = 0;
    for (let px = 0; px <= w; px += 1) {
      const y = f(toX(px));
      const py = Y(y);
      if (!Number.isFinite(y) || Math.abs(py) > h * 8) { pen = false; continue; }
      if (pen && Math.abs(py - prevPy) > h * 1.5) pen = false; // asymptote jump
      if (pen) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
      pen = true;
      prevPy = py;
    }
    ctx.stroke();
    ctx.restore();
  });

  // Solution markers
  if (progress >= 1) {
    points.forEach((p, k) => {
      const px = X(p.x), py = Y(p.y);
      if (px < -10 || px > w + 10 || py < -10 || py > h + 10) return;
      ctx.save();
      ctx.fillStyle = NIKI.gold;
      ctx.shadowColor = NIKI.gold;
      ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = NIKI.text;
      ctx.font = `11px ${mono}`;
      ctx.fillText(`x = ${label(p.x)}`, px + 8, k % 2 ? py + 18 : py - 10);
    });
  }

  // Trace
  if (trace && fns[0]) {
    const x = toX(trace.px), y = fns[0](x);
    ctx.strokeStyle = 'rgba(238,240,255,0.25)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(trace.px + 0.5, 0); ctx.lineTo(trace.px + 0.5, h); ctx.stroke();
    ctx.setLineDash([]);
    if (Number.isFinite(y)) {
      const py = Y(y);
      ctx.fillStyle = NIKI.cyan;
      ctx.shadowColor = NIKI.cyan;
      ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(trace.px, py, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      const text = `(${label(x)}, ${label(y)})`;
      ctx.font = `11px ${mono}`;
      const tw = ctx.measureText(text).width + 14;
      const bx = Math.min(Math.max(trace.px + 10, 6), w - tw - 6), by = Math.min(Math.max(py - 30, 6), h - 26);
      ctx.fillStyle = 'rgba(12,10,28,0.85)';
      ctx.strokeStyle = 'rgba(94,242,255,0.5)';
      ctx.beginPath(); ctx.roundRect(bx, by, tw, 22, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = NIKI.text;
      ctx.fillText(text, bx + 7, by + 15);
    }
  }
}

/* ------------------------------------------------------------------ 3D */
export type Camera = { yaw: number; pitch: number; zoom: number };
export type Mesh = { n: number; R: number; z: Float32Array; zmin: number; zmax: number };

export function buildMesh(f: Fn3, R: number, n: number): Mesh {
  const z = new Float32Array((n + 1) * (n + 1));
  const vals: number[] = [];
  for (let j = 0; j <= n; j++) {
    for (let i = 0; i <= n; i++) {
      const x = -R + (2 * R * i) / n, y = -R + (2 * R * j) / n;
      const v = f(x, y);
      z[j * (n + 1) + i] = v;
      if (Number.isFinite(v)) vals.push(v);
    }
  }
  vals.sort((a, b) => a - b);
  const zmin = vals.length ? vals[Math.floor(vals.length * 0.002)] : -1;
  const zmax = vals.length ? vals[Math.min(vals.length - 1, Math.floor(vals.length * 0.998))] : 1;
  return { n, R, z, zmin, zmax: zmax - zmin < 1e-9 ? zmin + 1 : zmax };
}

function lerpColor(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = ((pa >> 16) & 255) + (((pb >> 16) & 255) - ((pa >> 16) & 255)) * t;
  const g = ((pa >> 8) & 255) + (((pb >> 8) & 255) - ((pa >> 8) & 255)) * t;
  const bl = (pa & 255) + ((pb & 255) - (pa & 255)) * t;
  return [r, g, bl];
}
function heightColor(t: number, shade: number) {
  const [r, g, b] = t < 0.5 ? lerpColor(NIKI.cyan, NIKI.violet, t * 2) : lerpColor(NIKI.violet, NIKI.pink, (t - 0.5) * 2);
  const k = 0.45 + 0.55 * shade;
  return `rgb(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)})`;
}

export function draw3D(ctx: CanvasRenderingContext2D, w: number, h: number, mesh: Mesh, cam: Camera, mono: string) {
  const { n, z, zmin, zmax } = mesh;
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  const scale = (Math.min(w * 0.75, h) / 3.3) * cam.zoom;
  const zs = (v: number) => ((Math.min(Math.max(v, zmin), zmax) - zmin) / (zmax - zmin)) * 1.3 - 0.65;

  // world (-1..1 box) -> screen
  const P = (x: number, y: number, zz: number) => {
    const rx = x * cy - y * sy, ry = x * sy + y * cy;
    const depth = ry * cp - zz * sp;
    const up = ry * sp + zz * cp;
    const persp = 1 / (1 + depth * 0.12);
    return { sx: w / 2 + rx * scale * persp, sy: h * 0.54 - up * scale * persp, d: depth };
  };

  ctx.clearRect(0, 0, w, h);

  // Floor grid and axes
  ctx.lineWidth = 1;
  for (let k = -4; k <= 4; k++) {
    const t = k / 4;
    ctx.strokeStyle = 'rgba(238,240,255,0.06)';
    let a = P(t, -1, -0.65), b = P(t, 1, -0.65);
    ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
    a = P(-1, t, -0.65); b = P(1, t, -0.65);
    ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
  }
  const axis = (x1: number, y1: number, x2: number, y2: number, color: string, name: string) => {
    const a = P(x1, y1, -0.65), b = P(x2, y2, -0.65);
    ctx.strokeStyle = color; ctx.globalAlpha = 0.8;
    ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
    ctx.globalAlpha = 1; ctx.fillStyle = color; ctx.font = `11px ${mono}`;
    ctx.fillText(name, b.sx + 4, b.sy + 4);
  };
  axis(-1, -1, 1, -1, NIKI.cyan, 'x');
  axis(-1, -1, -1, 1, NIKI.pink, 'y');
  const zt = P(-1, -1, 0.7), zb = P(-1, -1, -0.65);
  ctx.strokeStyle = NIKI.violet; ctx.globalAlpha = 0.8;
  ctx.beginPath(); ctx.moveTo(zb.sx, zb.sy); ctx.lineTo(zt.sx, zt.sy); ctx.stroke();
  ctx.globalAlpha = 1; ctx.fillStyle = NIKI.violet; ctx.fillText('z', zt.sx + 4, zt.sy);

  // Quads, back to front
  const quads: { d: number; pts: { sx: number; sy: number }[]; t: number; shade: number }[] = [];
  const W = n + 1;
  const lx = 0.4, ly = -0.5, lz = 0.77; // light direction
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const v00 = z[j * W + i], v10 = z[j * W + i + 1], v01 = z[(j + 1) * W + i], v11 = z[(j + 1) * W + i + 1];
      if (![v00, v10, v01, v11].every(Number.isFinite)) continue;
      const x0 = -1 + (2 * i) / n, x1 = -1 + (2 * (i + 1)) / n, y0 = -1 + (2 * j) / n, y1 = -1 + (2 * (j + 1)) / n;
      const z00 = zs(v00), z10 = zs(v10), z01 = zs(v01), z11 = zs(v11);
      const pts = [P(x0, y0, z00), P(x1, y0, z10), P(x1, y1, z11), P(x0, y1, z01)];
      // surface normal from the slopes along x and y
      const nx = -(z10 - z00) / (x1 - x0), ny = -(z01 - z00) / (y1 - y0), nz = 1;
      const len = Math.hypot(nx, ny, nz);
      const shade = Math.max(0, (nx * lx + ny * ly + nz * lz) / len);
      const avg = (v00 + v10 + v01 + v11) / 4;
      quads.push({ d: (pts[0].d + pts[1].d + pts[2].d + pts[3].d) / 4, pts, t: Math.min(Math.max((avg - zmin) / (zmax - zmin), 0), 1), shade });
    }
  }
  quads.sort((a, b) => b.d - a.d);
  ctx.lineWidth = 0.6;
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  for (const q of quads) {
    ctx.fillStyle = heightColor(q.t, q.shade);
    ctx.beginPath();
    ctx.moveTo(q.pts[0].sx, q.pts[0].sy);
    for (let k = 1; k < 4; k++) ctx.lineTo(q.pts[k].sx, q.pts[k].sy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}
