import { LABELS } from './config';

/** Small, fast, seeded PRNG so the layout is stable between resizes. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type LineSeries = {
  x0: number;
  y0: number; // vertical centre
  w: number;
  amp: number;
  step: number;
  n: number;
  freqs: [number, number, number];
  phases: [number, number, number];
  drift: number;
  ys: Float32Array; // computed each frame
  dashed: boolean;
};

export type BarGroup = {
  x0: number;
  base: number; // baseline y
  barW: number;
  gap: number;
  maxH: number;
  heights: Float32Array; // 0..1 base heights
  freqs: Float32Array;
  phases: Float32Array;
  cur: Float32Array; // current px heights
};

export type Point = {
  ax: number;
  ay: number;
  rx: number;
  ry: number;
  fx: number;
  fy: number;
  ph: number;
  x: number;
  y: number;
  r: number;
};

export type Label = {
  x: number;
  y: number;
  template: string;
  text: string;
  next: number; // time of next value update
};

export type Scene = {
  w: number;
  h: number;
  gridX: number[];
  gridY: number[];
  lines: LineSeries[];
  bars: BarGroup[];
  points: Point[];
  labels: Label[];
};

export function fillTemplate(tpl: string, rnd: () => number) {
  return tpl
    .replace('{p}', String(Math.round(62 + rnd() * 34)))
    .replace('{d}', (rnd() * 18 + 0.4).toFixed(1))
    .replace('{s}', (rnd() * 6 + 0.2).toFixed(1))
    .replace('{n}', String(Math.round(2 + rnd() * 30)))
    .replace('{l}', (1.4 + rnd() * 2.4).toFixed(1))
    .replace('{q}', String(1 + Math.floor(rnd() * 4)))
    .replace('{k}', String(Math.round(120 + rnd() * 880)));
}

/**
 * Builds a loose "wall of dashboards": the viewport is split into cells and each
 * cell gets one kind of visual, with some left empty for breathing room.
 */
export function buildScene(w: number, h: number, density: number, seed = 7): Scene {
  const rnd = mulberry32(seed);
  const cell = Math.max(200, 340 / Math.sqrt(Math.max(0.2, density)));
  const cols = Math.max(2, Math.round(w / cell));
  const rows = Math.max(2, Math.round(h / (cell * 0.66)));
  const cw = w / cols;
  const ch = h / rows;

  const gridStep = 96;
  const gridX: number[] = [];
  const gridY: number[] = [];
  for (let x = (w % gridStep) / 2; x <= w; x += gridStep) gridX.push(Math.round(x) + 0.5);
  for (let y = (h % gridStep) / 2; y <= h; y += gridStep) gridY.push(Math.round(y) + 0.5);

  const lines: LineSeries[] = [];
  const bars: BarGroup[] = [];
  const points: Point[] = [];
  const labels: Label[] = [];

  const addLabel = (x: number, y: number) => {
    const template = LABELS[Math.floor(rnd() * LABELS.length)];
    labels.push({ x, y, template, text: fillTemplate(template, rnd), next: rnd() * 4 });
  };

  const makeLine = (x0: number, y0: number, lw: number, amp: number, dashed = false): LineSeries => {
    const step = 12 + rnd() * 6;
    const n = Math.max(4, Math.floor(lw / step) + 1);
    return {
      x0,
      y0,
      w: lw,
      amp,
      step: lw / (n - 1),
      n,
      freqs: [0.05 + rnd() * 0.08, 0.16 + rnd() * 0.2, 0.45 + rnd() * 0.4],
      phases: [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28],
      drift: (0.25 + rnd() * 0.5) * (rnd() > 0.5 ? 1 : -1),
      ys: new Float32Array(n),
      dashed,
    };
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const roll = rnd();
      if (roll < 0.22) continue; // empty cell
      const pad = Math.min(cw, ch) * 0.16;
      const x = c * cw + pad + rnd() * pad;
      const y = r * ch + pad + rnd() * pad;
      const iw = cw - pad * 2.2;
      const ih = ch - pad * 2.2;
      if (iw < 60 || ih < 40) continue;

      if (roll < 0.55) {
        // Line chart, sometimes with a dashed comparison line
        lines.push(makeLine(x, y + ih * 0.5, iw, ih * 0.32));
        if (rnd() > 0.55) lines.push(makeLine(x, y + ih * 0.58, iw, ih * 0.22, true));
        addLabel(x, y - 4);
      } else if (roll < 0.8) {
        const count = 6 + Math.floor(rnd() * 8);
        const barW = Math.max(4, Math.min(10, (iw / count) * 0.45));
        const gap = Math.max(3, iw / count - barW);
        const heights = new Float32Array(count);
        const freqs = new Float32Array(count);
        const phases = new Float32Array(count);
        let v = 0.4 + rnd() * 0.3;
        for (let i = 0; i < count; i++) {
          v = Math.min(1, Math.max(0.15, v + (rnd() - 0.45) * 0.3));
          heights[i] = v;
          freqs[i] = 0.2 + rnd() * 0.5;
          phases[i] = rnd() * 6.28;
        }
        bars.push({ x0: x, base: y + ih, barW, gap, maxH: ih * 0.85, heights, freqs, phases, cur: new Float32Array(count) });
        addLabel(x, y + ih + 14);
      } else {
        const count = 6 + Math.floor(rnd() * 8);
        for (let i = 0; i < count; i++) {
          points.push(makePoint(x + rnd() * iw, y + rnd() * ih, rnd));
        }
        addLabel(x + iw * 0.6, y + ih * 0.2);
      }
    }
  }

  // Loose points across the whole field, so the constellation works anywhere
  const loose = Math.round(((w * h) / 26000) * density);
  for (let i = 0; i < loose; i++) points.push(makePoint(rnd() * w, rnd() * h, rnd));

  // Two long horizon lines across the full width
  lines.push(makeLine(0, h * 0.34, w, h * 0.05));
  lines.push(makeLine(0, h * 0.78, w, h * 0.04, true));

  return { w, h, gridX, gridY, lines, bars, points, labels };
}

function makePoint(ax: number, ay: number, rnd: () => number): Point {
  return {
    ax,
    ay,
    rx: 6 + rnd() * 18,
    ry: 6 + rnd() * 14,
    fx: 0.08 + rnd() * 0.2,
    fy: 0.08 + rnd() * 0.2,
    ph: rnd() * 6.28,
    x: ax,
    y: ay,
    r: rnd() > 0.85 ? 2 : 1.25,
  };
}
