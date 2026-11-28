import { getTranslations } from 'next-intl/server';
import { site } from '@/lib/site';
import { testimonials } from '@/content/testimonials';
import { l } from '@/content/projects';
import { Reveal } from '@/components/motion/Reveal';
import { Section } from './Section';

/** Hidden until site.showTestimonials is true AND real quotes exist. Never invent any. */
export async function Testimonials({ locale }: { locale: string }) {
  if (!site.showTestimonials || testimonials.length === 0) return null;
  const t = await getTranslations({ locale, namespace: 'testimonials' });
  return (
    <Section id="testimonials" label={t('label')} title={t('title')}>
      <ul className="grid gap-16 md:grid-cols-2">
        {testimonials.map((q, i) => (
          <li key={q.name}>
            <Reveal delay={i * 0.08}>
              <figure>
                <blockquote className="font-display text-display-sm text-fg">“{l(q.quote, locale)}”</blockquote>
                <figcaption className="label-mono mt-6 text-muted">
                  {q.name} · {l(q.role, locale)}
                </figcaption>
              </figure>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
