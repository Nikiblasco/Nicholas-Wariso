import type { Localized } from './projects/types';

export type Testimonial = {
  quote: Localized;
  name: string;
  role: Localized;
};

/**
 * Add REAL testimonials only, with permission from the person quoted.
 * Then set `showTestimonials: true` in src/lib/site.ts.
 */
export const testimonials: Testimonial[] = [];
