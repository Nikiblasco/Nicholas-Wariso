import { getTranslations } from 'next-intl/server';
import { Reveal } from '@/components/motion/Reveal';
import { Section } from './Section';

type Step = { title: string; time: string; body: string };

export async function Process({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'process' });
  const steps = t.raw('steps') as Step[];

  return (
    <Section id="process" index="03" label={t('label')} title={t('title')}>
      <ol className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.title} className="flex flex-col bg-bg p-6 md:p-8">
            <Reveal delay={i * 0.08} className="flex h-full flex-col">
              <div className="flex items-center justify-between">
                <span className="font-display text-5xl leading-none text-fg">{String(i + 1).padStart(2, '0')}</span>
                <span className="label-mono rounded-full border border-line px-2.5 py-1 text-accent">{s.time}</span>
              </div>
              {/* Progress rail */}
              <div aria-hidden="true" className="relative mt-8 h-px bg-line">
                <span className="absolute inset-y-0 left-0 bg-accent" style={{ width: `${((i + 1) / steps.length) * 100}%` }} />
              </div>
              <h3 className="mt-8 text-xl font-medium tracking-[-0.01em] text-fg">{s.title}</h3>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{s.body}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
