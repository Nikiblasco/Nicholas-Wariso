'use client';

import { useEffect, useRef, useState } from 'react';
import { useInViewOnce, usePrefersReducedMotion } from '@/lib/hooks';

type Props = {
  value: number;
  format?: (n: number) => string;
  duration?: number;
  className?: string;
};

const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

/**
 * Counts up to `value` when scrolled into view. When `value` changes later,
 * it animates from the current number to the new one.
 */
export function CountUp({ value, format = (n) => Math.round(n).toLocaleString(), duration = 1200, className }: Props) {
  const [ref, inView] = useInViewOnce<HTMLSpanElement>('0px 0px -5% 0px');
  const reduced = usePrefersReducedMotion();
  const [display, setDisplay] = useState(0);
  const current = useRef(0);

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      current.current = value;
      setDisplay(value);
      return;
    }
    const from = current.current;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const v = from + (value - from) * easeOutExpo(t);
      current.current = v;
      setDisplay(v);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, reduced, duration]);

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {/* Screen readers get the final value, not every frame */}
      <span aria-hidden="true">{format(display)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}
