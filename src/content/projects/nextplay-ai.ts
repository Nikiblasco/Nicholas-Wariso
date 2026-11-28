import type { Project } from './types';

const project: Project = {
  slug: 'nextplay-ai',
  name: 'NextPlay AI',
  category: { en: 'AI coaching app', fr: 'Appli de coaching IA' },
  year: '2026',
  status: 'in-development',
  role: { en: 'Product, design and development', fr: 'Produit, design et développement' },
  stack: ['[CONFIRM STACK]', 'Python', 'TypeScript'],
  summary: {
    en: 'An AI football coaching app that analyses match footage and turns it into feedback a player can act on.',
    fr: 'Une application de coaching de soccer par IA qui analyse les vidéos de match et en tire des conseils concrets pour le joueur.',
  },
  problem: [
    {
      en: 'Most players never get individual video analysis. It takes a coach hours to review a single match, so it rarely happens below the professional level.',
      fr: 'La plupart des joueurs n’ont jamais d’analyse vidéo individuelle. Revoir un seul match prend des heures à un entraîneur, donc ça arrive rarement hors du niveau professionnel.',
    },
  ],
  built: [
    {
      en: 'An app where a player uploads match footage and gets back structured feedback on their play.',
      fr: 'Une application où le joueur téléverse une vidéo de match et reçoit une rétroaction structurée sur son jeu.',
    },
    {
      en: '[PLACEHOLDER: how the video analysis works at a high level, and what the player sees.]',
      fr: '[PLACEHOLDER : le fonctionnement général de l’analyse vidéo, et ce que voit le joueur.]',
    },
  ],
  features: [
    {
      title: { en: 'Footage upload', fr: 'Téléversement vidéo' },
      body: { en: 'Upload a match from a phone and let the analysis run in the background.', fr: 'Téléversez un match depuis un téléphone et laissez l’analyse rouler en arrière-plan.' },
    },
    {
      title: { en: 'AI analysis', fr: 'Analyse par IA' },
      body: { en: '[PLACEHOLDER: what the model looks at, e.g. positioning, movement, decisions.]', fr: '[PLACEHOLDER : ce que le modèle analyse, p. ex. positionnement, déplacements, décisions.]' },
    },
    {
      title: { en: 'Actionable feedback', fr: 'Conseils concrets' },
      body: { en: 'Clear points to work on in the next training session.', fr: 'Des points clairs à travailler au prochain entraînement.' },
    },
  ],
  results: [
    { value: '[METRIC]', label: { en: 'Matches analysed', fr: 'Matchs analysés' } },
    { value: '[METRIC]', label: { en: 'Analysis time per match', fr: 'Temps d’analyse par match' } },
  ],
  media: [
    { kind: 'image', frame: 'browser', src: '/work/nextplay-ai/home-hd.png', width: 3200, height: 2000, alt: { en: 'NextPlay AI player home screen (demo data)', fr: 'Accueil joueur de NextPlay AI (données de démo)' } },
    { kind: 'placeholder', frame: 'phone', label: { en: 'Match analysis', fr: 'Analyse de match' } },
    { kind: 'placeholder', frame: 'phone', label: { en: 'Feedback screen', fr: 'Écran de conseils' } },
  ],
  previewLines: ['Match 14', 'Positioning', 'Sprints 22', 'Review'],
};

export default project;
