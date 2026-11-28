import Link from 'next/link';
import type { Metadata } from 'next';
import { Reveal } from '@/components/reveal';
import { getMilestones } from '@/lib/content';
import { getContent } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Muhammad Ibsam — full-stack and Web3 developer in Karachi',
  description:
    'Profile, philosophy and learning journey of Muhammad Ibsam, a full-stack web developer and blockchain/Web3 developer based in Karachi, Pakistan.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  const content = getContent();
  const education = getMilestones('education');

  return (
    <div className="pb-24 pt-28 md:pt-32">
      <div className="shell grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        <Reveal>
          <div className="media-frame aspect-[4/5]">
            <img
              src="/media/portrait.jpg"
              alt="Portrait supplied by Muhammad Ibsam"
              width={1200}
              height={1600}
              className="h-full w-full object-cover"
            />
          </div>
          <dl className="panel mt-6 space-y-3 p-6 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-text-secondary">Name</dt>
              <dd>{content.site.owner}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-text-secondary">Role</dt>
              <dd className="text-right">{content.site.role}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-text-secondary">Location</dt>
              <dd>{content.site.location}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-text-secondary">Status</dt>
              <dd className="text-right text-gold">{content.site.status}</dd>
            </div>
          </dl>
        </Reveal>

        <div>
          <p className="eyebrow">About</p>
          <h1 className="display-1 mt-5">{content.about.heading}</h1>
          <p className="lede mt-7">{content.about.intro}</p>
          <div className="mt-6 space-y-4 text-[0.98rem] leading-relaxed text-text-secondary">
            {content.about.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <blockquote className="mt-10 border-l border-gold/40 pl-6 font-display text-2xl italic leading-snug text-text-primary/90">
            “{content.about.philosophy}”
          </blockquote>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <div className="card p-6">
              <h2 className="text-xs uppercase tracking-[0.2em] text-gold">How I work</h2>
              <ul className="mt-4 space-y-3 text-sm text-text-secondary">
                {content.about.approach.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span aria-hidden="true" className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-gold" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="card p-6">
              <h2 className="text-xs uppercase tracking-[0.2em] text-gold">Currently learning</h2>
              <ul className="mt-4 space-y-3 text-sm text-text-secondary">
                {content.about.learning.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span aria-hidden="true" className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-gold" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10">
            <h2 className="display-3">Education & training</h2>
            <ol className="mt-6 space-y-4">
              {education.map((item) => (
                <li key={item.id} className="card p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl">{item.title}</h3>
                    {item.period && <span className="text-xs uppercase tracking-[0.16em] text-text-secondary">{item.period}</span>}
                  </div>
                  <p className="mt-1 text-sm text-gold-light/80">{item.organisation}</p>
                  <p className="mt-3 text-sm leading-relaxed text-text-secondary">{item.description}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/resume" className="btn btn--gold">
              View résumé
            </Link>
            <Link href="/contact" className="btn btn--ghost">
              Get in touch
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
