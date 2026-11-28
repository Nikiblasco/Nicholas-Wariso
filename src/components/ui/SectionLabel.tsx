import { cn } from '@/lib/cn';

/** Numbered section label, e.g. "(01) Selected work" */
export function SectionLabel({ index, children, className }: { index?: string; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn('label-mono flex items-center gap-3 text-muted', className)}>
      {index && <span className="text-accent">({index})</span>}
      <span>{children}</span>
    </span>
  );
}
