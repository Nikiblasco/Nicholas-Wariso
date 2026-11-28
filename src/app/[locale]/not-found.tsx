import { getLocale, getTranslations } from 'next-intl/server';
import { ButtonLink } from '@/components/ui/Button';

export default async function NotFound() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: 'notFound' });
  return (
    <section className="container-x flex min-h-[90svh] flex-col justify-center pt-[var(--nav-h)]">
      <p className="label-mono text-accent">{t('label')}</p>
      <p aria-hidden="true" className="mt-6 font-display text-[clamp(8rem,30vw,22rem)] leading-[0.8] tracking-[-0.05em] text-line-strong">
        404
      </p>
      <h1 className="mt-8 max-w-[16ch] font-display text-display-md text-fg">{t('title')}</h1>
      <p className="mt-6 max-w-[44ch] text-lead text-muted">{t('body')}</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <ButtonLink href="/">{t('home')}</ButtonLink>
        <ButtonLink href="/#work" variant="ghost" arrow={false}>
          {t('work')}
        </ButtonLink>
      </div>
    </section>
  );
}
