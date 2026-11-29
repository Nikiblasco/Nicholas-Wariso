import type { Project } from './types';

const project: Project = {
  slug: 'luxarna-hotel',
  name: 'Luxarna Hotel',
  category: { en: 'Direct booking website', fr: 'Site de réservation directe' },
  year: '2026',
   repoUrl: 'https://github.com/Nikiblasco/LuxarnaHotelSpa',
  role: { en: 'Design and development', fr: 'Design et développement' },
  stack: ['[CONFIRM STACK]', 'TypeScript', 'Stripe'],
  liveUrl: 'https://luxarnahotel.com',
  summary: {
    en: 'A fast, bilingual direct booking website so guests can reserve without going through a third party first.',
    fr: 'Un site de réservation directe rapide et bilingue, pour que les clients réservent sans passer d’abord par un intermédiaire.',
  },
  problem: [
    {
      en: 'Independent hotels lose a share of every booking to third-party platforms, and a slow or dated website pushes guests straight back to them.',
      fr: 'Les hôtels indépendants cèdent une part de chaque réservation aux plateformes tierces, et un site lent ou daté renvoie les clients directement vers elles.',
    },
    {
      en: '[PLACEHOLDER: the specific situation at Luxarna before the new site. What was the old setup, and what did it cost the team?]',
      fr: '[PLACEHOLDER : la situation précise chez Luxarna avant le nouveau site. Quel était l’ancien système, et qu’est-ce qu’il coûtait à l’équipe?]',
    },
  ],
  built: [
    {
      en: 'A direct booking website built around one goal: get a guest from the home page to a confirmed reservation in as few steps as possible, on any phone.',
      fr: 'Un site de réservation directe pensé pour un seul objectif : mener un client de l’accueil à une réservation confirmée en le moins d’étapes possible, sur n’importe quel téléphone.',
    },
    {
      en: '[PLACEHOLDER: the key technical choices, e.g. how availability is checked, how payments are taken, how content is edited.]',
      fr: '[PLACEHOLDER : les choix techniques clés, p. ex. la vérification des disponibilités, la prise de paiement, la gestion du contenu.]',
    },
  ],
  features: [
    {
      title: { en: 'Booking flow', fr: 'Parcours de réservation' },
      body: { en: 'Dates, room, guest details and payment in a short, clear sequence.', fr: 'Dates, chambre, coordonnées et paiement dans une séquence courte et claire.' },
    },
    {
      title: { en: 'Bilingual by default', fr: 'Bilingue par défaut' },
      body: { en: 'Every page in English and French, with the right language picked automatically.', fr: 'Chaque page en français et en anglais, avec la bonne langue choisie automatiquement.' },
    },
    {
      title: { en: 'Built for speed', fr: 'Conçu pour la vitesse' },
      body: { en: 'Optimised images and minimal JavaScript so pages load quickly on mobile networks.', fr: 'Images optimisées et JavaScript minimal pour un chargement rapide sur réseau mobile.' },
    },
    {
      title: { en: '[FEATURE]', fr: '[FONCTION]' },
      body: { en: '[PLACEHOLDER: another feature worth highlighting.]', fr: '[PLACEHOLDER : une autre fonction à mettre en avant.]' },
    },
  ],
  results: [
    { value: '[METRIC]', label: { en: 'Share of bookings made direct', fr: 'Part des réservations directes' } },
    { value: '[METRIC]', label: { en: 'Mobile performance score', fr: 'Score de performance mobile' } },
    { value: '[METRIC]', label: { en: 'Change in booking conversion', fr: 'Variation du taux de conversion' } },
  ],
  media: [
    { kind: 'image', frame: 'browser', src: '/work/luxarna-hotel/home-hd.png', width: 3200, height: 2000, alt: { en: 'Luxarna Hotel home page', fr: 'Page d’accueil de l’hôtel Luxarna' } },
    { kind: 'placeholder', frame: 'browser', label: { en: 'Home page', fr: 'Page d’accueil' } },
    { kind: 'placeholder', frame: 'phone', label: { en: 'Booking on mobile', fr: 'Réservation sur mobile' } },
    { kind: 'placeholder', frame: 'browser', label: { en: 'Room detail', fr: 'Fiche chambre' } },
  ],
  previewLines: ['Check-in', 'Check-out', 'Guests', 'Book now'],
};

export default project;
