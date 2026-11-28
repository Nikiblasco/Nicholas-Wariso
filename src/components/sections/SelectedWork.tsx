import { getTranslations } from 'next-intl/server';
import { projects, l } from '@/content/projects';
import { WorkList } from '@/components/work/WorkList';
import { DashboardLazy } from '@/components/dashboard/DashboardLazy';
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

      <div className="mt-24 grid gap-10 md:mt-32 md:grid-cols-12 md:gap-8">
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
        <div className="md:col-span-9">
          <DashboardLazy />
        </div>
      </div>
    </Section>
  );
}
