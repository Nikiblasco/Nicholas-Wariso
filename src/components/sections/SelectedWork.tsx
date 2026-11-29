import { getTranslations } from 'next-intl/server';
import { projects, l } from '@/content/projects';
import { WorkList } from '@/components/work/WorkList';
import { DashboardLazy } from '@/components/dashboard/DashboardLazy';
import { NikiDemoLazy } from '@/components/niki/NikiDemoLazy';
import { NIKI_URL } from '@/components/niki/links';
import { Reveal } from '@/components/motion/Reveal';
import { Link } from '@/i18n/navigation';
import { Section } from './Section';

export async function SelectedWork({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'work' });
  const rows = projects.map((p) => {
    const firstImage = p.media.find((m) => m.kind === 'image');
    return {
      slug: p.slug,
      name: p.name,
      category: l(p.category, locale),
      year: p.year,
      previewLines: p.previewLines,
      image: firstImage && firstImage.kind === 'image' ? firstImage.src : undefined,
      inDevelopment: p.status === 'in-development',
    };
  });

  return (
    <Section id="work" index="01" label={t('label')} title={t('title')} intro={t('intro')}>
      <WorkList rows={rows} labels={{ project: t('colProject'), category: t('colCategory'), year: t('colYear'), view: t('viewShort'), inDevelopment: t('inDevelopment') }} />

      <div className="mt-24 grid grid-cols-1 gap-10 md:mt-32 md:grid-cols-12 md:gap-8">
        <Reveal className="md:col-span-3">
          <p className="label-mono flex items-center gap-2 text-accent">
            <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            {t('demoEyebrow')}
          </p>
          <h3 className="mt-4 font-display text-display-sm text-fg">{t('demoTitle')}</h3>
          <p className="mt-4 max-w-[34ch] text-muted">{t('demoBody')}</p>
          <Link
            href="/work/luxarna-revenue-dashboard"
            className="mt-6 inline-flex items-center gap-2 text-sm text-fg underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-accent"
          >
            {t('demoLink')} <span aria-hidden="true">→</span>
          </Link>
        </Reveal>
        <div className="min-w-0 md:col-span-9">
          <DashboardLazy />
        </div>
      </div>

      {/* Niki: a calculator people can try before opening the real app */}
      <div className="mt-24 grid grid-cols-1 gap-10 md:mt-32 md:grid-cols-12 md:gap-8">
        <Reveal className="md:col-span-3">
          <p className="label-mono flex items-center gap-2 text-accent">
            <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            {t('calcEyebrow')}
          </p>
          <h3 className="mt-4 font-display text-display-sm text-fg">{t('calcTitle')}</h3>
          <p className="mt-4 max-w-[34ch] text-muted">{t('calcBody')}</p>
          <ul className="mt-6 space-y-2 text-sm text-fg/90">
            <li className="flex gap-2"><span aria-hidden="true" className="text-accent">→</span>{t('calcPoint1')}</li>
            <li className="flex gap-2"><span aria-hidden="true" className="text-accent">→</span>{t('calcPoint2')}</li>
            <li className="flex gap-2"><span aria-hidden="true" className="text-accent">→</span>{t('calcPoint3')}</li>
          </ul>
          <div className="mt-8 flex flex-col items-start gap-4">
            <a
              href={NIKI_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-3 text-sm text-fg transition-colors hover:border-fg"
            >
              {t('calcOpen')} <span aria-hidden="true">↗</span>
            </a>
            <Link
              href="/work/niki-calculator"
              className="inline-flex items-center gap-2 text-sm text-fg underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-accent"
            >
              {t('demoLink')} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Reveal>
        <div className="min-w-0 md:col-span-9">
          <NikiDemoLazy />
        </div>
      </div>
    </Section>
  );
}
