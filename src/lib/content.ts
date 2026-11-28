import { all, get, count } from './db';
import { parseList } from './utils';

export type Project = {
  id: number;
  title: string;
  slug: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  purpose: string;
  problem: string;
  solution: string;
  architecture: string;
  process: string;
  learnings: string;
  features: string[];
  technologies: string[];
  thumbnail: string | null;
  gallery: string[];
  liveUrl: string | null;
  repoUrl: string | null;
  role: string | null;
  year: string | null;
  featured: boolean;
  displayOrder: number;
  status: string;
  seoTitle: string | null;
  seoDescription: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};

export type Skill = {
  id: number;
  name: string;
  category: string;
  levelLabel: string;
  description: string;
  displayOrder: number;
  status: string;
};

export type Milestone = {
  id: number;
  title: string;
  organisation: string;
  kind: string;
  location: string | null;
  period: string | null;
  description: string;
  highlights: string[];
  displayOrder: number;
  status: string;
};

export type Service = {
  id: number;
  title: string;
  slug: string;
  summary: string;
  description: string;
  deliverables: string[];
  ctaLabel: string;
  displayOrder: number;
  status: string;
};

export type LabExperiment = {
  id: number;
  title: string;
  slug: string;
  summary: string;
  description: string;
  kind: string;
  accent: string;
  tech: string[];
  displayOrder: number;
  status: string;
};

export type NavItem = { id: number; label: string; href: string; placement: string; displayOrder: number };

type Raw = Record<string, unknown>;

const str = (value: unknown, fallback = ''): string => (typeof value === 'string' ? value : fallback);
const num = (value: unknown, fallback = 0): number => (typeof value === 'number' ? value : Number(value) || fallback);

export function mapProject(row: Raw): Project {
  return {
    id: num(row.id),
    title: str(row.title),
    slug: str(row.slug),
    category: str(row.category, 'Full-Stack'),
    shortDescription: str(row.short_description),
    fullDescription: str(row.full_description),
    purpose: str(row.purpose),
    problem: str(row.problem),
    solution: str(row.solution),
    architecture: str(row.architecture),
    process: str(row.process),
    learnings: str(row.learnings),
    features: parseList(row.features),
    technologies: parseList(row.technologies),
    thumbnail: (row.thumbnail as string) || null,
    gallery: parseList(row.gallery),
    liveUrl: (row.live_url as string) || null,
    repoUrl: (row.repo_url as string) || null,
    role: (row.role as string) || null,
    year: (row.year as string) || null,
    featured: num(row.featured) === 1,
    displayOrder: num(row.display_order),
    status: str(row.status, 'draft'),
    seoTitle: (row.seo_title as string) || null,
    seoDescription: (row.seo_description as string) || null,
    createdAt: str(row.created_at),
    updatedAt: str(row.updated_at),
    publishedAt: (row.published_at as string) || null,
  };
}

export function mapSkill(row: Raw): Skill {
  return {
    id: num(row.id),
    name: str(row.name),
    category: str(row.category, 'Frontend'),
    levelLabel: str(row.level_label, 'Project experience'),
    description: str(row.description),
    displayOrder: num(row.display_order),
    status: str(row.status, 'published'),
  };
}

export function mapMilestone(row: Raw): Milestone {
  return {
    id: num(row.id),
    title: str(row.title),
    organisation: str(row.organisation),
    kind: str(row.kind, 'milestone'),
    location: (row.location as string) || null,
    period: (row.period as string) || null,
    description: str(row.description),
    highlights: parseList(row.highlights),
    displayOrder: num(row.display_order),
    status: str(row.status, 'published'),
  };
}

export function mapService(row: Raw): Service {
  return {
    id: num(row.id),
    title: str(row.title),
    slug: str(row.slug),
    summary: str(row.summary),
    description: str(row.description),
    deliverables: parseList(row.deliverables),
    ctaLabel: str(row.cta_label, 'Start a project'),
    displayOrder: num(row.display_order),
    status: str(row.status, 'published'),
  };
}

export function mapLab(row: Raw): LabExperiment {
  return {
    id: num(row.id),
    title: str(row.title),
    slug: str(row.slug),
    summary: str(row.summary),
    description: str(row.description),
    kind: str(row.kind),
    accent: str(row.accent, '#d6ad55'),
    tech: parseList(row.tech),
    displayOrder: num(row.display_order),
    status: str(row.status, 'published'),
  };
}

