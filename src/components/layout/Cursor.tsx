'use client';

import { useEffect, useRef } from 'react';

/**
 * Desktop-only cursor: a small dot that tracks exactly, and a ring that follows with lerp.
 * The ring grows over links and buttons, and shows a label over elements with [data-cursor="..."].
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;

    const html = document.documentElement;
    html.classList.add('has-cursor');
    const target = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let scale = 1;
    let targetScale = 1;
    let visible = false;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!visible) {
        visible = true;
        pos.x = target.x;
        pos.y = target.y;
        dot.current!.style.opacity = '1';
        ring.current!.style.opacity = '1';
      }
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('a, button, [data-cursor], select, label');
      const text = el?.dataset.cursor ?? '';
      targetScale = text ? 2.6 : el ? 1.8 : 1;
      if (label.current && label.current.textContent !== text) label.current.textContent = text;
      ring.current!.dataset.label = text ? 'true' : 'false';
    };
    const onLeave = () => {
      visible = false;
      dot.current!.style.opacity = '0';
      ring.current!.style.opacity = '0';
    };
    const loop = () => {
      pos.x += (target.x - pos.x) * 0.18;
      pos.y += (target.y - pos.y) * 0.18;
      scale += (targetScale - scale) * 0.15;
      if (label.current) {
        label.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
        label.current.style.opacity = targetScale > 2.5 && scale > 2.2 ? '1' : '0';
      }
      dot.current!.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) translate(-50%, -50%)`;
      ring.current!.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) scale(${scale})`;
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(loop);
    return () => {
      html.classList.remove('has-cursor');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] hidden [@media(hover:hover)_and_(pointer:fine)]:block">
      <div
        ref={ring}
        data-label="false"
        className="group absolute left-0 top-0 flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(var(--fg-rgb),0.35)] opacity-0 transition-[opacity,background-color,border-color] duration-300 will-change-transform data-[label=true]:border-transparent data-[label=true]:bg-accent"
      >
      </div>
      <span
        ref={label}
        className="absolute left-0 top-0 whitespace-nowrap font-mono text-[11px] font-medium uppercase tracking-wider text-accent-ink opacity-0 transition-opacity duration-300 will-change-transform"
      />
      <div ref={dot} className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-accent opacity-0 will-change-transform" />
    </div>
  );
}
