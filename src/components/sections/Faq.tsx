import { getTranslations } from 'next-intl/server';
import { Reveal } from '@/components/motion/Reveal';
import { Section } from './Section';

type Item = { q: string; a: string };

/** Plain, quotable answers for people, search engines and AI assistants. */
export async function Faq({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'faq' });
  const items = t.raw('items') as Item[];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: locale === 'fr' ? 'fr-CA' : 'en-CA',
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: it.q,
      acceptedAnswer: { '@type': 'Answer', text: it.a },
    })),
  };

  return (
    <Section id="faq" index="05" label={t('label')} title={t('title')}>
      <div className="border-t border-line">
        {items.map((it, i) => (
          <Reveal key={it.q} delay={i * 0.04}>
            <details className="faq-item group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-left md:py-8">
                <span className="text-xl font-medium tracking-[-0.01em] text-fg md:text-2xl">{it.q}</span>
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-accent transition-transform duration-500 ease-out-expo group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="max-w-[62ch] pb-8 text-lead text-muted">{it.a}</p>
            </details>
          </Reveal>
        ))}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    </Section>
  );
}