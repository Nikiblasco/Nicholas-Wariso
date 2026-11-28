'use client';

import { useEffect, useRef } from 'react';

/** Muted looping screen recording that only plays while visible. */
export function InViewVideo({ src, poster, label }: { src: string; poster?: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return; // poster only; controls remain available
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (v.preload === 'none') v.preload = 'auto';
          v.play().catch(() => {});
        } else v.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);
  const webm = src.replace(/\.mp4$/, '.webm');
  return (
    <video ref={ref} muted loop playsInline preload="none" poster={poster} aria-label={label} className="absolute inset-0 h-full w-full object-cover">
      {webm !== src && <source src={webm} type="video/webm" />}
      <source src={src} type="video/mp4" />
    </video>
  );
}
