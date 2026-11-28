import type { ReactNode } from 'react';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { RevealText } from '@/components/motion/Reveal';
import { cn } from '@/lib/cn';

/** Shared section shell: hairline top, numbered label on the left, headline on the right. */
export function Section({
  id,
  index,
  label,
  title,
  intro,
  children,
  className,
}: {
  id?: string;
  index?: string;
  label: string;
  title: string;
  intro?: string;
  children: ReactNode;
  className?: string;
}) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section id={id} aria-labelledby={headingId} className={cn('relative scroll-mt-20 py-24 md:py-36', className)}>
      <div className="container-x">
        <div className="grid gap-6 border-t border-line pt-8 md:grid-cols-12 md:gap-8">
          <SectionLabel index={index} className="md:col-span-3">
            {label}
          </SectionLabel>
          <div className="md:col-span-9">
            <RevealText id={headingId} text={title} className="max-w-[18ch] font-display text-display-lg text-fg" />
            {intro && <p className="mt-8 max-w-[52ch] text-lead text-muted">{intro}</p>}
          </div>
        </div>
        <div className="mt-16 md:mt-24">{children}</div>
      </div>
    </section>
  );
}
