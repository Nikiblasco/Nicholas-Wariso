'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';

/** Click to copy the address, with a short "Copied" confirmation announced to screen readers. */
export function CopyEmail({
  email,
  copyLabel,
  copiedLabel,
  className,
  children,
}: {
  email: string;
  copyLabel: string;
  copiedLabel: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button type="button" onClick={copy} data-cursor={copied ? copiedLabel : copyLabel} className={cn('group relative text-left', className)}>
      {children ?? email}
      <span
        className={cn(
          'label-mono ml-3 inline-flex translate-y-[-0.2em] items-center gap-1.5 align-middle transition-colors duration-300',
          copied ? 'text-accent' : 'text-muted group-hover:text-fg',
        )}
      >
        <span aria-hidden="true" className={cn('h-1.5 w-1.5 rounded-full transition-colors', copied ? 'bg-accent' : 'bg-faint')} />
        {copied ? copiedLabel : copyLabel}
      </span>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? copiedLabel : ''}
      </span>
    </button>
  );
}
