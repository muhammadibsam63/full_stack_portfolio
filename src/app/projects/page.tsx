import Link from 'next/link';
import type { Metadata } from 'next';
import { ProjectCard } from '@/components/project-card';
import { getCategories, getProjects } from '@/lib/content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Projects — selected full-stack, Web3 and interactive work',
  description:
    'The complete project archive: full-stack applications, frontend engineering, interactive 3D experiments, e-commerce, blockchain work and hackathon builds.',
  alternates: { canonical: '/projects' },
};

type SearchParams = Promise<{ q?: string; category?: string; sort?: string }>;

const SORTS = [
  { value: 'order', label: 'Curated order' },
  { value: 'newest', label: 'Newest first' },
  { value: 'title', label: 'Title A–Z' },
] as const;

export default async function ProjectsPage({ searchParams }: { searchParams: SearchParams }) {
  const { q = '', category = 'All', sort = 'order' } = await searchParams;
  const sortValue = SORTS.some((option) => option.value === sort) ? (sort as 'order' | 'newest' | 'title') : 'order';

  const categories = getCategories();
  const projects = getProjects({ search: q.trim() || undefined, category, sort: sortValue });
  const total = getProjects({}).length;

  return (
    <div className="section pt-28 md:pt-32">
      <div className="shell">
        <p className="eyebrow">Archive</p>
        <h1 className="display-1 mt-5">Projects</h1>
        <p className="lede mt-6 max-w-2xl">
          Every published project with its category, stack and case study. {total} project{total === 1 ? '' : 's'} available.
        </p>

        <form className="panel mt-10 grid gap-4 p-5 sm:grid-cols-[1.4fr_1fr_1fr_auto] sm:items-end" method="get" role="search">
          <div className="field">
            <label className="label" htmlFor="q">
              Search
            </label>
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Title, description or technology"
              className="input"
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="category">
              Category
            </label>
            <select id="category" name="category" defaultValue={category} className="select">
              <option value="All">All categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="sort">
              Sort
            </label>
            <select id="sort" name="sort" defaultValue={sortValue} className="select">
              {SORTS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn btn--gold h-[42px]">
            Apply
          </button>
        </form>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/projects" className={`chip ${category === 'All' ? 'chip--gold' : ''}`}>
            All
          </Link>
          {categories.map((item) => (
            <Link
              key={item}
              href={`/projects?category=${encodeURIComponent(item)}${q ? `&q=${encodeURIComponent(q)}` : ''}`}
              className={`chip ${category === item ? 'chip--gold' : ''}`}
            >
              {item}
            </Link>
          ))}
        </div>

        <p className="mt-8 text-xs uppercase tracking-[0.2em] text-text-secondary" aria-live="polite">
          {projects.length} result{projects.length === 1 ? '' : 's'}
          {q ? ` for “${q}”` : ''}
          {category !== 'All' ? ` in ${category}` : ''}
        </p>

        {projects.length === 0 ? (
          <div className="panel mt-8 p-10 text-center">
            <h2 className="font-display text-2xl">No projects match that search</h2>
            <p className="muted mt-3">Try a different keyword, or clear the filters to see the full archive.</p>
            <Link href="/projects" className="btn btn--ghost mt-6">
              Clear filters
            </Link>
          </div>
        ) : (
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => (
              <li key={project.id}>
                <ProjectCard project={project} priority={index < 3} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
