import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { site } from '@/lib/site';
import { CopyEmail } from './CopyEmail';
import { BackToTop } from './BackToTop';
import { LocaleSwitch } from './LocaleSwitch';
import { MontrealTime } from './MontrealTime';

export async function Footer({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'footer' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const year = new Date().getFullYear();

  const elsewhere = [
    { label: 'GitHub', href: site.links.github },
    site.links.linkedin ? { label: 'LinkedIn', href: site.links.linkedin } : null,
    { label: 'Calendly', href: site.links.calendly },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <footer className="relative z-10 border-t border-line">
      <div className="container-x pb-10 pt-20 md:pt-28">
        <p className="font-display text-display-lg text-fg">{t('closing')}</p>

        <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:gap-8">
          <a
            href={`mailto:${site.email}`}
            className="font-display text-[clamp(1.5rem,3.4vw,2.75rem)] leading-tight tracking-[-0.02em] text-muted underline decoration-line-strong decoration-1 underline-offset-8 transition-colors duration-500 hover:text-accent hover:decoration-accent"
          >
            {site.email}
          </a>
          <CopyEmail email={site.email} copyLabel={t('copy')} copiedLabel={t('copied')}>
            <span className="sr-only">{site.email}</span>
          </CopyEmail>
        </div>

        <div className="mt-20 grid gap-10 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="label-mono text-faint">{t('elsewhere')}</p>
            <ul className="mt-4 space-y-2">
              {elsewhere.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer me" className="text-muted transition-colors hover:text-fg">
                    {l.label} <span aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label-mono text-faint">{t('navLabel')}</p>
            <ul className="mt-4 space-y-2">
              <li>
                <Link href="/#work" className="text-muted transition-colors hover:text-fg">
                  {nav('work')}
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-muted transition-colors hover:text-fg">
                  {nav('about')}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-muted transition-colors hover:text-fg">
                  {t('contactPage')}
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="label-mono text-faint">{t('location')}</p>
            <p className="mt-4 text-muted">
              <MontrealTime locale={locale} />
            </p>
          </div>
          <div className="flex flex-col items-start gap-4 lg:items-end">
            <LocaleSwitch />
            <BackToTop label={t('backToTop')} />
          </div>
        </div>

        <div className="mt-16 flex flex-col justify-between gap-3 text-sm text-faint sm:flex-row">
          <p>
            © {year} {site.name}. {t('rights')}
          </p>
          <p className="label-mono">45.5017° N, 73.5673° W</p>
        </div>
      </div>
    </footer>
  );
}
