import { getTranslations } from 'next-intl/server';
import { Section } from './Section';
import { StackGrid, type Tool } from './StackGrid';

/** Brand-inspired glow colors, lightened where needed so they read on near-black. */
const STACK: { name: string; color: string; kind: { en: string; fr: string } }[] = [
  { name: 'React', color: '#61DAFB', kind: { en: 'UI library', fr: 'Bibliothèque UI' } },
  { name: 'Next.js', color: '#F5F5F0', kind: { en: 'Framework', fr: 'Framework' } },
  { name: 'Astro', color: '#FF7A2E', kind: { en: 'Static sites', fr: 'Sites statiques' } },
  { name: 'TypeScript', color: '#4F8EF7', kind: { en: 'Language', fr: 'Langage' } },
  { name: 'Tailwind', color: '#38BDF8', kind: { en: 'Styling', fr: 'Styles' } },
  { name: 'Node.js', color: '#7CC36A', kind: { en: 'Runtime', fr: 'Environnement' } },
  { name: 'PostgreSQL', color: '#7B9CF0', kind: { en: 'Database', fr: 'Base de données' } },
  { name: 'Supabase', color: '#3ECF8E', kind: { en: 'Backend', fr: 'Backend' } },
  { name: 'Python', color: '#FFD43B', kind: { en: 'AI and data', fr: 'IA et données' } },
  { name: 'Stripe', color: '#8B84FF', kind: { en: 'Payments', fr: 'Paiements' } },
  { name: 'REST APIs', color: '#C6F36B', kind: { en: 'Integrations', fr: 'Intégrations' } },
  { name: 'Chart.js', color: '#FF6F8E', kind: { en: 'Data viz', fr: 'Visualisation' } },
];

export async function Stack({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'stack' });
  const lang = locale === 'fr' ? 'fr' : 'en';
  const tools: Tool[] = STACK.map((s) => ({ name: s.name, color: s.color, kind: s.kind[lang] }));

  return (
    <Section id="stack" index="04" label={t('label')} title={t('title')}>
      <p className="label-mono mb-6 hidden text-faint md:block">{t('hint')}</p>
      <StackGrid tools={tools} />
    </Section>
  );
}
