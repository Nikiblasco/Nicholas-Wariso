'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { niceMax, resample, type Day } from './data';

const SAMPLES = 90;
const H = 240;
const PAD = { top: 16, right: 12, bottom: 28, left: 52 };
const ease = (t: number) => 1 - Math.pow(1 - t, 4);

type Props = {
  days: Day[];
  formatMoney: (n: number, compact?: boolean) => string;
  formatDate: (d: Date) => string;
  reduced: boolean;
  label: string;
  formatDetail: (d: Day) => string;
};

/** Revenue over time. Morphs smoothly between ranges, with a crosshair tooltip. */
export function LineChart({ days, formatMoney, formatDate, reduced, label, formatDetail }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [hover, setHover] = useState<number | null>(null);

  const targetVals = useMemo(() => resample(days.map((d) => d.revenue), SAMPLES), [days]);
  const targetMax = useMemo(() => niceMax(Math.max(...days.map((d) => d.revenue)) * 1.08), [days]);

  const [vals, setVals] = useState(targetVals);
  const [yMax, setYMax] = useState(targetMax);
  const from = useRef({ vals: targetVals, yMax: targetMax });
  const cur = useRef({ vals: targetVals, yMax: targetMax });

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Animate between ranges
  useEffect(() => {
    if (reduced) {
      setVals(targetVals);
      setYMax(targetMax);
      from.current = { vals: targetVals, yMax: targetMax };
      return;
    }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const t = ease(Math.min(1, (now - start) / 750));
      const v = targetVals.map((x, i) => a.vals[i] + (x - a.vals[i]) * t);
      const m = a.yMax + (targetMax - a.yMax) * t;
      cur.current = { vals: v, yMax: m };
      setVals(v);
      setYMax(m);
      if (t < 1) raf = requestAnimationFrame(tick);
      else from.current = { vals: targetVals, yMax: targetMax };
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      // If interrupted, continue from wherever we are
      from.current = cur.current;
    };
  }, [targetVals, targetMax, reduced]);

  const iw = width - PAD.left - PAD.right;
  const ih = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (i / (SAMPLES - 1)) * iw;
  const y = (v: number) => PAD.top + ih - (v / yMax) * ih;

  const path = vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
  const area = `${path}L${x(SAMPLES - 1)},${PAD.top + ih}L${x(0)},${PAD.top + ih}Z`;
  const ticks = [0, 0.5, 1].map((f) => f * targetMax);

  // Hover maps to a real day, not a resampled point
  const dayX = (i: number) => PAD.left + (days.length === 1 ? 0 : (i / (days.length - 1)) * iw);
  const hoverDay = hover !== null ? days[hover] : null;

  function onMove(e: React.PointerEvent<SVGRectElement>) {
    const r = (e.currentTarget as SVGRectElement).getBoundingClientRect();
    const px = e.clientX - r.left;
    const i = Math.round((px / r.width) * (days.length - 1));
    setHover(Math.max(0, Math.min(days.length - 1, i)));
  }

  return (
    <div ref={wrap} className="relative">
      <svg width={width} height={H} viewBox={`0 0 ${width} ${H}`} role="img" aria-label={label} className="block max-w-full overflow-visible">
        <defs>
          <linearGradient id="rev-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((tv) => (
          <g key={tv}>
            <line x1={PAD.left} x2={width - PAD.right} y1={y(tv) + 0.5} y2={y(tv) + 0.5} stroke="var(--line)" strokeDasharray={tv === 0 ? undefined : '2 4'} />
            <text x={PAD.left - 10} y={y(tv) + 3} textAnchor="end" fontSize="10" fill="var(--muted)" fontFamily="var(--font-mono)">
              {formatMoney(tv, true)}
            </text>
          </g>
        ))}
        {[0, Math.floor((days.length - 1) / 2), days.length - 1].map((i, k) => (
          <text
            key={k}
            x={dayX(i)}
            y={H - 8}
            textAnchor={k === 0 ? 'start' : k === 2 ? 'end' : 'middle'}
            fontSize="10"
            fill="var(--muted)"
            fontFamily="var(--font-mono)"
          >
            {formatDate(days[i].date)}
          </text>
        ))}
        <path d={area} fill="url(#rev-area)" />
        <path d={path} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

        {hoverDay && hover !== null && (
          <g pointerEvents="none">
            <line x1={dayX(hover)} x2={dayX(hover)} y1={PAD.top} y2={PAD.top + ih} stroke="var(--line-strong)" />
            <circle cx={dayX(hover)} cy={y(hoverDay.revenue)} r="4.5" fill="var(--accent)" stroke="var(--bg)" strokeWidth="2" />
          </g>
        )}
        <rect
          x={PAD.left}
          y={PAD.top}
          width={iw}
          height={ih}
          fill="transparent"
          onPointerMove={onMove}
          onPointerDown={onMove}
          onPointerLeave={() => setHover(null)}
        />
      </svg>

      {hoverDay && hover !== null && (
        <div
          className="pointer-events-none absolute top-2 z-10 min-w-[9rem] rounded-md border border-line-strong bg-bg/95 px-3 py-2 shadow-lg backdrop-blur"
          style={{
            left: Math.min(width - 160, Math.max(0, dayX(hover) + 12)),
          }}
        >
          <p className="label-mono text-muted">{formatDate(hoverDay.date)}</p>
          <p className="mt-1 text-sm font-medium text-fg" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {formatMoney(hoverDay.revenue)}
          </p>
          <p className="text-xs text-muted">
            {formatDetail(hoverDay)}
          </p>
        </div>
      )}
    </div>
  );
}
