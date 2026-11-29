import type { Locale } from '@/i18n/routing';
import type { Localized, Project } from './types';
import luxarnaHotel from './luxarna-hotel';
import luxarnaRevenue from './luxarna-revenue-dashboard';
import luxarnaOperations from './luxarna-operations';
import luxarnaAcademy from './luxarna-academy';
import nextplay from './nextplay-ai';
import niki from './niki-calculator';

/**
 * Order here is the order on the site.
 * To add a project: create a file next to these, import it, add it to the array.
 * Drop its media into /public/work/[slug]/ and reference it in `media`.
 */
export const projects: Project[] = [niki, luxarnaHotel, luxarnaRevenue, luxarnaOperations, luxarnaAcademy, nextplay];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export function getNextProject(slug: string) {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
}

export function l(value: Localized, locale: Locale | string) {
  return value[(locale as Locale) in value ? (locale as Locale) : 'en'];
}

export type { Project, Localized } from './types';