export function getProjects(options: {
  includeDrafts?: boolean;
  category?: string;
  search?: string;
  sort?: 'order' | 'newest' | 'title';
  featuredOnly?: boolean;
  limit?: number;
} = {}): Project[] {
  const where: string[] = [];
  const params: unknown[] = [];
  if (!options.includeDrafts) where.push("status = 'published'");
  if (options.category && options.category !== 'All') {
    where.push('category = ?');
    params.push(options.category);
  }
  if (options.featuredOnly) where.push('featured = 1');
  if (options.search) {
    where.push('(title LIKE ? OR short_description LIKE ? OR technologies LIKE ?)');
    const term = `%${options.search}%`;
    params.push(term, term, term);
  }
  const orderBy =
    options.sort === 'newest'
      ? 'datetime(created_at) DESC'
      : options.sort === 'title'
        ? 'title COLLATE NOCASE ASC'
        : 'featured DESC, display_order ASC, id DESC';
  const limit = options.limit ? ` LIMIT ${Math.max(1, Math.min(200, options.limit))}` : '';
  const rows = all<Raw>(
    `SELECT * FROM projects ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY ${orderBy}${limit}`,
    params,
  );
  return rows.map(mapProject);
}

export function getProjectBySlug(slug: string, includeDrafts = false): Project | null {
  const row = get<Raw>(
    `SELECT * FROM projects WHERE slug = ?${includeDrafts ? '' : " AND status = 'published'"}`,
    [slug],
  );
  return row ? mapProject(row) : null;
}

export function getRelatedProjects(project: Project, limit = 3): Project[] {
  return getProjects({ limit: 12 })
    .filter((item) => item.id !== project.id)
    .sort((a, b) => {
      const score = (candidate: Project) =>
        (candidate.category === project.category ? 2 : 0) +
        candidate.technologies.filter((tech) => project.technologies.includes(tech)).length;
      return score(b) - score(a);
    })
    .slice(0, limit);
}

export function getAdjacentProjects(slug: string): { previous: Project | null; next: Project | null } {
  const projects = getProjects({ sort: 'order' });
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) return { previous: null, next: null };
  return {
    previous: index > 0 ? projects[index - 1] : null,
    next: index < projects.length - 1 ? projects[index + 1] : null,
  };
}

export function getSkills(options: { includeDrafts?: boolean } = {}): Skill[] {
  return all<Raw>(
    `SELECT * FROM skills ${options.includeDrafts ? '' : "WHERE status = 'published'"} ORDER BY display_order ASC, id ASC`,
  ).map(mapSkill);
}

export function getMilestones(table: 'experience' | 'education', options: { includeDrafts?: boolean } = {}): Milestone[] {
  return all<Raw>(
    `SELECT * FROM ${table} ${options.includeDrafts ? '' : "WHERE status = 'published'"} ORDER BY display_order ASC, id ASC`,
  ).map(mapMilestone);
}

export function getServices(options: { includeDrafts?: boolean } = {}): Service[] {
  return all<Raw>(
    `SELECT * FROM services ${options.includeDrafts ? '' : "WHERE status = 'published'"} ORDER BY display_order ASC, id ASC`,
  ).map(mapService);
}

export function getLabExperiments(options: { includeDrafts?: boolean } = {}): LabExperiment[] {
  return all<Raw>(
    `SELECT * FROM lab_experiments ${options.includeDrafts ? '' : "WHERE status = 'published'"} ORDER BY display_order ASC, id ASC`,
  ).map(mapLab);
}

export function getLabExperiment(slug: string, includeDrafts = false): LabExperiment | null {
  const row = get<Raw>(
    `SELECT * FROM lab_experiments WHERE slug = ?${includeDrafts ? '' : " AND status = 'published'"}`,
    [slug],
  );
  return row ? mapLab(row) : null;
}

export function getNavigation(placement = 'primary'): NavItem[] {
  return all<Raw>(
    "SELECT * FROM navigation_items WHERE placement = ? AND status = 'published' ORDER BY display_order ASC, id ASC",
    [placement],
  ).map((row) => ({
    id: num(row.id),
    label: str(row.label),
    href: str(row.href, '/'),
    placement: str(row.placement, 'primary'),
    displayOrder: num(row.display_order),
  }));
}

export function getCategories(): string[] {
  const rows = all<{ category: string }>(
    "SELECT DISTINCT category FROM projects WHERE status = 'published' ORDER BY category ASC",
  );
  return rows.map((row) => row.category);
}

export function dashboardStats() {
  return {
    projects: count('projects'),
    publishedProjects: count('projects', "status = 'published'"),
    draftProjects: count('projects', "status = 'draft'"),
    skills: count('skills'),
    services: count('services'),
    experiments: count('lab_experiments'),
    media: count('media_assets'),
    messages: count('contact_messages'),
    unreadMessages: count('contact_messages', "status = 'new'"),
    resumes: count('resumes'),
    activeResume: count('resumes', 'is_active = 1'),
  };
}
