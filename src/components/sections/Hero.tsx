import { getTranslations } from 'next-intl/server';
import { site } from '@/lib/site';
import { MontrealTime } from '@/components/layout/MontrealTime';
import { ButtonLink, ExternalButton } from '@/components/ui/Button';

export async function Hero({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'hero' });
  const lines = t.raw('titleLines') as string[];

  return (
    <section data-living-hero aria-labelledby="hero-title" className="relative flex min-h-[100svh] flex-col pt-[var(--nav-h)]">
      <div className="container-x flex flex-1 flex-col justify-between pb-10 pt-10 md:pb-14 md:pt-16">
        {/* Status row */}
        <div className="fade-up flex flex-wrap items-center justify-between gap-4" style={{ ['--d' as string]: '0.05s' }}>
          {site.available && (
            <p className="label-mono inline-flex items-center gap-3 rounded-full border border-line px-3.5 py-2 text-fg/90">
              <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              {t('status')}
            </p>
          )}
          <p className="label-mono text-muted">
            {t('time')} <span aria-hidden="true">·</span> <MontrealTime locale={locale} className="text-fg" />
          </p>
        </div>

        {/* Headline */}
        <h1 id="hero-title" className="my-14 max-w-[15ch] font-display text-display-xl text-fg md:my-16 lg:max-w-none">
          {lines.map((line, i) => (
            <span key={i} className="hero-line">
              <span style={{ ['--i' as string]: i }}>{line}</span>
            </span>
          ))}
        </h1>

        {/* Sub + CTAs */}
        <div className="grid gap-8 border-t border-line pt-8 md:grid-cols-12 md:items-end">
          <p className="fade-up max-w-[30ch] text-[clamp(1.375rem,2.3vw,2rem)] leading-[1.3] tracking-[-0.015em] text-fg/90 md:col-span-6" style={{ ['--d' as string]: '0.55s' }}>
            {t('sub')}
          </p>
          <div className="fade-up flex flex-wrap gap-3 md:col-span-6 md:justify-end" style={{ ['--d' as string]: '0.7s' }}>
            <ExternalButton href={site.links.calendly} className="cta-glow">{t('ctaPrimary')}</ExternalButton>
            <ButtonLink href="/#work" variant="ghost" arrow={false}>
              {t('ctaSecondary')}
              <span aria-hidden="true" className="ml-1 inline-block transition-transform duration-500 ease-out-expo group-hover:translate-y-0.5">
                ↓
              </span>
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
