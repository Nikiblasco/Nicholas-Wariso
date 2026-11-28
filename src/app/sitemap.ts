import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { projects } from '@/content/projects';
import { absoluteUrl, localePath } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', '/about', '/contact', ...projects.map((p) => `/work/${p.slug}`)];
  const now = new Date();
  return paths.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: absoluteUrl(localePath(locale, path)),
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: path === '/' ? 1 : path.startsWith('/work') ? 0.8 : 0.6,
      alternates: {
        languages: Object.fromEntries(routing.locales.map((l) => [l === 'en' ? 'en-CA' : 'fr-CA', absoluteUrl(localePath(l, path))])),
      },
    })),
  );
}
