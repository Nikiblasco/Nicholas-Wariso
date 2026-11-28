'use client';

import { createElement, useEffect, useLayoutEffect, useRef, useState, type ElementType, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function useRevealed<T extends HTMLElement>(margin = '0px 0px -12% 0px') {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.revealed = 'true';
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return ref;
}

/**
 * Headline revealed line by line on scroll.
 * Lines are measured from the real layout, so it works at any width and in both languages.
 */
export function RevealText({
  text,
  as = 'h2',
  className,
  id,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  id?: string;
}) {
  const ref = useRevealed<HTMLElement>();
  const measureRef = useRef<HTMLSpanElement>(null);
  const [lines, setLines] = useState<string[] | null>(null);
  const words = text.split(' ');

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let lastWidth = -1;

    const measure = () => {
      const box = measureRef.current;
      if (!box) return;
      const spans = Array.from(box.children) as HTMLElement[];
      const grouped: string[][] = [];
      let top = Number.NaN;
      spans.forEach((s, i) => {
        if (s.offsetTop !== top) {
          grouped.push([]);
          top = s.offsetTop;
        }
        grouped[grouped.length - 1].push(words[i]);
      });
      setLines(grouped.map((g) => g.join(' ')));
    };

    measure();
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      if (w === lastWidth) return;
      lastWidth = w;
      measure();
    });
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return createElement(
    as,
    { ref, id, className: cn('relative', className) },
    <>
      {/* Accessible text, always complete */}
      <span className="sr-only">{text}</span>
      {/* Invisible measuring copy, same width and font */}
      <span ref={measureRef} aria-hidden="true" className="pointer-events-none invisible absolute inset-x-0 top-0">
        {words.map((w, i) => (
          <span key={i} className="inline">
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </span>
      <span aria-hidden="true" className={cn('block', !lines && 'reveal-pending')}>
        {(lines ?? [text]).map((line, i) => (
          <span key={i} className="reveal-line" style={{ ['--i' as string]: i }}>
            <span>{line}</span>
          </span>
        ))}
      </span>
    </>,
  );
}

/** Fades and lifts its children in when scrolled into view. */
export function Reveal({
  children,
  delay = 0,
  className,
  as = 'div',
  immediate = false,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: ElementType;
  /** Above the fold: animate with CSS on first paint instead of waiting for JS */
  immediate?: boolean;
}) {
  const ref = useRevealed<HTMLElement>();
  if (immediate) {
    return createElement(as, { className: cn('fade-up', className), style: { ['--d' as string]: `${delay}s` } }, children);
  }
  return createElement(
    as,
    { ref, className: cn('reveal-fade', className), style: { ['--d' as string]: `${delay}s` } },
    children,
  );
}
