import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { display, mono, sans } from '@/lib/fonts';
import { site } from '@/lib/site';
import { absoluteUrl, alternates, ogImage } from '@/lib/seo';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';
import { SmoothScroll } from '@/components/layout/SmoothScroll';
import { Cursor } from '@/components/layout/Cursor';
import { MotionProvider } from '@/components/motion/MotionProvider';
import { LivingData } from '@/components/living-data/LivingData';
import { JsonLd } from '@/components/layout/JsonLd';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: '#0a0a0b',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    metadataBase: new URL(site.url),
    title: { default: t('siteTitle'), template: `%s · ${site.name}` },
    description: t('homeDescription'),
    alternates: alternates(locale, '/'),
    authors: [{ name: site.name, url: site.url }],
    creator: site.name,
    openGraph: {
      type: 'website',
      siteName: site.name,
      locale: locale === 'fr' ? 'fr_CA' : 'en_CA',
      url: absoluteUrl(locale === 'fr' ? '/fr' : '/'),
      images: [ogImage(locale)],
    },
    twitter: { card: 'summary_large_image', images: [ogImage(locale).url] },
        formatDetection: { telephone: false },
    verification: site.googleVerification ? { google: site.googleVerification } : undefined,
  };
}

// Only the namespaces client components need are sent to the browser
const CLIENT_NAMESPACES = ['nav', 'dashboard', 'contact', 'footer', 'niki'] as const;

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const messages = await getMessages();
  const clientMessages = Object.fromEntries(CLIENT_NAMESPACES.map((ns) => [ns, messages[ns]]));
  const t = await getTranslations({ locale, namespace: 'nav' });

  return (
    <html lang={locale === 'fr' ? 'fr-CA' : 'en-CA'} className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Lets CSS hide reveal-on-scroll content only when JS will reveal it */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <NextIntlClientProvider locale={locale} messages={clientMessages}>
          <MotionProvider>
            <a
              href="#main"
              className="label-mono fixed left-4 top-4 z-[80] -translate-y-24 rounded-full bg-accent px-4 py-2 text-accent-ink transition-transform focus:translate-y-0"
            >
              {t('skip')}
            </a>
            <LivingData />
            <div className="grain" aria-hidden="true" />
            <Nav />
            <main id="main" tabIndex={-1} className="relative z-10 outline-none">
              {children}
            </main>
            <Footer locale={locale} />
            <Cursor />
            <SmoothScroll />
          </MotionProvider>
        </NextIntlClientProvider>
        <JsonLd locale={locale} />
      </body>
    </html>
  );
}
