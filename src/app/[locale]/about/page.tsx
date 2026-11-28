import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/lib/seo';
import { RevealText, Reveal } from '@/components/motion/Reveal';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { ButtonLink } from '@/components/ui/Button';

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '/about', title: t('aboutTitle'), description: t('aboutDescription') });
}

export default async function AboutPage({ params }: Params) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'about' });
  const story = t.raw('story') as string[];
  const how = t.raw('how') as { title: string; body: string }[];
  const languages = t.raw('languages') as { name: string; level: string }[];

  return (
    <>
      <section className="container-x pt-[calc(var(--nav-h)+3rem)] md:pt-[calc(var(--nav-h)+5rem)]">
        <SectionLabel>{t('label')}</SectionLabel>
        <h1 className="fade-up mt-6 max-w-[16ch] font-display text-display-lg text-fg" style={{ ['--d' as string]: '0.05s' }}>
          {t('title')}
        </h1>

        <div className="mt-16 grid gap-12 md:mt-24 md:grid-cols-12 md:gap-8">
          {/* Photo placeholder. Replace with <Image src="/about/portrait.jpg" ... /> */}
          <Reveal immediate className="md:col-span-5">
            <div
              role="img"
              aria-label={t('photoAlt')}
              className="relative flex aspect-[4/5] items-end overflow-hidden rounded-xl border border-line-strong bg-raised p-5"
            >
              <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] bg-[size:48px_48px]" />
              <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center font-display text-[9rem] leading-none text-line-strong">
                NW
              </span>
              <p className="label-mono relative text-faint">{t('photoPlaceholder')}</p>
            </div>
          </Reveal>
          <div className="space-y-6 md:col-span-6 md:col-start-7">
            {story.map((p, i) => (
              <Reveal immediate key={i} delay={i * 0.06}>
                <p className={i === 0 ? 'font-display text-display-sm text-fg' : 'text-lead text-muted'}>{p}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x mt-28 md:mt-40" aria-labelledby="how-title">
        <div className="grid gap-6 border-t border-line pt-8 md:grid-cols-12 md:gap-8">
          <SectionLabel index="01" className="md:col-span-3">
            <span id="how-title">{t('howLabel')}</span>
          </SectionLabel>
          <ol className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 md:col-span-9">
            {how.map((h, i) => (
              <li key={h.title} className="bg-bg p-6 md:p-8">
                <span className="label-mono text-accent">{String(i + 1).padStart(2, '0')}</span>
                <h2 className="mt-5 text-xl font-medium tracking-[-0.01em] text-fg">{h.title}</h2>
                <p className="mt-2 text-muted">{h.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-x mt-28 md:mt-40" aria-labelledby="lang-title">
        <div className="grid gap-6 border-t border-line pt-8 md:grid-cols-12 md:gap-8">
          <SectionLabel index="02" className="md:col-span-3">
            <span id="lang-title">{t('languagesLabel')}</span>
          </SectionLabel>
          <div className="md:col-span-9">
            <ul>
              {languages.map((lang) => (
                <li key={lang.name} className="flex flex-col justify-between gap-2 border-b border-line py-6 sm:flex-row sm:items-baseline">
                  <span className="font-display text-display-sm text-fg">{lang.name}</span>
                  <span className="text-muted">{lang.level}</span>
                </li>
              ))}
            </ul>
            <p className="mt-10 max-w-[50ch] text-muted">
              <span className="label-mono mr-3 text-faint">{t('basedLabel')}</span>
              {t('based')}
            </p>
          </div>
        </div>
      </section>

      <section className="container-x py-28 md:py-40">
        <div className="flex flex-col items-start justify-between gap-10 border-t border-line pt-12 md:flex-row md:items-end">
          <RevealText as="h2" text={t('ctaTitle')} className="max-w-[14ch] font-display text-display-lg text-fg" />
          <ButtonLink href="/contact" className="px-8 py-5 text-base">
            {t('cta')}
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
