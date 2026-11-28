import type { ReactNode } from 'react';

/**
 * Route transition: each new page fades and lifts in.
 * Pure CSS (no JS needed), so the first paint is never held back by hydration.
 */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
