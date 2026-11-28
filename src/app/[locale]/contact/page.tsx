import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';
import { RevealText, Reveal } from '@/components/motion/Reveal';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { ContactForm } from '@/components/contact/ContactForm';
import { CopyEmail } from '@/components/layout/CopyEmail';
import { MontrealTime } from '@/components/layout/MontrealTime';

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '/contact', title: t('contactTitle'), description: t('contactDescription') });
}

export default async function ContactPage({ params }: Params) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'contact' });

  const elsewhere = [
    { label: 'GitHub', href: site.links.github },
    site.links.linkedin ? { label: 'LinkedIn', href: site.links.linkedin } : null,
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <section className="container-x pb-28 pt-[calc(var(--nav-h)+3rem)] md:pb-40 md:pt-[calc(var(--nav-h)+5rem)]">
      <SectionLabel>{t('label')}</SectionLabel>
      <h1 className="fade-up mt-6 max-w-[14ch] font-display text-display-xl text-fg" style={{ ['--d' as string]: '0.05s' }}>
          {t('title')}
        </h1>
      <Reveal immediate delay={0.1}>
        <p className="mt-8 max-w-[48ch] text-lead text-muted">{t('intro')}</p>
      </Reveal>

      <div className="mt-16 grid gap-16 border-t border-line pt-12 md:mt-24 lg:grid-cols-12 lg:gap-8">
        <Reveal immediate className="lg:col-span-8" delay={0.15}>
          <ContactForm />
        </Reveal>

        <aside className="lg:col-span-3 lg:col-start-10" aria-label={t('asideEmail')}>
          <div className="space-y-10 lg:sticky lg:top-28">
            <div>
              <p className="label-mono text-faint">{t('asideEmail')}</p>
              <CopyEmail email={site.email} copyLabel={t('copy')} copiedLabel={t('copied')} className="mt-3 block break-all text-lg text-fg">
                <span className="block">{site.email}</span>
              </CopyEmail>
            </div>
            <div>
              <p className="label-mono text-faint">{t('asideCall')}</p>
              <a href={site.links.calendly} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 text-lg text-fg underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-accent">
                {t('callCta')} <span aria-hidden="true">↗</span>
              </a>
            </div>
            <div>
              <p className="label-mono text-faint">{t('asideElsewhere')}</p>
              <ul className="mt-3 space-y-1.5">
                {elsewhere.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} target="_blank" rel="noopener noreferrer me" className="text-fg transition-colors hover:text-accent">
                      {l.label} <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-3 border-t border-line pt-8">
              <p className="flex items-center gap-2 text-muted">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
                {t('reply')}
              </p>
              <p className="text-muted">
                {t('localTime')}: <MontrealTime locale={locale} className="text-fg" />
              </p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
