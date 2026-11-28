/**
 * Single source of truth for personal details and external links.
 * Replace every value marked REPLACE before deploying.
 */
export const site = {
  name: 'Nicholas Wariso-Elvis',
  shortName: 'Nicholas Wariso',
  monogram: 'NW',
  email: 'nicholaswariso@gmail.com',
  city: 'Montréal',
  timeZone: 'America/Toronto',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://nicholaswariso.com',
  links: {
    github: 'https://github.com/Nikiblasco',
    // Set to a URL string to show LinkedIn again in the footer, contact page and SEO
    linkedin: null as string | null,
    // REPLACE: your Calendly link
    calendly: 'https://calendly.com/REPLACE-ME',
  },
  /** Flip to true once real testimonials exist in content/testimonials.ts */
  showTestimonials: false,
  /** Shown in the hero status pill */
  available: true,
} as const;
