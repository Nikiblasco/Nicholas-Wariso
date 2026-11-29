import { site } from '@/lib/site';

export function JsonLd({ locale }: { locale: string }) {
  const sameAs = [site.links.github, site.links.linkedin].filter((u): u is string => !!u && !u.includes('REPLACE'));
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${site.url}/#person`,
        name: site.name,
        url: site.url,
        email: `mailto:${site.email}`,
        alternateName: [site.shortName, 'Nick Wariso', 'Nicholas Wariso Elvis', 'Nicholas'],
        jobTitle: locale === 'fr' ? 'Développeur web' : 'Web developer',
        knowsLanguage: ['en', 'fr'],
        knowsAbout: ['Web development', 'Next.js', 'React', 'TypeScript', 'Booking systems', 'Dashboards', 'AI'],
        areaServed: 'Québec',
        address: { '@type': 'PostalAddress', addressLocality: 'Montréal', addressRegion: 'QC', addressCountry: 'CA' },
        sameAs,
      },
      {
        '@type': 'ProfessionalService',
        '@id': `${site.url}/#service`,
        name: site.name,
        url: site.url,
        email: site.email,
        founder: { '@id': `${site.url}/#person` },
        areaServed: ['Québec', 'Canada'],
        availableLanguage: ['English', 'French'],
        address: { '@type': 'PostalAddress', addressLocality: 'Montréal', addressRegion: 'QC', addressCountry: 'CA' },
        description:
          locale === 'fr'
            ? 'Systèmes de réservation, tableaux de bord, outils internes, PWA et fonctions d’IA pour hôtels indépendants et PME.'
            : 'Booking systems, dashboards, internal tools, PWAs and AI features for independent hotels and small businesses.',
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
