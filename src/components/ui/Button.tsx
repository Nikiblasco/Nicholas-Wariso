import type { ComponentProps, ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { Magnetic } from '@/components/motion/Magnetic';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'ghost';

const base =
  'group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full px-6 py-3.5 text-[0.9375rem] font-medium leading-none tracking-[-0.01em] transition-[color,background-color,border-color] duration-500 ease-out-expo';

const variants: Record<Variant, string> = {
  primary: 'bg-accent text-accent-ink hover:bg-fg',
  ghost: 'border border-line-strong text-fg hover:border-fg',
};

function Inner({ children, arrow }: { children: ReactNode; arrow: boolean }) {
  return (
    <>
      <span className="relative">{children}</span>
      {arrow && (
        <span aria-hidden="true" className="relative inline-block h-3 w-3 overflow-hidden">
          <span className="absolute inset-0 transition-transform duration-500 ease-out-expo group-hover:translate-x-full group-hover:-translate-y-full">
            ↗
          </span>
          <span className="absolute inset-0 -translate-x-full translate-y-full transition-transform duration-500 ease-out-expo group-hover:translate-x-0 group-hover:translate-y-0">
            ↗
          </span>
        </span>
      )}
    </>
  );
}

type Common = { variant?: Variant; arrow?: boolean; magnetic?: boolean; className?: string; children: ReactNode };

export function ButtonLink({
  href,
  variant = 'primary',
  arrow = true,
  magnetic = true,
  className,
  children,
  ...rest
}: Common & { href: ComponentProps<typeof Link>['href'] } & Omit<ComponentProps<typeof Link>, 'href' | 'className' | 'children'>) {
  const el = (
    <Link href={href} className={cn(base, variants[variant], className)} {...rest}>
      <Inner arrow={arrow}>{children}</Inner>
    </Link>
  );
  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}

export function ExternalButton({
  href,
  variant = 'primary',
  arrow = true,
  magnetic = true,
  className,
  children,
}: Common & { href: string }) {
  const el = (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn(base, variants[variant], className)}>
      <Inner arrow={arrow}>{children}</Inner>
    </a>
  );
  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}
