'use client';

import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { useInViewOnce } from '@/lib/hooks';

const NikiDemo = dynamic(() => import('./NikiDemo'), { ssr: false, loading: () => null });

/** Loads the calculator demo only when it's about to scroll into view. */
export function NikiDemoLazy() {
  const t = useTranslations('niki');
  const [ref, near] = useInViewOnce<HTMLDivElement>('600px 0px 600px 0px');
  return (
    <div ref={ref} className="min-h-[640px] w-full min-w-0">
      {near ? (
        <NikiDemo />
      ) : (
        <div className="flex h-[640px] items-center justify-center rounded-[28px] border border-line-strong bg-[#07060f]">
          <p className="label-mono text-muted">{t('loading')}</p>
        </div>
      )}
    </div>
  );
}
