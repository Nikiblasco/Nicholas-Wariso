import { mulberry32 } from '@/components/living-data/scene';

/**
 * Placeholder artwork for a project: a small abstract interface drawn in SVG.
 * Deterministic per slug, so it never shifts between renders. Replaced by real media when available.
 */
export function PreviewArt({ slug, lines, frame = 'browser' }: { slug: string; lines: string[]; frame?: 'browser' | 'phone' }) {
  let seed = 0;
  for (const ch of slug) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = mulberry32(seed);

  const W = frame === 'phone' ? 180 : 320;
  const H = frame === 'phone' ? 360 : 200;
  const n = 18;
  const pts: string[] = [];
  let v = 0.5;
  for (let i = 0; i < n; i++) {
    v = Math.min(0.92, Math.max(0.12, v + (rnd() - 0.45) * 0.22));
    pts.push(`${(16 + (i / (n - 1)) * (W - 32)).toFixed(1)},${(H * 0.42 + (1 - v) * H * 0.3).toFixed(1)}`);
  }
  const bars = Array.from({ length: 8 }, () => 0.25 + rnd() * 0.75);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" aria-hidden="true">
      <rect width={W} height={H} fill="var(--bg-raised)" />
      {/* faint grid */}
      {Array.from({ length: 6 }, (_, i) => (
        <line key={i} x1={0} x2={W} y1={(H / 6) * i + 0.5} y2={(H / 6) * i + 0.5} stroke="var(--line)" />
      ))}
      <text x={16} y={26} fill="var(--fg)" fontFamily="var(--font-mono)" fontSize="9" opacity="0.9">
        {lines[0]}
      </text>
      <text x={W - 16} y={26} fill="var(--accent)" fontFamily="var(--font-mono)" fontSize="9" textAnchor="end">
        {lines[3]}
      </text>
      <polyline points={pts.join(' ')} fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      <polygon points={`16,${H * 0.75} ${pts.join(' ')} ${W - 16},${H * 0.75}`} fill="var(--accent)" opacity="0.08" />
      {bars.map((b, i) => {
        const bw = (W - 32) / bars.length - 6;
        const bh = b * H * 0.16;
        return <rect key={i} x={16 + i * (bw + 6)} y={H - 18 - bh} width={bw} height={bh} rx={1.5} fill="var(--fg)" opacity={0.18} />;
      })}
      <text x={16} y={H * 0.36} fill="var(--muted)" fontFamily="var(--font-mono)" fontSize="8">
        {lines[1]}
      </text>
      <text x={W - 16} y={H * 0.36} fill="var(--muted)" fontFamily="var(--font-mono)" fontSize="8" textAnchor="end">
        {lines[2]}
      </text>
    </svg>
  );
}
