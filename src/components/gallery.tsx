'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export type GalleryImage = { src: string; alt: string; caption?: string };

/**
 * Screenshot gallery with an accessible fullscreen lightbox:
 * arrow-key / button navigation, Escape to close, focus trapping and
 * focus restoration to the triggering thumbnail.
 */
export function Gallery({ images, title }: { images: GalleryImage[]; title: string }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const triggers = useRef<Array<HTMLButtonElement | null>>([]);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const lastIndex = images.length - 1;

  const close = useCallback(() => {
    const index = openIndex;
    setOpenIndex(null);
    if (index !== null) triggers.current[index]?.focus();
  }, [openIndex]);

  const step = useCallback(
    (delta: number) => {
      setOpenIndex((current) => {
        if (current === null) return current;
        const next = current + delta;
        if (next < 0) return lastIndex;
        if (next > lastIndex) return 0;
        return next;
      });
    },
    [lastIndex],
  );

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        step(1);
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        step(-1);
      }
      if (event.key === 'Tab') {
        // Keep focus inside the dialog while it is open.
        const dialog = closeRef.current?.closest('[role="dialog"]');
        if (!dialog) return;
        const focusable = dialog.querySelectorAll<HTMLElement>('button, [href], [tabindex]:not([tabindex="-1"])');
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [openIndex, close, step]);

  if (images.length === 0) return null;
  const active = openIndex === null ? null : images[openIndex];

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((image, index) => (
          <li key={`${image.src}-${index}`}>
            <button
              type="button"
              ref={(node) => {
                triggers.current[index] = node;
              }}
              onClick={() => setOpenIndex(index)}
              className="group block w-full overflow-hidden rounded-lg border border-border bg-surface text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              aria-label={`Open image ${index + 1} of ${images.length}: ${image.alt}`}
            >
              <span className="block aspect-[16/10] overflow-hidden">
                <img
                  src={image.src}
                  alt={image.alt}
                  loading={index < 2 ? 'eager' : 'lazy'}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </span>
              {image.caption && (
                <span className="block px-4 py-3 text-xs text-text-secondary">{image.caption}</span>
              )}
            </button>
          </li>
        ))}
      </ul>

      {active && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} image viewer`}
          className="lightbox"
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div className="relative flex w-full max-w-6xl flex-col items-center gap-4">
            <img src={active.src} alt={active.alt} className="max-h-[76vh] w-auto max-w-full rounded-lg object-contain" />
            <div className="flex w-full items-center justify-between gap-4 text-sm text-text-secondary">
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => step(-1)} aria-label="Previous image">
                ← Prev
              </button>
              <p className="text-center">
                <span className="text-text-primary">
                  {openIndex! + 1} / {images.length}
                </span>
                {active.caption ? ` — ${active.caption}` : ''}
              </p>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => step(1)} aria-label="Next image">
                Next →
              </button>
            </div>
            <button
              type="button"
              ref={closeRef}
              onClick={close}
              className="btn btn--ghost btn--sm absolute right-0 top-0"
              aria-label="Close image viewer"
            >
              Close ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
}
