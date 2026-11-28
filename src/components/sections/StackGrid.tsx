'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

export type Tool = { name: string; kind: string; color: string };

/**
 * Tool grid with a cursor spotlight. Every tile tracks the pointer, so the
 * outline glow in each tool's own color bleeds across neighbouring tiles as
 * you move, and the tile under the cursor lifts and fills with its color.
 */
export function StackGrid({ tools }: { tools: Tool[] }) {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = ref.current;
    if (!list) return;
    const tiles = Array.from(list.querySelectorAll<HTMLElement>('[data-tile]'));
    let raf = 0;
    let x = 0;
    let y = 0;

    const paint = () => {
      raf = 0;
      for (const el of tiles) {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${x - r.left}px`);
        el.style.setProperty('--my', `${y - r.top}px`);
      }
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const onLeave = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      for (const el of tiles) {
        el.style.removeProperty('--mx');
        el.style.removeProperty('--my');
      }
    };

    list.addEventListener('pointermove', onMove);
    list.addEventListener('pointerleave', onLeave);
    return () => {
      list.removeEventListener('pointermove', onMove);
      list.removeEventListener('pointerleave', onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <ul ref={ref} className="stack-grid grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {tools.map((tool, i) => (
        <li key={tool.name} data-tile tabIndex={0} className="stack-tile" style={{ '--tool': tool.color } as CSSProperties}>
          <div className="relative z-10 flex h-full flex-col justify-between gap-10 p-5 md:p-7">
            <div className="flex items-center justify-between">
              <span className="label-mono text-faint">{String(i + 1).padStart(2, '0')}</span>
              <span aria-hidden="true" className="stack-dot" />
            </div>
            <div>
              <p className="stack-name font-display text-[clamp(1.5rem,2.6vw,2.25rem)] leading-none tracking-[-0.02em]">{tool.name}</p>
              <p className="label-mono mt-3 text-muted">{tool.kind}</p>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
