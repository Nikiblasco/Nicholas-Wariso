'use client';

import { scrollToTarget } from './SmoothScroll';

export function BackToTop({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        scrollToTarget(0);
        document.getElementById('main')?.focus({ preventScroll: true });
      }}
      className="label-mono group inline-flex items-center gap-2 text-muted transition-colors hover:text-fg"
    >
      {label}
      <span aria-hidden="true" className="inline-block transition-transform duration-500 ease-out-expo group-hover:-translate-y-1">
        ↑
      </span>
    </button>
  );
}
