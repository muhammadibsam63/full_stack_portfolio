'use client';

import { useEffect, useRef } from 'react';

/**
 * GSAP entrance choreography for the hero. Everything runs inside a
 * gsap.context() so a single revert() kills tweens, ScrollTriggers and inline
 * styles on unmount. Reduced-motion users get the final state immediately.
 */
export function HeroMotion({ children }: { children: React.ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = scope.current;
    if (!root) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      root.querySelectorAll<HTMLElement>('[data-hero-item]').forEach((item) => {
        item.style.opacity = '1';
        item.style.transform = 'none';
      });
      return;
    }

    let context: { revert: () => void } | undefined;
    let cancelled = false;

    (async () => {
      try {
        const { gsap } = await import('gsap');
        if (cancelled) return;
        context = gsap.context(() => {
          gsap.set('[data-hero-item]', { opacity: 0, y: 26 });
          gsap.to('[data-hero-item]', {
            opacity: 1,
            y: 0,
            duration: 1.05,
            stagger: 0.09,
            ease: 'power3.out',
            delay: 0.1,
            clearProps: 'transform',
          });
          gsap.from('[data-hero-line]', {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 1.2,
            ease: 'power3.inOut',
            delay: 0.35,
          });
        }, root);
      } catch {
        root.querySelectorAll<HTMLElement>('[data-hero-item]').forEach((item) => {
          item.style.opacity = '1';
        });
      }
    })();

    return () => {
      cancelled = true;
      context?.revert();
    };
  }, []);

  return <div ref={scope}>{children}</div>;
}

/** Scroll-triggered line reveal for editorial statements. */
export function StatementReveal({ lines }: { lines: string[] }) {
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let context: { revert: () => void } | undefined;
    let cancelled = false;

    (async () => {
      try {
        const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);
        context = gsap.context(() => {
          gsap.from('[data-statement-line]', {
            yPercent: 105,
            opacity: 0,
            duration: 1.15,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: { trigger: root, start: 'top 82%', once: true },
          });
        }, root);
      } catch {
        /* Animation is progressive enhancement only. */
      }
    })();

    return () => {
      cancelled = true;
      context?.revert();
    };
  }, []);

  return (
    <div ref={scope}>
      {lines.map((line) => (
        <span key={line} className="block overflow-hidden">
          <span data-statement-line className="block">
            {line}
          </span>
        </span>
      ))}
    </div>
  );
}
