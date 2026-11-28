import { getTranslations } from 'next-intl/server';
import { Reveal } from '@/components/motion/Reveal';
import { Section } from './Section';

type Item = { title: string; body: string; deliverables: string[] };

export async function Services({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'services' });
  const items = t.raw('items') as Item[];

  return (
    <Section id="services" index="02" label={t('label')} title={t('title')}>
      <ol className="border-t border-line">
        {items.map((item, i) => (
          <li key={item.title} className="group grid gap-6 border-b border-line py-10 md:grid-cols-12 md:gap-8 md:py-14">
            <Reveal className="md:col-span-3">
              <span className="label-mono text-faint transition-colors duration-500 group-hover:text-accent">{String(i + 1).padStart(2, '0')}</span>
            </Reveal>
            <Reveal className="md:col-span-5" delay={0.05}>
              <h3 className="font-display text-display-sm text-fg">{item.title}</h3>
              <p className="mt-4 max-w-[42ch] text-muted">{item.body}</p>
            </Reveal>
            <Reveal className="md:col-span-4" delay={0.1}>
              <p className="label-mono text-faint">{t('youGet')}</p>
              <ul className="mt-4 space-y-2.5">
                {item.deliverables.map((d) => (
                  <li key={d} className="flex gap-3 text-[0.9375rem] text-fg/90">
                    <span aria-hidden="true" className="mt-[0.6em] h-px w-3 shrink-0 bg-accent" />
                    {d}
                  </li>
                ))}
              </ul>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
