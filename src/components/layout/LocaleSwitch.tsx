'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/cn';

export function LocaleSwitch({ className }: { className?: string }) {
  const t = useTranslations('nav');
  const locale = useLocale();
  const pathname = usePathname();
  const other = locale === 'en' ? 'fr' : 'en';

  return (
    <Link
      href={pathname}
      locale={other}
      hrefLang={other}
      className={cn('label-mono inline-flex items-center gap-1 text-muted transition-colors hover:text-fg', className)}
    >
      <span className="sr-only">{t('switchLocale')}: </span>
      <span className={cn(locale === 'en' && 'text-fg')}>EN</span>
      <span aria-hidden="true" className="text-faint">
        /
      </span>
      <span className={cn(locale === 'fr' && 'text-fg')}>FR</span>
    </Link>
  );
}
