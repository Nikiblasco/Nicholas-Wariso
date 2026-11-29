import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { projects, getProject, getNextProject, l } from '@/content/projects';
import { pageMetadata } from '@/lib/seo';
import { RevealText, Reveal } from '@/components/motion/Reveal';
import { Media } from '@/components/work/Media';
import { NextProject } from '@/components/work/NextProject';
import { DashboardLazy } from '@/components/dashboard/DashboardLazy';
import { NikiDemoLazy } from '@/components/niki/NikiDemoLazy';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { site } from '@/lib/site';

type Params = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => projects.map((p) => ({ locale, slug: p.slug })));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return pageMetadata({ locale, path: `/work/${slug}`, title: p.name, description: l(p.summary, locale) });
}

function Block({ index, label, children }: { index: string; label: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-line py-14 md:grid-cols-12 md:gap-8 md:py-20">
      <h2 className="md:col-span-3">
        <SectionLabel index={index}>{label}</SectionLabel>
      </h2>
      <div className="md:col-span-9">{children}</div>
    </section>
  );
}

export default async function CaseStudyPage({ params }: Params) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const p = getProject(slug);
  if (!p) notFound();
  const t = await getTranslations({ locale, namespace: 'caseStudy' });
  const next = getNextProject(slug);
  // Projects with an interactive demo show it in place of the hero image
  const [hero, ...rest] = p.media;
  const gallery = p.calculatorDemo ? p.media : rest;
  // Only show results that are real numbers, never [METRIC] placeholders
  const results = p.results.filter((r) => !r.value.includes('['));

  return (
    <article>
      {/* Hero */}
      <header className="container-x pt-[calc(var(--nav-h)+3rem)] md:pt-[calc(var(--nav-h)+5rem)]">
        <Link href="/#work" className="label-mono inline-flex items-center gap-2 text-muted transition-colors hover:text-fg">
          <span aria-hidden="true">←</span> {t('back')}
        </Link>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <p className="label-mono text-accent">{l(p.category, locale)}</p>
          {p.status === 'in-development' && (
            <span className="label-mono inline-flex items-center gap-1.5 rounded-full border border-accent/40 px-2.5 py-1 text-[0.65rem] text-accent">
              <span aria-hidden="true" className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-accent" />
              {t('inDevelopment')}
            </span>
          )}
        </div>
        <h1 className="fade-up mt-4 max-w-[14ch] font-display text-display-xl text-fg" style={{ ['--d' as string]: '0.05s' }}>
          {p.name}
        </h1>
        <div className="fade-up" style={{ ['--d' as string]: '0.15s' }}>
          <p className="mt-8 max-w-[52ch] text-lead text-muted">{l(p.summary, locale)}</p>
          {p.status === 'in-development' && <p className="mt-4 max-w-[52ch] text-sm text-faint">{t('inDevelopmentNote')}</p>}
        </div>

        <Reveal immediate delay={0.15}>
          <dl className="mt-14 grid grid-cols-2 gap-8 border-t border-line pt-8 md:grid-cols-4">
            <div>
              <dt className="label-mono text-faint">{t('role')}</dt>
              <dd className="mt-2 text-fg">{l(p.role, locale)}</dd>
            </div>
            <div>
              <dt className="label-mono text-faint">{t('year')}</dt>
              <dd className="mt-2 text-fg">{p.year}</dd>
            </div>
            <div className="col-span-2">
              <dt className="label-mono text-faint">{t('stack')}</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {p.stack.map((s) => (
                  <span key={s} className="label-mono rounded-full border border-line-strong px-2.5 py-1 normal-case text-fg/90">
                    {s}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            {p.liveUrl && (
              <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-medium text-accent-ink transition-colors hover:bg-fg">
                {t('live')} <span aria-hidden="true">↗</span>
              </a>
            )}
            <a
              href={p.repoUrl ?? site.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="label-mono inline-flex items-center gap-2 text-muted transition-colors hover:text-fg"
            >
              {t('code')} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </Reveal>

        {p.calculatorDemo ? (
          <Reveal immediate delay={0.2} className="mt-16 md:mt-24">
            <p className="label-mono mb-6 flex items-center gap-2 text-accent">
              <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              {t('demo')}
            </p>
            <NikiDemoLazy />
          </Reveal>
        ) : hero && (
          <Reveal immediate delay={0.2} className="mt-16 md:mt-24">
            <Media item={hero} slug={p.slug} previewLines={p.previewLines} locale={locale} url={p.liveUrl?.replace(/^https?:\/\//, '')} priority />
          </Reveal>
        )}
      </header>

      <div className="container-x mt-20 md:mt-28">
        <Block index="01" label={t('problem')}>
          <div className="space-y-6">
            {p.problem.map((para, i) => (
              <p key={i} className={i === 0 ? 'font-display text-display-sm text-fg' : 'max-w-[60ch] text-lead text-muted'}>
                {l(para, locale)}
              </p>
            ))}
          </div>
        </Block>

        <Block index="02" label={t('built')}>
          <div className="space-y-6">
            {p.built.map((para, i) => (
              <p key={i} className="max-w-[60ch] text-lead text-muted first:text-fg">
                {l(para, locale)}
              </p>
            ))}
          </div>
        </Block>

        {p.hasLiveDemo && (
          <section aria-label={t('demo')} className="border-t border-line py-14 md:py-20">
            <p className="label-mono mb-8 flex items-center gap-2 text-accent">
              <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              {t('demo')}
            </p>
            <DashboardLazy />
          </section>
        )}

        <Block index="03" label={t('features')}>
          <ul className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2">
            {p.features.map((f, i) => (
              <li key={i} className="bg-bg p-6 md:p-8">
                <h3 className="text-lg font-medium text-fg">{l(f.title, locale)}</h3>
                <p className="mt-2 text-muted">{l(f.body, locale)}</p>
              </li>
            ))}
          </ul>
        </Block>

        {results.length > 0 && (
        <Block index="04" label={t('results')}>
          <ul className="grid gap-10 sm:grid-cols-3">
            {results.map((r, i) => (
              <li key={i} className="border-t border-line-strong pt-5">
                <p className="font-display text-display-md text-fg">{r.value}</p>
                <p className="mt-3 text-sm text-muted">{l(r.label, locale)}</p>
              </li>
            ))}
          </ul>
        </Block>
        )}

        {gallery.length > 0 && (
          <Block index={results.length > 0 ? '05' : '04'} label={t('gallery')}>
            <div className="grid items-start gap-10 md:grid-cols-2">
              {gallery.map((m, i) => (
                <Reveal key={i} delay={i * 0.06} className={m.frame === 'browser' && gallery.length % 2 === 1 && i === gallery.length - 1 ? 'md:col-span-2' : ''}>
                  <Media item={m} slug={p.slug} previewLines={p.previewLines} locale={locale} />
                </Reveal>
              ))}
            </div>
          </Block>
        )}
      </div>

      <div className="mt-16">
        <NextProject project={next} label={t('next')} locale={locale} />
      </div>
    </article>
  );
}
