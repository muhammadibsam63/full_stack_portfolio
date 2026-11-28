import Link from 'next/link';
import type { Metadata } from 'next';
import { Reveal } from '@/components/reveal';
import { getSkills } from '@/lib/content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Skills — frontend, backend, database, Web3 and creative development',
  description:
    'Technical skills grouped by discipline: frontend, backend, databases, blockchain/Web3, creative development and tooling. No invented proficiency percentages.',
  alternates: { canonical: '/skills' },
};

export default function SkillsPage() {
  const skills = getSkills();
  const groups = skills.reduce<Record<string, typeof skills>>((acc, skill) => {
    acc[skill.category] = acc[skill.category] ?? [];
    acc[skill.category].push(skill);
    return acc;
  }, {});

  return (
    <div className="pb-24 pt-28 md:pt-32">
      <div className="shell">
        <p className="eyebrow">Capabilities</p>
        <h1 className="display-1 mt-5">Skills</h1>
        <p className="lede mt-6 max-w-2xl">
          Grouped by discipline and described honestly — each skill reflects work in this repository, training completed, or
          hands-on project use. No percentage scores.
        </p>

        <div className="mt-14 space-y-14">
          {Object.entries(groups).map(([category, items]) => (
            <section key={category} aria-labelledby={`cat-${category}`}>
              <div className="flex items-baseline justify-between gap-4 border-b border-border pb-4">
                <h2 id={`cat-${category}`} className="display-3">
                  {category}
                </h2>
                <span className="text-xs uppercase tracking-[0.18em] text-text-secondary">{items.length} skills</span>
              </div>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((skill, index) => (
                  <Reveal as="li" key={skill.id} delay={index * 40}>
                    <div className="card h-full p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-lg">{skill.name}</h3>
                        <span className="tag shrink-0">{skill.levelLabel}</span>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-text-secondary">{skill.description}</p>
                    </div>
                  </Reveal>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="panel mt-16 flex flex-col items-start gap-4 p-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-lg text-sm text-text-secondary">
            Need the full technical picture in a single document? The résumé collects skills, education and selected projects.
          </p>
          <Link href="/resume" className="btn btn--gold">
            Open résumé
          </Link>
        </div>
      </div>
    </div>
  );
}
