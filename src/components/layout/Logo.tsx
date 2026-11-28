import { Link } from '@/i18n/navigation';
import { site } from '@/lib/site';

export function Logo({ label }: { label: string }) {
  return (
    <Link href="/" title={label} className="group inline-flex items-center gap-3">
      <span aria-hidden="true" className="relative flex h-9 w-9 items-center justify-center rounded-full border border-line-strong font-display text-[1.05rem] leading-none tracking-[-0.04em] transition-colors duration-500 group-hover:border-accent group-hover:text-accent">
        {site.monogram}
      </span>
      <span className="sr-only text-sm font-medium tracking-[-0.01em] sm:not-sr-only">{site.shortName}</span>
    </Link>
  );
}
