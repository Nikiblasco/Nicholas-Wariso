import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Clean browser or phone frame around media. Aspect ratios are fixed so nothing shifts while loading. */
export function DeviceFrame({ frame, children, className, url }: { frame: 'browser' | 'phone'; children: ReactNode; className?: string; url?: string }) {
  if (frame === 'phone') {
    return (
      <div className={cn('mx-auto w-full max-w-[300px] rounded-[2.25rem] border border-line-strong bg-raised p-2', className)}>
        <div className="relative aspect-[9/19.5] overflow-hidden rounded-[1.75rem] bg-bg">
          <div aria-hidden="true" className="absolute left-1/2 top-2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-bg" />
          {children}
        </div>
      </div>
    );
  }
  return (
    <div className={cn('overflow-hidden rounded-xl border border-line-strong bg-raised', className)}>
      <div className="flex h-9 items-center gap-3 border-b border-line px-4">
        <span aria-hidden="true" className="flex gap-1.5">
          <span className="h-2 w-2 rounded-full bg-line-strong" />
          <span className="h-2 w-2 rounded-full bg-line-strong" />
          <span className="h-2 w-2 rounded-full bg-line-strong" />
        </span>
        {url && <span className="label-mono truncate normal-case text-muted">{url}</span>}
      </div>
      <div className="relative aspect-[16/10]">{children}</div>
    </div>
  );
}
