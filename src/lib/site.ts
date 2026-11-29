
export const site = {
  name: 'Nicholas Wariso',
  shortName: 'Nicholas Wariso',
  monogram: 'NW',
  email: 'nicholaswariso@gmail.com',
  googleVerification: '_ez5U_3vDZRWqh7kal0BjwhupWlmRmIa5qZhZFbQCHg',
  city: 'Montréal',
  timeZone: 'America/Toronto',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.nicholaswariso.com',
  links: {
    github: 'https://github.com/Nikiblasco',
    // Set to a URL string to show LinkedIn again in the footer, contact page and SEO
    linkedin: null as string | null,
    // REPLACE: your Calendly link
    calendly: 'https://calendly.com/nicholaswariso/30min',
  },
  /** Flip to true once real testimonials exist in content/testimonials.ts */
  showTestimonials: false,
  /** Shown in the hero status pill */
  available: true,
} as const;
