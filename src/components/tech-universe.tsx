'use client';

import { useMemo, useState } from 'react';
import type { Skill } from '@/lib/content';

/**
 * Interactive technology universe. Categories act as filters over the real
 * skill records; the semantic list underneath keeps the content readable by
 * assistive technology and on small screens.
 */
export function TechUniverse({ skills }: { skills: Skill[] }) {
  const categories = useMemo(() => {
    const unique: string[] = [];
    for (const skill of skills) if (!unique.includes(skill.category)) unique.push(skill.category);
    return unique;
  }, [skills]);

  const [active, setActive] = useState<string>('All');
  const visible = active === 'All' ? skills : skills.filter((skill) => skill.category === active);

  if (skills.length === 0) {
    return <p className="muted">Technology data will appear here once it is published in the studio.</p>;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <div className="flex flex-wrap gap-2 lg:flex-col lg:items-start" role="group" aria-label="Filter technologies by category">
        {['All', ...categories].map((category) => {
          const isActive = category === active;
          const total = category === 'All' ? skills.length : skills.filter((s) => s.category === category).length;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setActive(category)}
              aria-pressed={isActive}
              className={`chip w-full justify-between ${isActive ? 'chip--gold' : ''}`}
            >
              <span>{category}</span>
              <span className="tabular-nums opacity-60">{total}</span>
            </button>
          );
        })}
      </div>

      <div className="relative">
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-40" aria-hidden="true">
          <svg viewBox="0 0 400 400" className="h-full w-full">
            <circle cx="200" cy="200" r="150" fill="none" stroke="#d6ad55" strokeOpacity="0.12" />
            <circle cx="200" cy="200" r="110" fill="none" stroke="#f4d58a" strokeOpacity="0.1" />
            <circle cx="200" cy="200" r="60" fill="none" stroke="#d6ad55" strokeOpacity="0.14" />
          </svg>
        </div>
        <ul className="flex flex-wrap gap-2.5" aria-live="polite">
          {visible.map((skill) => (
            <li key={skill.id}>
              <span className="tag" title={skill.description || undefined}>
                {skill.name}
                <span className="ml-2 text-[0.62rem] uppercase tracking-[0.14em] text-gold/70">{skill.levelLabel}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm muted">
          Showing {visible.length} of {skills.length} technologies across {categories.length} disciplines. Levels describe
          hands-on project exposure — no invented percentages.
        </p>
      </div>
    </div>
  );
}
