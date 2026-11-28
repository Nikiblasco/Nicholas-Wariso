import { getTranslations } from 'next-intl/server';
import { site } from '@/lib/site';
import { RevealText, Reveal } from '@/components/motion/Reveal';
import { ButtonLink } from '@/components/ui/Button';

export async function ClosingCta({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'cta' });
  return (
    <section aria-labelledby="cta-title" className="relative py-28 md:py-44">
      <div className="container-x">
        <RevealText id="cta-title" as="h2" text={t('title')} className="font-display text-display-xl text-fg" />
        <Reveal delay={0.2} className="mt-12 grid gap-8 md:grid-cols-12">
          <p className="max-w-[40ch] text-lead text-muted md:col-span-6">{t('body')}</p>
          <div className="flex flex-wrap items-center gap-6 md:col-span-6 md:justify-end">
            <ButtonLink href="/contact" className="px-8 py-5 text-base">
              {t('primary')}
            </ButtonLink>
            <a
              href={site.links.calendly}
              target="_blank"
              rel="noopener noreferrer"
              className="text-fg underline decoration-line-strong underline-offset-[6px] transition-colors hover:decoration-accent"
            >
              {t('secondary')} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
