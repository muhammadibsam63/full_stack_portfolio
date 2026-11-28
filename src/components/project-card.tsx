import Link from 'next/link';
import type { Project } from '@/lib/content';

export function ProjectCard({ project, priority = false }: { project: Project; priority?: boolean }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface transition-colors hover:border-gold/40">
      <Link href={`/projects/${project.slug}`} className="block focus-visible:outline-none">
        <div className="media-frame aspect-[16/10] rounded-none border-0 border-b border-border">
          {project.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={project.thumbnail}
              alt={`${project.title} preview`}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
            />
          ) : (
            <div className="media-fallback">
              <span>
                {project.title}
                <span className="mt-2 block text-[0.68rem] uppercase tracking-[0.2em] text-text-secondary">
                  {project.category}
                </span>
              </span>
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip chip--gold">{project.category}</span>
          {project.featured && <span className="chip">Featured</span>}
          {project.year && <span className="chip">{project.year}</span>}
        </div>

        <h3 className="font-display text-xl leading-snug sm:text-2xl">
          <Link href={`/projects/${project.slug}`} className="transition-colors hover:text-gold-light">
            {project.title}
          </Link>
        </h3>

        <p className="text-sm leading-relaxed text-text-secondary">{project.shortDescription}</p>

        {project.technologies.length > 0 && (
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[0.72rem] text-text-secondary" aria-label="Technology stack">
            {project.technologies.slice(0, 5).map((tech) => (
              <li key={tech} className="tag">
                {tech}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-4 pt-2">
          <Link href={`/projects/${project.slug}`} className="link-underline">
            Case study <span aria-hidden="true">→</span>
          </Link>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="text-[0.8rem] text-text-secondary transition-colors hover:text-gold"
            >
              Live demo ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
