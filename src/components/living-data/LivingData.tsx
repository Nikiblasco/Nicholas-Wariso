'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import type { LivingDataConfig } from './config';
import { LivingDataEngine } from './engine';

/**
 * Cursor-reactive "living data" background.
 * One fixed canvas behind the whole site. Full strength while an element with
 * [data-living-hero] is on screen, calmer everywhere else.
 *
 * Tune it with the `config` prop; see ./config.ts for every option.
 */
export function LivingData({ config = {} }: { config?: Partial<LivingDataConfig> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const engine = useRef<LivingDataEngine | null>(null);
  const pathname = usePathname();
  const configKey = JSON.stringify(config);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const mode = reduced ? 'static' : fine ? 'pointer' : 'touch';

    let eng: LivingDataEngine | null = null;
    let disposed = false;
    const cleanups: Array<() => void> = [];

    const init = () => {
      if (disposed) return;
      eng = new LivingDataEngine(canvas, JSON.parse(configKey), mode);
      engine.current = eng;
      eng.setEmphasis(!!document.querySelector('[data-living-hero]'));
      canvas.style.opacity = '1';

      let resizeTimer = 0;
      const onResize = () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => eng?.resize(), 120);
      };
      window.addEventListener('resize', onResize);
      cleanups.push(() => window.removeEventListener('resize', onResize));

      if (mode !== 'static') {
        const onMove = (e: PointerEvent) => eng?.pointer(e.clientX, e.clientY, e.pointerType === 'touch');
        const onLeave = () => eng?.pointerLeave();
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('pointerdown', onMove, { passive: true });
        document.documentElement.addEventListener('pointerleave', onLeave);
        cleanups.push(() => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerdown', onMove);
          document.documentElement.removeEventListener('pointerleave', onLeave);
        });

        // Pause when the tab is hidden
        const onVis = () => (document.hidden ? eng?.stop() : eng?.start());
        document.addEventListener('visibilitychange', onVis);
        cleanups.push(() => document.removeEventListener('visibilitychange', onVis));
        if (!document.hidden) eng.start();
      }
    };

    // Start after the page has settled, so it never competes with first paint
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(init, { timeout: 600 });
    else window.setTimeout(init, 200);

    return () => {
      disposed = true;
      cleanups.forEach((fn) => fn());
      eng?.destroy();
      engine.current = null;
    };
  }, [configKey]);

  // Full strength while the hero is visible, calmer elsewhere
  useEffect(() => {
    let io: IntersectionObserver | null = null;
    const id = window.setTimeout(() => {
      const hero = document.querySelector('[data-living-hero]');
      if (!hero) {
        engine.current?.setEmphasis(false);
        return;
      }
      io = new IntersectionObserver(([e]) => engine.current?.setEmphasis(e.intersectionRatio > 0.25), {
        threshold: [0, 0.25, 0.5],
      });
      io.observe(hero);
    }, 700);
    return () => {
      window.clearTimeout(id);
      io?.disconnect();
    };
  }, [pathname]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-0 transition-opacity duration-[1.2s]"
    />
  );
}
