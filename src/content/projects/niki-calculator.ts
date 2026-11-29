import type { Project } from './types';

const project: Project = {
  slug: 'niki-calculator',
  name: 'Niki',
  category: { en: 'Scientific calculator · PWA', fr: 'Calculatrice scientifique · PWA' },
  year: '2026',
  role: { en: 'Personal project · design and development', fr: 'Projet personnel · design et développement' },
  stack: ['Python (Pyodide)', 'SymPy', 'JavaScript', 'Canvas 2D / 3D', 'KaTeX', 'PWA'],
  liveUrl: 'https://nikiblasco.github.io/Calculator-app-/',
  repoUrl: 'https://github.com/Nikiblasco/Calculator-app-',
  summary: {
    en: 'A scientific calculator that runs real Python in the browser: exact algebra, calculus and matrices, plus a 2D and 3D graphing engine. Installable on any phone as a PWA.',
    fr: 'Une calculatrice scientifique qui fait tourner du vrai Python dans le navigateur : algèbre exacte, calcul différentiel et matrices, avec un moteur de graphiques 2D et 3D. Installable sur n’importe quel téléphone en PWA.',
  },
  problem: [
    {
      en: 'My university courses are maths-heavy, and a phone calculator wasn’t enough. I needed exact answers, graphs and calculus in one place, in my pocket.',
      fr: 'Mes cours à l’université sont très axés sur les maths, et la calculatrice du téléphone ne suffisait pas. Il me fallait des réponses exactes, des graphiques et du calcul différentiel au même endroit, dans ma poche.',
    },
    {
      en: 'So I built my own: a calculator that solves things properly instead of rounding them, draws any function in 2D or 3D, and installs on my phone like a native app.',
      fr: 'Alors j’ai construit la mienne : une calculatrice qui résout correctement au lieu d’arrondir, trace n’importe quelle fonction en 2D ou en 3D, et s’installe sur mon téléphone comme une vraie application.',
    },
  ],
  built: [
    {
      en: 'Niki loads Python (Pyodide) and SymPy directly in the browser, so equations, integrals, derivatives, limits, series, differential equations and matrices are solved exactly, not approximated. Results are typeset like a textbook with KaTeX.',
      fr: 'Niki charge Python (Pyodide) et SymPy directement dans le navigateur : équations, intégrales, dérivées, limites, séries, équations différentielles et matrices sont résolues de façon exacte, pas approximée. Les résultats sont mis en forme comme dans un manuel avec KaTeX.',
    },
    {
      en: 'The graphing engine is written from scratch in plain JavaScript so it stays fast on older phones: functions, polar, parametric and implicit curves, shaded inequalities, sliders, and 3D surfaces and curves you can rotate with a finger.',
      fr: 'Le moteur de graphiques est écrit de zéro en JavaScript pur pour rester rapide sur les vieux téléphones : fonctions, courbes polaires, paramétriques et implicites, inéquations ombrées, curseurs, et surfaces et courbes 3D qu’on fait pivoter du doigt.',
    },
    {
      en: 'The live demo below is a lightweight version built for this site. It does the numeric work instantly in your browser; the full app adds the Python engine.',
      fr: 'La démo ci-dessous est une version allégée conçue pour ce site. Elle fait le calcul numérique instantanément dans votre navigateur. L’application complète ajoute le moteur Python.',
    },
  ],
  features: [
    {
      title: { en: 'Exact symbolic maths', fr: 'Maths symboliques exactes' },
      body: {
        en: 'Solve, factor, expand, integrate, differentiate, take limits and Taylor series, solve ODEs and work with matrices (determinant, inverse, eigenvalues).',
        fr: 'Résoudre, factoriser, développer, intégrer, dériver, calculer des limites et des séries de Taylor, résoudre des EDO et manipuler des matrices (déterminant, inverse, valeurs propres).',
      },
    },
    {
      title: { en: 'Six-tab scientific keypad', fr: 'Clavier scientifique à six onglets' },
      body: {
        en: '123, f(x), Trig, Calculus, Algebra and Matrix: 100+ keys that drop the cursor exactly where you type next, with DEG/RAD switching and history.',
        fr: '123, f(x), Trig, Calcul, Algèbre et Matrice : plus de 100 touches qui placent le curseur exactement où vous écrivez ensuite, avec bascule DEG/RAD et historique.',
      },
    },
    {
      title: { en: '2D and 3D graphing', fr: 'Graphiques 2D et 3D' },
      body: {
        en: 'Trace curves, mark zeros, peaks and intersections automatically, animate sliders, and rotate 3D surfaces like a torus or a Möbius strip. Export any graph as an image.',
        fr: 'Suivez les courbes, marquez automatiquement zéros, sommets et intersections, animez des curseurs et faites pivoter des surfaces 3D comme un tore ou un ruban de Möbius. Exportez n’importe quel graphique en image.',
      },
    },
    {
      title: { en: 'Installable PWA', fr: 'PWA installable' },
      body: {
        en: 'Add it to your home screen on iPhone or Android. It opens full-screen like a native app and keeps working offline after the first load.',
        fr: 'Ajoutez-la à l’écran d’accueil sur iPhone ou Android. Elle s’ouvre en plein écran comme une vraie application et fonctionne hors ligne après le premier chargement.',
      },
    },
  ],
  results: [
    { value: '100+', label: { en: 'Maths keys across six keypad tabs', fr: 'Touches de maths sur six onglets' } },
    { value: '11', label: { en: 'Kinds of graphs, from y = f(x) to 3D surfaces', fr: 'Types de graphiques, de y = f(x) aux surfaces 3D' } },
    { value: '26', label: { en: 'Ready-made graphs in the gallery', fr: 'Graphiques prêts à l’emploi dans la galerie' } },
  ],
  media: [
    { kind: 'image', frame: 'phone', src: '/work/niki-calculator/calc-phone.png', width: 1170, height: 2535, alt: { en: 'Solving x² − 5x + 6 = 0 on a phone', fr: 'Résolution de x² − 5x + 6 = 0 sur téléphone' } },
    { kind: 'image', frame: 'phone', src: '/work/niki-calculator/graph-2d-phone.png', width: 1170, height: 2535, alt: { en: 'A polar rose curve, r = 4cos(3θ)', fr: 'Une rosace polaire, r = 4cos(3θ)' } },
    { kind: 'image', frame: 'phone', src: '/work/niki-calculator/graph-3d-phone.png', width: 1170, height: 2535, alt: { en: 'Rotating a 3D surface on a phone', fr: 'Rotation d’une surface 3D sur téléphone' } },
    { kind: 'image', frame: 'browser', src: '/work/niki-calculator/calc-desktop.png', width: 2880, height: 1800, alt: { en: 'The full keypad and history on desktop', fr: 'Le clavier complet et l’historique sur ordinateur' } },
  ],
  calculatorDemo: true,
  previewLines: ['∫ x sin x', 'x = 2, 3', 'f′(x)', '3D'],
};

export default project;
