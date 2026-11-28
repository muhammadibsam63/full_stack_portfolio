'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { NavItem } from '@/lib/content';

type Props = {
  nav: NavItem[];
  brand: string;
  cta: { label: string; href: string };
};

export function SiteHeader({ nav, brand, cta }: Props) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close on navigation.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Body scroll lock + Escape + focus management while the mobile menu is open.
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      panelRef.current?.querySelector<HTMLElement>('a, button')?.focus();
    }, 30);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
      if (event.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>('a, button');
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <header className="site-header" data-scrolled={scrolled}>
        <div className="shell flex h-full items-center justify-between gap-6">
          <Link href="/" className="group flex items-center gap-3" aria-label={`${brand} — home`}>
            <span
              aria-hidden="true"
              className="grid h-9 w-9 place-items-center border border-gold/50 font-display text-sm text-gold transition-colors group-hover:border-gold"
            >
              IB
            </span>
            <span className="font-display text-[1.05rem] tracking-[0.18em] text-text-primary">
              IBSAM<span className="text-gold">®</span> <span className="hidden text-[0.7rem] tracking-[0.32em] text-text-secondary sm:inline">TECH</span>
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            {nav.map((item) => (
              <Link key={item.id} href={item.href} className="nav-link" data-active={isActive(item.href)}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <Link href={cta.href} className="btn btn--gold btn--sm">
              {cta.label}
            </Link>
          </div>

          <button
            ref={triggerRef}
            type="button"
            className="relative z-[90] flex h-11 w-11 items-center justify-center border border-border text-text-primary transition-colors hover:border-gold/60 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            <span aria-hidden="true" className="relative block h-3 w-5">
              <span
                className="absolute left-0 h-px w-full bg-current transition-transform duration-300"
                style={{ top: open ? '6px' : '0', transform: open ? 'rotate(45deg)' : 'none' }}
              />
              <span
                className="absolute left-0 h-px w-full bg-current transition-opacity duration-200"
                style={{ top: '6px', opacity: open ? 0 : 1 }}
              />
              <span
                className="absolute left-0 h-px w-full bg-current transition-transform duration-300"
                style={{ top: open ? '6px' : '12px', transform: open ? 'rotate(-45deg)' : 'none' }}
              />
            </span>
          </button>
        </div>
      </header>

      {open && (
        <div
          id="mobile-menu"
          ref={panelRef}
          className="mobile-panel lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
        >
          <div className="flex items-center justify-between">
            <span className="font-display text-sm tracking-[0.28em] text-gold">IBSAM® TECH</span>
            <button type="button" className="btn btn--ghost btn--sm" onClick={close} aria-label="Close menu">
              Close
            </button>
          </div>

          <nav aria-label="Mobile" className="mt-10 flex flex-1 flex-col gap-1">
            {nav.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                onClick={close}
                className="flex min-h-[56px] items-center justify-between border-b border-white/5 py-3 font-display text-2xl text-text-primary transition-colors hover:text-gold"
                data-active={isActive(item.href)}
              >
                {item.label}
                <span aria-hidden="true" className="text-sm text-gold">
                  →
                </span>
              </Link>
            ))}
          </nav>

          <div className="mt-8 flex flex-col gap-3">
            <Link href={cta.href} onClick={close} className="btn btn--gold w-full">
              {cta.label}
            </Link>
            <Link href="/resume" onClick={close} className="btn btn--ghost w-full">
              Download CV
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
