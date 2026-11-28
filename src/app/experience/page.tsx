import Link from 'next/link';
import type { Metadata } from 'next';
import { Reveal } from '@/components/reveal';
import { getMilestones } from '@/lib/content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Experience — education, SMIT training and hackathons',
  description:
    'Documented education, SMIT training, hackathon participation and project milestones for Muhammad Ibsam. No invented employment history.',
  alternates: { canonical: '/experience' },
};

export default function ExperiencePage() {
  const experience = getMilestones('experience');
  const education = getMilestones('education');

  const groups = [
    { label: 'Experience & participation', items: experience },
    { label: 'Education & training', items: education },
  ];

  return (
    <div className="pb-24 pt-28 md:pt-32">
      <div className="shell">
        <p className="eyebrow">Journey</p>
        <h1 className="display-1 mt-5">Experience</h1>
        <p className="lede mt-6 max-w-2xl">
          A verified record: education, SMIT training, hackathon participation and project milestones. Professional
          employment is only listed when it genuinely exists — this timeline contains none.
        </p>

        <div className="mt-14 space-y-16">
          {groups.map((group) => (
            <section key={group.label} aria-labelledby={`group-${group.label.replace(/\s+/g, '-')}`}>
              <h2
                id={`group-${group.label.replace(/\s+/g, '-')}`}
                className="border-b border-border pb-4 font-display text-2xl"
              >
                {group.label}
              </h2>
              <ol className="mt-8 space-y-0">
                {group.items.map((item, index) => (
                  <Reveal as="li" key={item.id} delay={index * 60}>
                    <div className="relative grid gap-4 border-l border-border pb-10 pl-8 md:grid-cols-[0.32fr_0.68fr] md:gap-8">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full border border-gold bg-background"
                      />
                      <div>
                        {item.period && (
                          <p className="text-xs uppercase tracking-[0.18em] text-gold/80">{item.period}</p>
                        )}
                        {item.location && <p className="mt-1 text-xs text-text-secondary">{item.location}</p>}
                      </div>
                      <div>
                        <h3 className="font-display text-2xl">{item.title}</h3>
                        <p className="mt-1 text-sm text-gold-light/80">{item.organisation}</p>
                        <p className="mt-3 text-sm leading-relaxed text-text-secondary">{item.description}</p>
                        {item.highlights.length > 0 && (
                          <ul className="mt-4 space-y-2">
                            {item.highlights.map((highlight) => (
                              <li key={highlight} className="flex gap-3 text-sm text-text-secondary">
                                <span aria-hidden="true" className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-gold" />
                                {highlight}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </Reveal>
                ))}
              </ol>
            </section>
          ))}
        </div>

        <div className="panel mt-8 flex flex-col items-start gap-4 p-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-lg text-sm text-text-secondary">
            Looking for a compact overview suitable for review? The résumé gathers this timeline with skills and selected
            projects.
          </p>
          <Link href="/resume" className="btn btn--gold">
            Open résumé
          </Link>
        </div>
      </div>
    </div>
  );
}
