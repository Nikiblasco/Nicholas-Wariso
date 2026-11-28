import { DEFAULT_CONFIG, TOUCH_OVERRIDES, type LivingDataConfig } from './config';
import { buildScene, fillTemplate, mulberry32, type Scene } from './scene';

type Mode = 'pointer' | 'touch' | 'static';

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/**
 * Renders the field on a single canvas.
 *
 * Each frame:
 *  1. Update geometry once (lines, bars, points), including cursor influence.
 *  2. Draw the whole field in off-white at `baseOpacity`.
 *  3. Draw only what falls inside the spotlight, in the accent colour, into a small
 *     offscreen canvas; mask it with a radial gradient; composite it on top.
 * Step 3 touches only a ~500px square, so the cost of the "reveal" is tiny.
 */
export class LivingDataEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private off: HTMLCanvasElement;
  private octx: CanvasRenderingContext2D;
  private cfg: LivingDataConfig;
  private mode: Mode;
  private scene!: Scene;
  private dpr = 1;
  private raf = 0;
  private running = false;
  private lastFrame = 0;
  private t = 0;
  private rnd = mulberry32(99);

  // Spotlight state
  private target = { x: -9999, y: -9999 };
  private spot = { x: -9999, y: -9999 };
  private intensity = 0;
  private targetIntensity = 0;
  private touchHoldUntil = 0;

  // Hero vs rest-of-page
  private emphasis = 1;
  private targetEmphasis = 1;

  private colors = { fg: '237,237,232', accent: '198,243,107', font: 'monospace' };

  constructor(canvas: HTMLCanvasElement, config: Partial<LivingDataConfig>, mode: Mode) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true })!;
    this.off = document.createElement('canvas');
    this.octx = this.off.getContext('2d')!;
    this.mode = mode;
    this.cfg = { ...DEFAULT_CONFIG, ...(mode === 'touch' ? TOUCH_OVERRIDES : {}), ...config };
    this.readColors();
    this.resize();
  }

  readColors() {
    const cs = getComputedStyle(document.documentElement);
    const accent = cs.getPropertyValue('--accent-rgb').trim();
    const fg = cs.getPropertyValue('--fg-rgb').trim();
    const font = getComputedStyle(document.body).getPropertyValue('--font-mono-face').trim();
    if (accent) this.colors.accent = accent.replace(/\s+/g, '');
    if (fg) this.colors.fg = fg.replace(/\s+/g, '');
    if (font) this.colors.font = `${font}, ui-monospace, monospace`;
  }

  setConfig(config: Partial<LivingDataConfig>) {
    const prev = this.cfg;
    this.cfg = { ...DEFAULT_CONFIG, ...(this.mode === 'touch' ? TOUCH_OVERRIDES : {}), ...config };
    if (prev.density !== this.cfg.density || prev.maxDpr !== this.cfg.maxDpr || prev.spotlightRadius !== this.cfg.spotlightRadius) this.resize();
  }

  setEmphasis(full: boolean) {
    this.targetEmphasis = full ? 1 : this.cfg.subtleFactor;
    if (this.mode === 'static') {
      this.emphasis = this.targetEmphasis;
      this.drawStatic();
    }
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, this.cfg.maxDpr);
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    const R = this.cfg.spotlightRadius;
    this.off.width = Math.ceil(R * 2 * this.dpr);
    this.off.height = Math.ceil(R * 2 * this.dpr);
    // Rebuild only when the size changes meaningfully (mobile URL bar shows/hides constantly)
    if (!this.scene || Math.abs(this.scene.w - w) > 1 || Math.abs(this.scene.h - h) > 140) {
      this.scene = buildScene(w, h, this.cfg.density);
    }
    if (this.mode === 'static') this.drawStatic();
  }

  pointer(x: number, y: number, isTouch = false) {
    this.target.x = x;
    this.target.y = y;
    if (this.spot.x < -1000) {
      this.spot.x = x;
      this.spot.y = y;
    }
    this.targetIntensity = 1;
    if (isTouch) this.touchHoldUntil = this.t + 2.5;
  }

  pointerLeave() {
    if (this.mode === 'pointer') this.targetIntensity = 0;
  }

  start() {
    if (this.running || this.mode === 'static') return;
    this.running = true;
    this.lastFrame = performance.now();
    if (this.mode === 'touch') this.targetIntensity = 1;
    const loop = (now: number) => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
      // Touch devices run at ~30fps to save battery
      if (this.mode === 'touch' && now - this.lastFrame < 31) return;
      this.lastFrame = now;
      this.frame(dt);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  destroy() {
    this.stop();
  }

  // ------------------------------------------------------------------ frame

  private frame(dt: number) {
    const { cfg } = this;
    this.t += dt * cfg.speed;

    if (this.mode === 'touch' && this.t > this.touchHoldUntil) {
      // Slow Lissajous drift
      const w = this.scene.w;
      const h = this.scene.h;
      this.target.x = w * (0.5 + 0.36 * Math.sin(this.t * 0.11));
      this.target.y = h * (0.42 + 0.22 * Math.sin(this.t * 0.17 + 1.2));
      if (this.spot.x < -1000) {
        this.spot.x = this.target.x;
        this.spot.y = this.target.y;
      }
    }

    // Eased follow (frame-rate independent lerp)
    const k = 1 - Math.pow(1 - cfg.follow, dt * 60);
    this.spot.x += (this.target.x - this.spot.x) * k;
    this.spot.y += (this.target.y - this.spot.y) * k;
    this.intensity += (this.targetIntensity - this.intensity) * (1 - Math.pow(0.94, dt * 60));
    this.emphasis += (this.targetEmphasis - this.emphasis) * (1 - Math.pow(0.95, dt * 60));

    this.update();
    this.render();
  }

  /** Influence of the spotlight at (x, y), 0..1 */
  private influence(x: number, y: number) {
    const R = this.cfg.spotlightRadius;
    const dx = x - this.spot.x;
    const dy = y - this.spot.y;
    const d2 = dx * dx + dy * dy;
    if (d2 > R * R) return 0;
    return smooth(1 - Math.sqrt(d2) / R) * this.intensity * this.cfg.reactivity * this.emphasis;
  }

  private update() {
    const { scene, t } = this;

    for (const s of scene.lines) {
      const [f1, f2, f3] = s.freqs;
      const [p1, p2, p3] = s.phases;
      const tt = t * s.drift;
      for (let i = 0; i < s.n; i++) {
        const x = s.x0 + i * s.step;
        let v = Math.sin(i * f1 + p1 + tt * 0.6) * 0.6 + Math.sin(i * f2 + p2 + tt * 1.1) * 0.3 + Math.sin(i * f3 + p3 + tt * 1.9) * 0.1;
        const baseY = s.y0 - v * s.amp;
        const f = this.influence(x, baseY);
        if (f > 0) {
          // More energy: amplify and add a fast ripple
          v = v * (1 + f * 0.9) + Math.sin(i * 0.9 + t * 7) * f * 0.35;
        }
        s.ys[i] = s.y0 - v * s.amp;
      }
    }

    for (const b of scene.bars) {
      for (let i = 0; i < b.heights.length; i++) {
        const x = b.x0 + i * (b.barW + b.gap) + b.barW / 2;
        const breathe = 0.78 + 0.22 * Math.sin(t * b.freqs[i] * 1.6 + b.phases[i]);
        let h = b.heights[i] * breathe * b.maxH;
        const f = this.influence(x, b.base - h);
        if (f > 0) h = Math.min(b.maxH * 1.15, h + f * b.maxH * 0.35);
        // Ease toward target height so nudges feel physical
        b.cur[i] += (h - b.cur[i]) * 0.18;
      }
    }

    for (const p of scene.points) {
      const x = p.ax + Math.sin(t * p.fx + p.ph) * p.rx;
      const y = p.ay + Math.cos(t * p.fy + p.ph * 1.3) * p.ry;
      const f = this.influence(x, y);
      // Drift gently toward the cursor
      p.x = x + (this.spot.x - x) * f * 0.08;
      p.y = y + (this.spot.y - y) * f * 0.08;
    }

    for (const l of scene.labels) {
      if (t > l.next) {
        l.text = fillTemplate(l.template, this.rnd);
        l.next = t + 2.5 + this.rnd() * 4;
      }
    }
  }

  // ----------------------------------------------------------------- render

  private render() {
    const { ctx, dpr, scene, cfg } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Base field
    ctx.globalAlpha = cfg.baseOpacity * (0.55 + 0.45 * this.emphasis);
    this.drawField(ctx, this.colors.fg, null, false);
    ctx.globalAlpha = 1;

    // 2. Spotlight
    const R = cfg.spotlightRadius;
    const a = this.intensity * cfg.spotlightOpacity * this.emphasis;
    if (a < 0.01) return;
    const sx = this.spot.x;
    const sy = this.spot.y;

    // Very soft accent glow under the reveal
    const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, R * 1.1);
    glow.addColorStop(0, `rgba(${this.colors.accent},${0.06 * a})`);
    glow.addColorStop(1, `rgba(${this.colors.accent},0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(sx - R * 1.1, sy - R * 1.1, R * 2.2, R * 2.2);

    const o = this.octx;
    o.setTransform(1, 0, 0, 1, 0, 0);
    o.globalCompositeOperation = 'source-over';
    o.clearRect(0, 0, this.off.width, this.off.height);
    o.setTransform(dpr, 0, 0, dpr, (R - sx) * dpr, (R - sy) * dpr);
    this.drawField(o, this.colors.accent, { x0: sx - R, y0: sy - R, x1: sx + R, y1: sy + R }, true);

    // Radial mask
    o.setTransform(dpr, 0, 0, dpr, 0, 0);
    o.globalCompositeOperation = 'destination-in';
    const mask = o.createRadialGradient(R, R, 0, R, R, R);
    mask.addColorStop(0, 'rgba(0,0,0,1)');
    mask.addColorStop(0.45, 'rgba(0,0,0,0.85)');
    mask.addColorStop(1, 'rgba(0,0,0,0)');
    o.fillStyle = mask;
    o.fillRect(0, 0, R * 2, R * 2);
    o.globalCompositeOperation = 'source-over';

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = a;
    ctx.drawImage(this.off, Math.round((sx - R) * dpr), Math.round((sy - R) * dpr));
    ctx.globalAlpha = 1;
  }

  private drawField(c: CanvasRenderingContext2D, rgb: string, box: { x0: number; y0: number; x1: number; y1: number } | null, lit: boolean) {
    const { scene } = this;
    const inX = (x0: number, x1: number) => !box || (x1 >= box.x0 && x0 <= box.x1);
    const inY = (y0: number, y1: number) => !box || (y1 >= box.y0 && y0 <= box.y1);
    const solid = `rgb(${rgb})`;

    // Grid
    c.strokeStyle = lit ? `rgba(${rgb},0.22)` : `rgba(${rgb},0.5)`;
    c.lineWidth = 1;
    c.beginPath();
    for (const x of scene.gridX) {
      if (!inX(x, x)) continue;
      c.moveTo(x, box ? box.y0 : 0);
      c.lineTo(x, box ? box.y1 : scene.h);
    }
    for (const y of scene.gridY) {
      if (!inY(y, y)) continue;
      c.moveTo(box ? box.x0 : 0, y);
      c.lineTo(box ? box.x1 : scene.w, y);
    }
    c.stroke();

    // Grid tick crosses at intersections inside the spotlight
    if (lit && box) {
      c.fillStyle = `rgba(${rgb},0.6)`;
      for (const x of scene.gridX) {
        if (!inX(x, x)) continue;
        for (const y of scene.gridY) {
          if (!inY(y, y)) continue;
          c.fillRect(x - 2, y - 0.5, 4, 1);
          c.fillRect(x - 0.5, y - 2, 1, 4);
        }
      }
    }

    // Lines
    c.lineJoin = 'round';
    c.lineCap = 'round';
    for (const s of scene.lines) {
      if (!inX(s.x0, s.x0 + s.w) || !inY(s.y0 - s.amp * 2, s.y0 + s.amp * 2)) continue;
      c.strokeStyle = solid;
      c.lineWidth = lit ? 1.5 : 1;
      c.setLineDash(s.dashed ? [3, 4] : []);
      // Visible index range (whole line for the base pass)
      let a = 0;
      let b = s.n - 1;
      if (box) {
        a = Math.max(0, Math.floor((box.x0 - s.x0) / s.step) - 1);
        b = Math.min(s.n - 1, Math.ceil((box.x1 - s.x0) / s.step) + 1);
        if (b <= a) continue;
      }
      c.beginPath();
      c.moveTo(s.x0 + a * s.step, s.ys[a]);
      for (let i = a + 1; i <= b; i++) c.lineTo(s.x0 + i * s.step, s.ys[i]);
      c.stroke();
      // End marker
      const lx = s.x0 + (s.n - 1) * s.step;
      if (!s.dashed && (!box || (lx > box.x0 && lx < box.x1))) {
        c.fillStyle = solid;
        c.beginPath();
        c.arc(lx, s.ys[s.n - 1], lit ? 2.5 : 1.75, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.setLineDash([]);

    // Bars
    c.fillStyle = solid;
    for (const b of scene.bars) {
      const span = b.heights.length * (b.barW + b.gap);
      if (!inX(b.x0, b.x0 + span) || !inY(b.base - b.maxH * 1.2, b.base)) continue;
      for (let i = 0; i < b.cur.length; i++) {
        const x = b.x0 + i * (b.barW + b.gap);
        if (box && (x + b.barW < box.x0 || x > box.x1)) continue;
        const h = b.cur[i];
        c.fillRect(x, b.base - h, b.barW, h);
      }
      c.fillRect(b.x0, b.base + 2, span - b.gap, 1);
    }

    // Points
    for (const p of scene.points) {
      if (box && (p.x < box.x0 || p.x > box.x1 || p.y < box.y0 || p.y > box.y1)) continue;
      c.beginPath();
      c.arc(p.x, p.y, lit ? p.r + 0.5 : p.r, 0, Math.PI * 2);
      c.fill();
    }

    // Constellation: connect nearby points inside the spotlight
    if (lit && box) {
      const R = this.cfg.spotlightRadius;
      const near: { x: number; y: number }[] = [];
      for (const p of scene.points) {
        const dx = p.x - this.spot.x;
        const dy = p.y - this.spot.y;
        if (dx * dx + dy * dy < R * R * 0.75) near.push(p);
      }
      const maxD = 130;
      c.lineWidth = 0.75;
      for (let i = 0; i < near.length; i++) {
        for (let j = i + 1; j < near.length; j++) {
          const dx = near[i].x - near[j].x;
          const dy = near[i].y - near[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d > maxD) continue;
          c.strokeStyle = `rgba(${rgb},${(1 - d / maxD) * 0.7})`;
          c.beginPath();
          c.moveTo(near[i].x, near[i].y);
          c.lineTo(near[j].x, near[j].y);
          c.stroke();
        }
      }
    }

    // Labels
    c.font = `500 10px ${this.colors.font}`;
    c.textBaseline = 'alphabetic';
    c.fillStyle = solid;
    for (const l of scene.labels) {
      if (box && (l.x > box.x1 || l.x + 80 < box.x0 || l.y < box.y0 || l.y - 10 > box.y1)) continue;
      c.fillText(l.text, l.x, l.y);
    }
  }

  /** Reduced motion: one faint frame, no spotlight, no animation. */
  drawStatic() {
    this.intensity = 0;
    this.update();
    this.render();
  }
}
