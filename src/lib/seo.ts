import type { Metadata } from 'next';
import { routing, type Locale } from '@/i18n/routing';
import { site } from './site';

/** Path for a locale with the "as-needed" prefix strategy: /about (en), /fr/about (fr) */
export function localePath(locale: string, path = '/') {
  const clean = path === '/' ? '' : path;
  return locale === routing.defaultLocale ? clean || '/' : `/${locale}${clean}`;
}

export function absoluteUrl(path: string) {
  return new URL(path, site.url).toString();
}

/** Canonical + hreflang alternates for a path that exists in every locale */
export function alternates(locale: string, path = '/'): Metadata['alternates'] {
  const languages: Record<string, string> = {};
  for (const l of routing.locales) languages[l === 'en' ? 'en-CA' : 'fr-CA'] = absoluteUrl(localePath(l, path));
  languages['x-default'] = absoluteUrl(localePath(routing.defaultLocale, path));
  return { canonical: absoluteUrl(localePath(locale, path)), languages };
}

export function pageMetadata({
  locale,
  path,
  title,
  description,
}: {
  locale: Locale | string;
  path: string;
  title: string;
  description: string;
}): Metadata {
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: {
      title,
      description,
      url: absoluteUrl(localePath(locale, path)),
      siteName: site.name,
      locale: locale === 'fr' ? 'fr_CA' : 'en_CA',
      type: 'website',
      images: [ogImage(locale)],
    },
    twitter: { card: 'summary_large_image', title, description, images: [ogImage(locale).url] },
  };
}

/** The generated Open Graph image for a locale (app/[locale]/opengraph-image.tsx) */
export function ogImage(locale: string) {
  return { url: absoluteUrl(localePath(locale, '/opengraph-image')), width: 1200, height: 630, alt: site.name };
}
