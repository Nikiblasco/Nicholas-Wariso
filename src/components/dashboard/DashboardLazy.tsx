'use client';

import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { useInViewOnce } from '@/lib/hooks';

function Skeleton({ label }: { label: string }) {
  return (
    <div className="flex aspect-[16/11] items-center justify-center rounded-xl border border-line-strong bg-[rgba(17,17,19,0.6)] sm:aspect-[16/8]">
      <p className="label-mono text-muted">{label}</p>
    </div>
  );
}

const RevenueDashboard = dynamic(() => import('./RevenueDashboard'), {
  ssr: false,
  loading: () => null,
});

/** Loads the dashboard code only when it's about to scroll into view. */
export function DashboardLazy() {
  const t = useTranslations('dashboard');
  const [ref, near] = useInViewOnce<HTMLDivElement>('600px 0px 600px 0px');
  return (
    <div ref={ref} className="min-h-[520px]">
      {near ? <RevenueDashboard /> : <Skeleton label={t('loading')} />}
    </div>
  );
}
