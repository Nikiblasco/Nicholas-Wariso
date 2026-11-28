import { Link } from '@/i18n/navigation';
import type { Project } from '@/content/projects/types';
import { l } from '@/content/projects';

/** Full-width "Next project" link with a large hover transition. */
export function NextProject({ project, label, locale }: { project: Project; label: string; locale: string }) {
  return (
    <Link href={`/work/${project.slug}`} data-cursor="→" className="group relative block overflow-hidden border-t border-line">
      <span aria-hidden="true" className="absolute inset-0 origin-bottom scale-y-0 bg-accent transition-transform duration-700 ease-out-expo group-hover:scale-y-100 group-focus-visible:scale-y-100" />
      <span className="container-x relative flex flex-col gap-6 py-20 md:py-32">
        <span className="label-mono text-muted transition-colors duration-500 group-hover:text-accent-ink">{label}</span>
        <span className="flex items-end justify-between gap-6">
          <span className="font-display text-display-lg text-fg transition-[color,transform] duration-700 ease-out-expo group-hover:translate-x-4 group-hover:text-accent-ink">
            {project.name}
          </span>
          <span aria-hidden="true" className="font-display text-display-md text-fg transition-[color,transform] duration-700 ease-out-expo group-hover:-translate-x-2 group-hover:text-accent-ink">
            →
          </span>
        </span>
        <span className="text-muted transition-colors duration-500 group-hover:text-accent-ink/70">{l(project.category, locale)}</span>
      </span>
    </Link>
  );
}
