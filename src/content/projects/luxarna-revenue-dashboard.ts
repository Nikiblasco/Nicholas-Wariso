import type { Project } from './types';

const project: Project = {
  slug: 'luxarna-revenue-dashboard',
  name: 'Luxarna Revenue Dashboard',
  category: { en: 'Revenue analytics', fr: 'Analyse des revenus' },
  year: '2026',
  repoUrl: 'https://github.com/Nikiblasco/Analyitcs-Revenue-dashboards',
  role: { en: 'Design and development', fr: 'Design et développement' },
  stack: ['[CONFIRM STACK]', 'TypeScript', 'PostgreSQL'],
  summary: {
    en: 'Revenue, occupancy, ADR and bookings in one screen, replacing the spreadsheets the team rebuilt every week.',
    fr: 'Revenus, occupation, PMC et réservations sur un seul écran, à la place des tableurs refaits chaque semaine.',
  },
  problem: [
    {
      en: 'Revenue numbers lived in spreadsheets that someone had to update by hand. By the time a report was ready, the week it described was already over.',
      fr: 'Les chiffres de revenus vivaient dans des tableurs mis à jour à la main. Quand un rapport était prêt, la semaine qu’il décrivait était déjà finie.',
    },
    {
      en: '[PLACEHOLDER: how much time the old reporting took, and which decisions it slowed down.]',
      fr: '[PLACEHOLDER : le temps que prenait l’ancien rapport, et les décisions qu’il ralentissait.]',
    },
  ],
  built: [
    {
      en: 'A dashboard that pulls the numbers together automatically and shows them the way a hotel manager thinks: this week versus last week, by room type, at a glance.',
      fr: 'Un tableau de bord qui rassemble les chiffres automatiquement et les présente comme un gestionnaire d’hôtel pense : cette semaine contre la précédente, par type de chambre, en un coup d’œil.',
    },
    {
      en: 'The live demo below uses the same interface pattern with generated data, so you can try it without seeing any real figures.',
      fr: 'La démo ci-dessous reprend la même interface avec des données générées, pour l’essayer sans voir aucun vrai chiffre.',
    },
  ],
  features: [
    {
      title: { en: 'KPI overview', fr: 'Indicateurs clés' },
      body: { en: 'Revenue, occupancy, ADR and bookings, each compared with the previous period.', fr: 'Revenus, occupation, PMC et réservations, chacun comparé à la période précédente.' },
    },
    {
      title: { en: 'Flexible ranges', fr: 'Périodes flexibles' },
      body: { en: 'Switch between 7, 30 and 90 days without waiting for a new report.', fr: 'Passez de 7 à 30 ou 90 jours sans attendre un nouveau rapport.' },
    },
    {
      title: { en: 'Room-type breakdown', fr: 'Par type de chambre' },
      body: { en: 'See which rooms carry the revenue and which ones need a pricing change.', fr: 'Voyez quelles chambres portent les revenus et lesquelles demandent un ajustement de prix.' },
    },
    {
      title: { en: 'No more manual exports', fr: 'Fini les exports manuels' },
      body: { en: '[PLACEHOLDER: where the data comes from and how often it refreshes.]', fr: '[PLACEHOLDER : d’où viennent les données et à quelle fréquence elles se mettent à jour.]' },
    },
  ],
  results: [
    { value: '[METRIC]', label: { en: 'Hours of reporting saved per week', fr: 'Heures de rapport économisées par semaine' } },
    { value: '[METRIC]', label: { en: 'Spreadsheets retired', fr: 'Tableurs retirés' } },
    { value: '[METRIC]', label: { en: 'Time to answer “how was last week?”', fr: 'Temps pour répondre à « comment s’est passée la semaine? »' } },
  ],
  media: [
    { kind: 'image', frame: 'browser', src: '/work/luxarna-revenue-dashboard/reports-hd.png', width: 3200, height: 2000, alt: { en: 'Business reports screen of the revenue dashboard', fr: 'Écran des rapports du tableau de bord des revenus' } },
    { kind: 'placeholder', frame: 'browser', label: { en: 'Overview screen', fr: 'Écran principal' } },
    { kind: 'placeholder', frame: 'browser', label: { en: 'Room-type detail', fr: 'Détail par chambre' } },
  ],
  hasLiveDemo: true,
  previewLines: ['RevPAR', 'ADR', 'occ. 87%', '+12.4%'],
};

export default project;
