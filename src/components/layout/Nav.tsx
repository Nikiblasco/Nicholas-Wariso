'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { AnimatePresence, m } from 'motion/react';
import { Link, usePathname } from '@/i18n/navigation';
import { site } from '@/lib/site';
import { cn } from '@/lib/cn';
import { Logo } from './Logo';
import { LocaleSwitch } from './LocaleSwitch';
import { Magnetic } from '@/components/motion/Magnetic';

const links = [
  { href: '/#work', key: 'work' },
  { href: '/#services', key: 'services' },
  { href: '/about', key: 'about' },
  { href: '/contact', key: 'contact' },
] as const;

export function Nav() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Hide on scroll down, show on scroll up
  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - last;
        if (Math.abs(delta) > 6) {
          setHidden(delta > 0 && y > 120);
          last = y;
        }
        setScrolled(y > 24);
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menu on route change
  useEffect(() => setOpen(false), [pathname]);

  // Escape closes, focus moves into the menu, scroll locks
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    html.style.overflow = 'hidden';
    menuRef.current?.querySelector<HTMLElement>('a')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (e.key === 'Tab' && menuRef.current) {
        const items = Array.from(menuRef.current.querySelectorAll<HTMLElement>('a, button'));
        const all = [toggleRef.current!, ...items];
        const i = all.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          all[all.length - 1].focus();
        } else if (!e.shiftKey && i === all.length - 1) {
          e.preventDefault();
          all[0].focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      html.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-500 ease-out-expo',
          hidden && !open ? '-translate-y-full' : 'translate-y-0',
          scrolled && !open ? 'border-b border-line bg-[rgba(10,10,11,0.72)] backdrop-blur-md' : 'border-b border-transparent',
        )}
      >
        <div className="container-x flex h-[var(--nav-h)] items-center justify-between gap-6">
          <Logo label={t('home')} />

          <nav aria-label={t('primary')} className="hidden md:block">
            <ul className="flex items-center gap-8">
              {links.map((l) => {
                const active = l.href === pathname;
                return (
                  <li key={l.key}>
                    <Link
                      href={l.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'group relative text-sm tracking-[-0.01em] transition-colors hover:text-fg',
                        active ? 'text-fg' : 'text-muted',
                      )}
                    >
                      {t(l.key)}
                      <span
                        aria-hidden="true"
                        className={cn(
                          'absolute -bottom-1 left-0 h-px w-full origin-left bg-accent transition-transform duration-500 ease-out-expo',
                          active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100',
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-5">
            <LocaleSwitch className="hidden md:inline-flex" />
            <Magnetic className="hidden md:inline-block">
              <a
                href={site.links.calendly}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2.5 text-sm font-medium leading-none text-accent-ink transition-colors duration-500 hover:bg-fg"
              >
                {t('bookCall')}
              </a>
            </Magnetic>
            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
              className="label-mono flex h-10 items-center gap-2 rounded-full border border-line-strong px-4 md:hidden"
            >
              <span>{open ? t('close') : t('menu')}</span>
              <span aria-hidden="true" className="relative block h-2 w-3">
                <span className={cn('absolute left-0 top-0 h-px w-full bg-fg transition-transform duration-300', open && 'translate-y-[3.5px] rotate-45')} />
                <span className={cn('absolute bottom-0 left-0 h-px w-full bg-fg transition-transform duration-300', open && '-translate-y-[3.5px] -rotate-45')} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <m.div
            id="mobile-menu"
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label={t('menu')}
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-40 flex flex-col bg-bg pt-[var(--nav-h)] md:hidden"
          >
            <nav aria-label={t('primary')} className="container-x flex flex-1 flex-col justify-center">
              <ul className="space-y-1">
                {links.map((l, i) => (
                  <li key={l.key} className="overflow-hidden border-b border-line">
                    <m.span
                      className="block"
                      initial={{ y: '100%' }}
                      animate={{ y: 0 }}
                      transition={{ duration: 0.7, delay: 0.1 + i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <Link href={l.href} onClick={() => setOpen(false)} className="flex items-baseline justify-between py-4 font-display text-5xl tracking-[-0.03em]">
                        {t(l.key)}
                        <span className="label-mono text-faint">0{i + 1}</span>
                      </Link>
                    </m.span>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="container-x flex items-center justify-end pb-10">
              <a href={site.links.calendly} target="_blank" rel="noopener noreferrer" className="rounded-full bg-accent px-5 py-3 text-sm font-medium text-accent-ink">
                {t('bookCall')}
              </a>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
