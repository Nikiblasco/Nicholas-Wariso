import type { Project } from './types';

const project: Project = {
  slug: 'luxarna-operations',
  name: 'Luxarna Operations Tool',
  category: { en: 'Internal tool', fr: 'Outil interne' },
  year: '2026',
  role: { en: 'Design and development', fr: 'Design et développement' },
  stack: ['[CONFIRM STACK]', 'TypeScript', 'Supabase'],
  summary: {
    en: 'Housekeeping, check-in and check-out, and shift handoffs in one shared tool instead of paper lists and group chats.',
    fr: 'Entretien ménager, arrivées et départs, et passation de quarts dans un seul outil partagé, à la place des listes papier et des groupes de discussion.',
  },
  problem: [
    {
      en: 'Room status, arrivals and notes between shifts were spread across paper, messages and memory. Things got missed at handoff.',
      fr: 'Le statut des chambres, les arrivées et les notes entre les quarts étaient éparpillés entre papier, messages et mémoire. Des choses se perdaient à la passation.',
    },
    {
      en: '[PLACEHOLDER: a concrete example of what went wrong before the tool.]',
      fr: '[PLACEHOLDER : un exemple concret de ce qui accrochait avant l’outil.]',
    },
  ],
  built: [
    {
      en: 'A shared operations tool where housekeeping, the front desk and managers see the same live picture of the hotel.',
      fr: 'Un outil d’opérations partagé où l’entretien, la réception et la direction voient la même image en temps réel de l’hôtel.',
    },
    {
      en: '[PLACEHOLDER: how roles, devices and real-time updates were handled.]',
      fr: '[PLACEHOLDER : la gestion des rôles, des appareils et des mises à jour en temps réel.]',
    },
  ],
  features: [
    {
      title: { en: 'Housekeeping board', fr: 'Tableau d’entretien' },
      body: { en: 'Every room’s status at a glance: dirty, in progress, clean, inspected.', fr: 'Le statut de chaque chambre en un coup d’œil : à faire, en cours, propre, inspectée.' },
    },
    {
      title: { en: 'Check-in and check-out', fr: 'Arrivées et départs' },
      body: { en: 'Today’s arrivals and departures, with the notes that matter for each guest.', fr: 'Les arrivées et départs du jour, avec les notes utiles pour chaque client.' },
    },
    {
      title: { en: 'Shift handoffs', fr: 'Passation de quarts' },
      body: { en: 'A structured handoff so the next shift starts with the full picture.', fr: 'Une passation structurée pour que le quart suivant commence avec toute l’information.' },
    },
  ],
  results: [
    { value: '[METRIC]', label: { en: 'Missed handoff items', fr: 'Éléments oubliés à la passation' } },
    { value: '[METRIC]', label: { en: 'Room turnaround time', fr: 'Délai de remise en état des chambres' } },
  ],
  media: [
    { kind: 'image', frame: 'browser', src: '/work/luxarna-operations/login-hd.png', width: 3200, height: 2000, alt: { en: 'Luxarna staff portal sign-in', fr: 'Connexion au portail du personnel Luxarna' } },
    { kind: 'placeholder', frame: 'phone', label: { en: 'Housekeeping board', fr: 'Tableau d’entretien' } },
    { kind: 'placeholder', frame: 'browser', label: { en: 'Front desk view', fr: 'Vue réception' } },
  ],
  previewLines: ['Room 204', 'Clean', 'Arrivals 12', 'Handoff'],
};

export default project;
