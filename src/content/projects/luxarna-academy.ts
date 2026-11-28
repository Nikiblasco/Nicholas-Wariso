import type { Project } from './types';

const project: Project = {
  slug: 'luxarna-academy',
  name: 'Luxarna Academy',
  category: { en: 'Training PWA', fr: 'PWA de formation' },
  year: '2026',
  role: { en: 'Design and development', fr: 'Design et développement' },
  stack: ['[CONFIRM STACK]', 'TypeScript', 'PWA'],
  summary: {
    en: 'A staff onboarding and training app that installs from the browser and works on any phone, even offline.',
    fr: 'Une application d’accueil et de formation du personnel qui s’installe depuis le navigateur et fonctionne sur tout téléphone, même hors ligne.',
  },
  problem: [
    {
      en: 'Training new staff depended on whoever was on shift. Standards varied, and nothing was written down in a form people actually used.',
      fr: 'La formation des nouveaux employés dépendait de qui était en poste. Les standards variaient, et rien n’était écrit sous une forme vraiment utilisée.',
    },
    {
      en: '[PLACEHOLDER: what onboarding looked like before, and what it cost in time or consistency.]',
      fr: '[PLACEHOLDER : à quoi ressemblait l’accueil avant, et ce que ça coûtait en temps ou en constance.]',
    },
  ],
  built: [
    {
      en: 'A progressive web app with short lessons, checklists and progress tracking, installable on staff phones without an app store.',
      fr: 'Une application web progressive avec de courtes leçons, des listes de contrôle et un suivi de progression, installable sur les téléphones sans magasin d’applis.',
    },
  ],
  features: [
    {
      title: { en: 'Short lessons', fr: 'Leçons courtes' },
      body: { en: 'Bite-sized modules staff can finish between tasks.', fr: 'Des modules courts à terminer entre deux tâches.' },
    },
    {
      title: { en: 'Works offline', fr: 'Fonctionne hors ligne' },
      body: { en: 'Lessons stay available in basements and back offices with poor signal.', fr: 'Les leçons restent accessibles au sous-sol et dans les bureaux sans réseau.' },
    },
    {
      title: { en: 'Progress for managers', fr: 'Suivi pour la direction' },
      body: { en: 'See who has completed what, without chasing people.', fr: 'Voir qui a terminé quoi, sans courir après personne.' },
    },
  ],
  results: [
    { value: '[METRIC]', label: { en: 'Time to onboard a new hire', fr: 'Temps d’intégration d’un nouvel employé' } },
    { value: '[METRIC]', label: { en: 'Training completion rate', fr: 'Taux de complétion des formations' } },
  ],
  media: [
    { kind: 'image', frame: 'browser', src: '/work/luxarna-academy/home-hd.png', width: 3200, height: 2000, alt: { en: 'Luxarna Academy home screen', fr: 'Écran d’accueil de Luxarna Academy' } },
    { kind: 'placeholder', frame: 'phone', label: { en: 'Lesson screen', fr: 'Écran de leçon' } },
    { kind: 'placeholder', frame: 'phone', label: { en: 'Progress', fr: 'Progression' } },
  ],
  previewLines: ['Module 3', 'Front desk', '4 / 6', 'Continue'],
};

export default project;
