import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Gallery, type GalleryImage } from '@/components/gallery';
import { ProjectCard } from '@/components/project-card';
import { getAdjacentProjects, getProjectBySlug, getRelatedProjects } from '@/lib/content';

export const dynamic = 'force-dynamic';

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: 'Project not found' };
  return {
    title: project.seoTitle || `${project.title} — ${project.category}`,
    description: project.seoDescription || project.shortDescription,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: project.seoTitle || project.title,
      description: project.seoDescription || project.shortDescription,
      images: project.thumbnail ? [{ url: project.thumbnail }] : undefined,
      type: 'article',
    },
  };
}

const SECTIONS = [
  { key: 'purpose', label: 'Purpose' },
  { key: 'problem', label: 'Challenge' },
  { key: 'solution', label: 'Solution' },
  { key: 'architecture', label: 'Architecture' },
  { key: 'process', label: 'Development process' },
  { key: 'learnings', label: 'Challenges & learnings' },
] as const;

export default async function ProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const related = getRelatedProjects(project, 3);
  const { previous, next } = getAdjacentProjects(project.slug);
  const gallery: GalleryImage[] = project.gallery.map((src, index) => ({
    src,
    alt: `${project.title} visual ${index + 1}`,
    caption: `${project.title} — visual ${index + 1}`,
  }));

  const sections = SECTIONS.filter((section) => project[section.key].trim().length > 0);

  return (
    <article className="pb-24 pt-28 md:pt-32">
      {/* Hero */}
      <header className="shell">
        <nav aria-label="Breadcrumb" className="text-xs uppercase tracking-[0.18em] text-text-secondary">
          <Link href="/projects" className="hover:text-gold">
            Projects
          </Link>
          <span aria-hidden="true"> / </span>
          <span className="text-gold/80">{project.category}</span>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="tag">{project.category}</span>
              {project.year && <span className="tag">{project.year}</span>}
              {project.featured && <span className="chip chip--gold">Featured</span>}
            </div>
            <h1 className="display-1 mt-6">{project.title}</h1>
            <p className="lede mt-6 max-w-2xl">{project.shortDescription}</p>
            {project.role && (
              <p className="mt-6 text-xs uppercase tracking-[0.2em] text-text-secondary">Role · {project.role}</p>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              {project.liveUrl && (
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn--gold">
                  Live demo ↗
                </a>
              )}
              {project.repoUrl && (
                <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">
                  Source repository ↗
                </a>
              )}
              <Link href="/contact" className="btn btn--ghost">
                Discuss a similar build
              </Link>
            </div>
          </div>
          <div className="media-frame aspect-[4/3]">
            {project.thumbnail ? (
              <img
                src={project.thumbnail}
                alt={`${project.title} cover`}
                className="h-full w-full object-cover"
                width={1600}
                height={1000}
              />
            ) : (
              <div className="media-fallback">{project.title}</div>
            )}
          </div>
        </div>
      </header>

      {/* Overview + stack */}
      <div className="shell mt-16 grid gap-12 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-12">
          <section aria-labelledby="overview-heading">
            <h2 id="overview-heading" className="display-3">
              Overview
            </h2>
            <div className="mt-5 space-y-4 text-[0.98rem] leading-relaxed text-text-secondary">
              {project.fullDescription
                .split('\n')
                .filter((line) => line.trim())
                .map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
            </div>
          </section>

          {project.features.length > 0 && (
            <section aria-labelledby="features-heading">
              <h2 id="features-heading" className="display-3">
                Main features
              </h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {project.features.map((feature) => (
                  <li key={feature} className="flex gap-3 text-sm leading-relaxed text-text-secondary">
                    <span aria-hidden="true" className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-gold" />
                    {feature}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {sections.map((section) => (
            <section key={section.key} aria-labelledby={`${section.key}-heading`}>
              <h2 id={`${section.key}-heading`} className="display-3">
                {section.label}
              </h2>
              <div className="mt-5 space-y-4 text-[0.98rem] leading-relaxed text-text-secondary">
                {project[section.key]
                  .split('\n')
                  .filter((line) => line.trim())
                  .map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
              </div>
            </section>
          ))}
        </div>

        <aside className="space-y-6">
          <div className="panel p-6">
            <h2 className="text-xs uppercase tracking-[0.2em] text-gold">Technology stack</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <li key={tech} className="tag">
                  {tech}
                </li>
              ))}
            </ul>
          </div>
          <div className="panel p-6">
            <h2 className="text-xs uppercase tracking-[0.2em] text-gold">Project facts</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-text-secondary">Category</dt>
                <dd>{project.category}</dd>
              </div>
              {project.role && (
                <div className="flex justify-between gap-4">
                  <dt className="text-text-secondary">Role</dt>
                  <dd className="text-right">{project.role}</dd>
                </div>
              )}
              {project.year && (
                <div className="flex justify-between gap-4">
                  <dt className="text-text-secondary">Year</dt>
                  <dd>{project.year}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-text-secondary">Demo</dt>
                <dd>{project.liveUrl ? 'Available' : 'Not published'}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-text-secondary">Repository</dt>
                <dd>{project.repoUrl ? 'Available' : 'Private'}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>

      {/* Gallery */}
      {gallery.length > 0 && (
        <section className="shell mt-16" aria-labelledby="gallery-heading">
          <h2 id="gallery-heading" className="display-3">
            Visual gallery
          </h2>
          <p className="mt-3 text-sm text-text-secondary">
            Select an image to open the fullscreen viewer. Use the arrow keys to move between images.
          </p>
          <div className="mt-8">
            <Gallery images={gallery} title={project.title} />
          </div>
        </section>
      )}

      {/* Adjacent navigation */}
      <nav className="shell mt-16 grid gap-4 border-t border-border pt-8 sm:grid-cols-2" aria-label="Project navigation">
        {previous ? (
          <Link href={`/projects/${previous.slug}`} className="card p-5">
            <span className="text-xs uppercase tracking-[0.2em] text-text-secondary">← Previous</span>
            <span className="mt-2 block font-display text-xl">{previous.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/projects/${next.slug}`} className="card p-5 sm:text-right">
            <span className="text-xs uppercase tracking-[0.2em] text-text-secondary">Next →</span>
            <span className="mt-2 block font-display text-xl">{next.title}</span>
          </Link>
        ) : (
          <span />
        )}
      </nav>

      {/* Related */}
      {related.length > 0 && (
        <section className="shell mt-20" aria-labelledby="related-heading">
          <h2 id="related-heading" className="display-3">
            Related projects
          </h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <li key={item.id}>
                <ProjectCard project={item} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="shell mt-20">
        <div className="panel p-8 text-center sm:p-12">
          <h2 className="display-3">Have a project like this in mind?</h2>
          <p className="muted mx-auto mt-4 max-w-xl">
            Share the scope and I will reply with an honest assessment of fit, timeline and approach.
          </p>
          <Link href="/contact" className="btn btn--gold mt-8">
            Start a conversation
          </Link>
        </div>
      </section>
    </article>
  );
}
