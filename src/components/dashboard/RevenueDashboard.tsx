'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CountUp } from '@/components/motion/CountUp';
import { usePrefersReducedMotion } from '@/lib/hooks';
import { cn } from '@/lib/cn';
import { generateDays, rangeData, type Day } from './data';
import { LineChart } from './LineChart';

const RANGES = [7, 30, 90] as const;
type Range = (typeof RANGES)[number];

/**
 * Interactive mini revenue dashboard with MOCK data.
 * Clearly labelled as demo data. Never connected to real client data.
 */
export default function RevenueDashboard() {
  const t = useTranslations('dashboard');
  const locale = useLocale();
  const reduced = usePrefersReducedMotion();
  const [range, setRange] = useState<Range>(30);
  const [hoverRoom, setHoverRoom] = useState<string | null>(null);

  const all = useMemo(() => generateDays(180), []);
  const data = useMemo(() => rangeData(all, range), [all, range]);
  const intl = locale === 'fr' ? 'fr-CA' : 'en-CA';

  const fmt = useMemo(() => {
    const money = new Intl.NumberFormat(intl, { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 });
    const moneyCompact = new Intl.NumberFormat(intl, { style: 'currency', currency: 'CAD', notation: 'compact', maximumFractionDigits: 1 });
    const num = new Intl.NumberFormat(intl, { maximumFractionDigits: 0 });
    const pct = new Intl.NumberFormat(intl, { style: 'percent', maximumFractionDigits: 1 });
    const date = new Intl.DateTimeFormat(intl, { month: 'short', day: 'numeric' });
    return {
      money: (n: number, compact = false) => (compact ? moneyCompact : money).format(n),
      num: (n: number) => num.format(n),
      pct: (n: number) => pct.format(n),
      date: (d: Date) => date.format(d),
    };
  }, [intl]);

  const kpis = [
    { key: 'revenue', label: t('kpiRevenue'), value: data.now.revenue, format: (n: number) => fmt.money(n), delta: data.deltas.revenue, points: false },
    { key: 'occupancy', label: t('kpiOccupancy'), value: data.now.occupancy * 100, format: (n: number) => `${n.toFixed(1)}%`, delta: data.deltas.occupancy, points: true },
    { key: 'adr', label: t('kpiAdr'), value: data.now.adr, format: (n: number) => fmt.money(n), delta: data.deltas.adr, points: false },
    { key: 'bookings', label: t('kpiBookings'), value: data.now.bookings, format: (n: number) => fmt.num(n), delta: data.deltas.bookings, points: false },
  ];

  const maxRoom = Math.max(...data.byRoom.map((r) => r.revenue));
  const totalRoom = data.byRoom.reduce((s, r) => s + r.revenue, 0);

  return (
    <div className="overflow-hidden rounded-xl border border-line-strong bg-[rgba(17,17,19,0.88)] backdrop-blur-sm">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-5 py-4 md:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm font-medium text-fg">{t('title')}</p>
          <span className="label-mono rounded-full border border-accent/40 px-2.5 py-1 text-accent">{t('badge')}</span>
          <span className="label-mono hidden text-faint sm:inline">{t('property')}</span>
        </div>
        <div role="group" aria-label={t('rangeLabel')} className="flex rounded-full border border-line p-0.5">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={range === r}
              onClick={() => setRange(r)}
              className={cn(
                'label-mono rounded-full px-3 py-1.5 transition-colors duration-300',
                range === r ? 'bg-fg text-bg' : 'text-muted hover:text-fg',
              )}
            >
              {t(`ranges.${r}`)}
            </button>
          ))}
        </div>
      </div>

      {/* KPI tiles */}
      <dl className="grid grid-cols-2 border-b border-line lg:grid-cols-4">
        {kpis.map((k, i) => {
          const up = k.delta >= 0;
          const deltaText = k.points ? `${(k.delta * 100).toFixed(1)} ${t('pts')}` : fmt.pct(Math.abs(k.delta));
          return (
            <div key={k.key} className={cn('px-5 py-5 md:px-6', i % 2 === 1 && 'border-l border-line', i >= 2 && 'border-t border-line lg:border-t-0', i === 2 && 'lg:border-l')}>
              <dt className="label-mono text-muted">{k.label}</dt>
              <dd className="mt-3 font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-none tracking-[-0.02em] text-fg">
                <CountUp value={k.value} format={k.format} />
              </dd>
              <dd className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                <span aria-hidden="true" className={up ? 'text-accent' : 'text-danger'}>
                  {up ? '▲' : '▼'}
                </span>
                <span className="sr-only">{up ? t('up') : t('down')}</span>
                <span className="text-fg" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {k.points ? (up ? '+' : '') : ''}
                  {deltaText}
                </span>
                <span className="hidden sm:inline">{t('vsPrev')}</span>
              </dd>
            </div>
          );
        })}
      </dl>

      {/* Charts */}
      <div className="grid lg:grid-cols-12">
        <div className="min-w-0 px-3 py-5 md:px-5 lg:col-span-8">
          <p className="label-mono mb-4 px-2 text-muted">{t('chartRevenue')}</p>
          <LineChart
            days={data.days}
            formatMoney={fmt.money}
            formatDate={fmt.date}
            reduced={reduced}
            label={t('chartRevenue')}
            formatDetail={(d: Day) => t('tooltipDetail', { rooms: d.roomsSold, adr: fmt.money(d.adr) })}
          />
        </div>
        <div className="border-t border-line px-5 py-5 md:px-6 lg:col-span-4 lg:border-l lg:border-t-0">
          <p className="label-mono mb-5 text-muted">{t('chartRooms')}</p>
          <ul className="space-y-5" onPointerLeave={() => setHoverRoom(null)}>
            {data.byRoom.map((r) => {
              const share = r.revenue / totalRoom;
              const active = hoverRoom === r.key;
              return (
                <li key={r.key} onPointerEnter={() => setHoverRoom(r.key)} className="relative">
                  <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
                    <span className={cn('transition-colors', hoverRoom && !active ? 'text-faint' : 'text-fg')}>{t(`rooms.${r.key}`)}</span>
                    <span className="text-muted" style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {fmt.money(r.revenue, true)}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[rgba(var(--fg-rgb),0.06)]">
                    <div
                      className={cn('h-full rounded-full transition-[width,opacity] duration-700 ease-out-expo', hoverRoom && !active ? 'bg-accent/40' : 'bg-accent')}
                      style={{ width: `${(r.revenue / maxRoom) * 100}%` }}
                    />
                  </div>
                  {active && (
                    <div className="pointer-events-none absolute -top-9 right-0 z-10 rounded-md border border-line-strong bg-bg/95 px-2.5 py-1.5 text-xs text-fg shadow-lg">
                      {t('share', { share: fmt.pct(share) })}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <p className="border-t border-line px-5 py-3 text-xs text-faint md:px-6">{t('note')}</p>

      {/* Table view for screen readers */}
      <table className="sr-only">
        <caption>{t('tableSummary')}</caption>
        <thead>
          <tr>
            <th scope="col">{t('date')}</th>
            <th scope="col">{t('revenue')}</th>
          </tr>
        </thead>
        <tbody>
          {data.days.map((d) => (
            <tr key={d.date.toISOString()}>
              <td>{fmt.date(d.date)}</td>
              <td>{fmt.money(d.revenue)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
