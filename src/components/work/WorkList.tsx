'use client';

import { useEffect, useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useFinePointer, usePrefersReducedMotion } from '@/lib/hooks';
import { cn } from '@/lib/cn';
import { PreviewArt } from './PreviewArt';

export type WorkRow = {
  slug: string;
  name: string;
  category: string;
  year: string;
  previewLines: string[];
  image?: string;
  inDevelopment?: boolean;
};

/**
 * Row list of projects. On desktop, a preview frame follows the cursor and
 * crossfades between projects. On touch, rows are plain links.
 */
export function WorkList({ rows, labels }: { rows: WorkRow[]; labels: { project: string; category: string; year: string; view: string; inDevelopment: string } }) {
  const [active, setActive] = useState<number | null>(null);
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const preview = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const showPreview = fine;

  useEffect(() => {
    if (!showPreview) return;
    const el = preview.current;
    const list = listRef.current;
    if (!el || !list) return;
    const target = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    let raf = 0;
    let first = true;
    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (first || reduced) {
        pos.x = target.x;
        pos.y = target.y;
        first = false;
      }
    };
    const loop = () => {
      pos.x += (target.x - pos.x) * (reduced ? 1 : 0.14);
      pos.y += (target.y - pos.y) * (reduced ? 1 : 0.14);
      const tilt = reduced ? 0 : Math.max(-6, Math.min(6, (target.x - pos.x) * 0.05));
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) rotate(${tilt}deg)`;
      raf = requestAnimationFrame(loop);
    };
    list.addEventListener('pointermove', onMove);
    raf = requestAnimationFrame(loop);
    return () => {
      list.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [showPreview, reduced]);

  return (
    <div className="relative">
      <div className="label-mono hidden grid-cols-12 gap-8 border-b border-line pb-4 text-faint md:grid" aria-hidden="true">
        <span className="col-span-1">#</span>
        <span className="col-span-6">{labels.project}</span>
        <span className="col-span-3">{labels.category}</span>
        <span className="col-span-2 text-right">{labels.year}</span>
      </div>

      <ul ref={listRef} onPointerLeave={() => setActive(null)}>
        {rows.map((row, i) => (
          <li key={row.slug} className="border-b border-line">
            <Link
              href={`/work/${row.slug}`}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(null)}
              data-cursor={labels.view}
              className={cn(
                'group grid grid-cols-12 items-baseline gap-x-4 gap-y-1 py-6 transition-colors duration-500 md:gap-8 md:py-9',
                active !== null && active !== i ? 'text-faint' : 'text-fg',
              )}
            >
              <span className="label-mono col-span-2 text-faint md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
              <span className="col-span-10 font-display text-[clamp(2rem,4.6vw,4rem)] leading-[1] tracking-[-0.025em] transition-transform duration-700 ease-out-expo md:col-span-6 md:group-hover:translate-x-3">
                {row.name}
                {row.inDevelopment && (
                  <span className="label-mono ml-3 inline-flex translate-y-[-0.35em] items-center gap-1.5 rounded-full border border-accent/40 px-2.5 py-1 align-middle text-[0.65rem] text-accent md:ml-4">
                    <span aria-hidden="true" className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-accent" />
                    {labels.inDevelopment}
                  </span>
                )}
              </span>
              <span className="col-span-10 col-start-3 text-sm text-muted md:col-span-3 md:col-start-auto md:text-base">{row.category}</span>
              <span className="label-mono col-span-12 hidden items-center justify-end gap-3 text-muted md:col-span-2 md:flex">
                {row.year}
                <span aria-hidden="true" className="inline-block -translate-x-2 text-accent opacity-0 transition-all duration-500 ease-out-expo group-hover:translate-x-0 group-hover:opacity-100">
                  ↗
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {showPreview && (
        <div
          ref={preview}
          aria-hidden="true"
          className={cn(
            'pointer-events-none fixed left-0 top-0 z-30 aspect-[16/10] w-[min(26vw,380px)] overflow-hidden rounded-lg border border-line-strong shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] transition-[opacity,scale] duration-500 ease-out-expo',
            active === null ? 'scale-90 opacity-0' : 'scale-100 opacity-100',
          )}
        >
          {rows.map((row, i) => (
            <div key={row.slug} className={cn('absolute inset-0 transition-opacity duration-500', active === i ? 'opacity-100' : 'opacity-0')}>
              {row.image ? (
                // Real screenshot: plain img is fine here, it's decorative and hidden until hover
                // eslint-disable-next-line @next/next/no-img-element
                <img src={row.image} alt="" loading="lazy" className="h-full w-full object-cover" />
              ) : (
                <PreviewArt slug={row.slug} lines={row.previewLines} />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
