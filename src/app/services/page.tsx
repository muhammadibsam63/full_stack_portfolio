import Link from 'next/link';
import type { Metadata } from 'next';
import { Reveal } from '@/components/reveal';
import { getServices } from '@/lib/content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Services — websites, frontend, backend, e-commerce, API and Web3',
  description:
    'Custom websites, frontend engineering, backend development, responsive applications, e-commerce, API integration and blockchain/Web3 work.',
  alternates: { canonical: '/services' },
};

export default function ServicesPage() {
  const services = getServices();

  return (
    <div className="pb-24 pt-28 md:pt-32">
      <div className="shell">
        <p className="eyebrow">Services</p>
        <h1 className="display-1 mt-5">Engineering engagements</h1>
        <p className="lede mt-6 max-w-2xl">
          Clear scope, honest capability. Each service below maps to work I actively build and can discuss in detail.
        </p>

        <ul className="mt-14 grid gap-6 md:grid-cols-2">
          {services.map((service, index) => (
            <Reveal as="li" key={service.id} delay={index * 50}>
              <article className="card flex h-full flex-col p-7">
                <span className="text-xs uppercase tracking-[0.2em] text-gold/70">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h2 className="mt-3 font-display text-2xl">{service.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-text-secondary">{service.summary}</p>
                <p className="mt-3 text-sm leading-relaxed text-text-secondary">{service.description}</p>
                {service.deliverables.length > 0 && (
                  <>
                    <h3 className="mt-6 text-xs uppercase tracking-[0.2em] text-text-primary">Typical deliverables</h3>
                    <ul className="mt-3 space-y-2">
                      {service.deliverables.map((item) => (
                        <li key={item} className="flex gap-3 text-sm text-text-secondary">
                          <span aria-hidden="true" className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-gold" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <Link href="/contact" className="btn btn--ghost btn--sm mt-auto self-start pt-3">
                  {service.ctaLabel}
                </Link>
              </article>
            </Reveal>
          ))}
        </ul>

        <div className="panel mt-16 grid gap-6 p-8 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h2 className="display-3">Not sure which service fits?</h2>
            <p className="muted mt-3 max-w-xl">
              Describe the outcome you need. I will respond with the smallest sensible scope, the trade-offs involved and
              whether I am the right developer for it.
            </p>
          </div>
          <Link href="/contact" className="btn btn--gold">
            Describe your project
          </Link>
        </div>
      </div>
    </div>
  );
}
