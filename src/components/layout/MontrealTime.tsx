'use client';

import { useEffect, useState } from 'react';
import { site } from '@/lib/site';

function format(locale: string) {
  return new Intl.DateTimeFormat(locale === 'fr' ? 'fr-CA' : 'en-CA', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: site.timeZone,
  }).format(new Date());
}

/** Live local time in Montréal. Renders a stable placeholder on the server to avoid hydration mismatch. */
export function MontrealTime({ locale, className }: { locale: string; className?: string }) {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    setTime(format(locale));
    const id = setInterval(() => setTime(format(locale)), 15_000);
    return () => clearInterval(id);
  }, [locale]);
  return (
    <time className={className} suppressHydrationWarning style={{ fontVariantNumeric: 'tabular-nums' }}>
      {time ?? '--:--'}
    </time>
  );
}
