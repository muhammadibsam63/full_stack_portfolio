import { PROJECT_CATEGORIES, SKILL_CATEGORIES } from './site';

export type FieldType = 'text' | 'textarea' | 'number' | 'select' | 'checkbox' | 'list' | 'url';

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  options?: string[];
  required?: boolean;
  help?: string;
  rows?: number;
  placeholder?: string;
  group?: string;
};

export type ResourceDef = {
  key: string;
  label: string;
  table: string;
  titleField: string;
  fields: FieldDef[];
  listFields: string[];
  orderBy: string;
  slugFrom?: string;
  statusField?: string;
  defaults?: Record<string, unknown>;
};

const STATUS = ['published', 'draft'];

export const RESOURCES: Record<string, ResourceDef> = {
  projects: {
    key: 'projects',
    label: 'Projects',
    table: 'projects',
    titleField: 'title',
    orderBy: 'display_order ASC, id DESC',
    slugFrom: 'title',
    statusField: 'status',
    listFields: ['title', 'category', 'status', 'featured', 'display_order', 'updated_at'],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, group: 'Identity' },
      { name: 'slug', label: 'Slug', type: 'text', help: 'Leave empty to generate from the title.', group: 'Identity' },
      { name: 'category', label: 'Category', type: 'select', options: [...PROJECT_CATEGORIES], required: true, group: 'Identity' },
      { name: 'year', label: 'Year', type: 'text', group: 'Identity' },
      { name: 'role', label: 'Your role', type: 'text', group: 'Identity' },
      { name: 'short_description', label: 'Short description', type: 'textarea', rows: 3, required: true, group: 'Summary' },
      { name: 'full_description', label: 'Overview', type: 'textarea', rows: 6, group: 'Case study' },
      { name: 'purpose', label: 'Purpose', type: 'textarea', rows: 4, group: 'Case study' },
      { name: 'problem', label: 'Problem / challenge', type: 'textarea', rows: 4, group: 'Case study' },
      { name: 'solution', label: 'Solution', type: 'textarea', rows: 4, group: 'Case study' },
      { name: 'architecture', label: 'Architecture', type: 'textarea', rows: 5, group: 'Case study' },
      { name: 'process', label: 'Development process', type: 'textarea', rows: 4, group: 'Case study' },
      { name: 'learnings', label: 'Challenges & learnings', type: 'textarea', rows: 4, group: 'Case study' },
      { name: 'features', label: 'Key features (one per line)', type: 'list', rows: 6, group: 'Detail' },
      { name: 'technologies', label: 'Technologies (comma separated)', type: 'list', group: 'Detail' },
      { name: 'thumbnail', label: 'Thumbnail URL', type: 'url', help: 'Use a media library URL such as /api/files/name.png', group: 'Media' },
      { name: 'gallery', label: 'Gallery image URLs (one per line)', type: 'list', rows: 4, group: 'Media' },
      { name: 'live_url', label: 'Live URL', type: 'url', group: 'Links' },
      { name: 'repo_url', label: 'Repository URL', type: 'url', group: 'Links' },
      { name: 'seo_title', label: 'SEO title', type: 'text', group: 'SEO' },
      { name: 'seo_description', label: 'SEO description', type: 'textarea', rows: 3, group: 'SEO' },
      { name: 'featured', label: 'Featured', type: 'checkbox', group: 'Publishing' },
      { name: 'display_order', label: 'Display order', type: 'number', group: 'Publishing' },
      { name: 'status', label: 'Status', type: 'select', options: STATUS, group: 'Publishing' },
    ],
    defaults: { status: 'draft', category: 'Full-Stack', featured: false, display_order: 100 },
  },
  skills: {
    key: 'skills',
    label: 'Skills',
    table: 'skills',
    titleField: 'name',
    orderBy: 'display_order ASC, id ASC',
    statusField: 'status',
    listFields: ['name', 'category', 'level_label', 'display_order', 'status'],
    fields: [
      { name: 'name', label: 'Skill', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'select', options: [...SKILL_CATEGORIES], required: true },
      { name: 'level_label', label: 'Level label', type: 'text', help: 'Words, not percentages — e.g. "Project experience".' },
      { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
      { name: 'display_order', label: 'Display order', type: 'number' },
      { name: 'status', label: 'Status', type: 'select', options: STATUS },
    ],
    defaults: { status: 'published', category: 'Frontend', level_label: 'Project experience', display_order: 100 },
  },
  experience: {
    key: 'experience',
    label: 'Experience',
    table: 'experience',
    titleField: 'title',
    orderBy: 'display_order ASC, id ASC',
    statusField: 'status',
    listFields: ['title', 'organisation', 'kind', 'display_order', 'status'],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'organisation', label: 'Organisation', type: 'text' },
      { name: 'kind', label: 'Type', type: 'select', options: ['training', 'hackathon', 'milestone', 'role'] },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'period', label: 'Period', type: 'text', help: 'Only add dates you can verify.' },
      { name: 'description', label: 'Description', type: 'textarea', rows: 4 },
      { name: 'highlights', label: 'Highlights (one per line)', type: 'list', rows: 4 },
      { name: 'display_order', label: 'Display order', type: 'number' },
      { name: 'status', label: 'Status', type: 'select', options: STATUS },
    ],
    defaults: { status: 'published', kind: 'milestone', display_order: 100 },
  },
  education: {
    key: 'education',
    label: 'Education',
    table: 'education',
    titleField: 'title',
    orderBy: 'display_order ASC, id ASC',
    statusField: 'status',
    listFields: ['title', 'institution', 'period', 'status'],
    fields: [
      { name: 'title', label: 'Qualification', type: 'text', required: true },
      { name: 'institution', label: 'Institution', type: 'text' },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'period', label: 'Period', type: 'text' },
      { name: 'description', label: 'Description', type: 'textarea', rows: 4 },
      { name: 'highlights', label: 'Highlights (one per line)', type: 'list', rows: 4 },
      { name: 'display_order', label: 'Display order', type: 'number' },
      { name: 'status', label: 'Status', type: 'select', options: STATUS },
    ],
    defaults: { status: 'published', display_order: 100 },
  },
  services: {
    key: 'services',
    label: 'Services',
    table: 'services',
    titleField: 'title',
    orderBy: 'display_order ASC, id ASC',
    slugFrom: 'title',
    statusField: 'status',
    listFields: ['title', 'slug', 'display_order', 'status'],
    fields: [
      { name: 'title', label: 'Service', type: 'text', required: true },
      { name: 'slug', label: 'Slug', type: 'text' },
      { name: 'summary', label: 'Summary', type: 'textarea', rows: 3, required: true },
      { name: 'description', label: 'Description', type: 'textarea', rows: 5 },
      { name: 'deliverables', label: 'Deliverables (one per line)', type: 'list', rows: 4 },
      { name: 'cta_label', label: 'CTA label', type: 'text' },
      { name: 'display_order', label: 'Display order', type: 'number' },
      { name: 'status', label: 'Status', type: 'select', options: STATUS },
    ],
    defaults: { status: 'published', display_order: 100, cta_label: 'Start a project' },
  },
  lab: {
    key: 'lab',
    label: 'Lab experiments',
    table: 'lab_experiments',
    titleField: 'title',
    orderBy: 'display_order ASC, id ASC',
    slugFrom: 'title',
    statusField: 'status',
    listFields: ['title', 'kind', 'display_order', 'status'],
    fields: [
      { name: 'title', label: 'Experiment', type: 'text', required: true },
      { name: 'slug', label: 'Slug', type: 'text' },
      { name: 'kind', label: 'Renderer', type: 'select', options: ['particles', 'liquid', 'orbital', 'shader', 'typography', 'motion', 'css-dimension', 'playground'] },
      { name: 'summary', label: 'Summary', type: 'textarea', rows: 3, required: true },
      { name: 'description', label: 'Description', type: 'textarea', rows: 4 },
      { name: 'accent', label: 'Accent colour', type: 'text' },
      { name: 'tech', label: 'Technologies (comma separated)', type: 'list' },
      { name: 'display_order', label: 'Display order', type: 'number' },
      { name: 'status', label: 'Status', type: 'select', options: STATUS },
    ],
    defaults: { status: 'published', kind: 'particles', accent: '#d6ad55', display_order: 100 },
  },
  navigation: {
    key: 'navigation',
    label: 'Navigation',
    table: 'navigation_items',
    titleField: 'label',
    orderBy: 'display_order ASC, id ASC',
    statusField: 'status',
    listFields: ['label', 'href', 'placement', 'display_order', 'status'],
    fields: [
      { name: 'label', label: 'Label', type: 'text', required: true },
      { name: 'href', label: 'Href', type: 'text', required: true, help: 'Internal path such as /projects' },
      { name: 'placement', label: 'Placement', type: 'select', options: ['primary', 'footer'] },
      { name: 'display_order', label: 'Display order', type: 'number' },
      { name: 'status', label: 'Status', type: 'select', options: STATUS },
    ],
    defaults: { status: 'published', placement: 'primary', display_order: 100 },
  },
};

export function getResource(key: string): ResourceDef {
  const resource = RESOURCES[key];
  if (!resource) throw new Error(`Unknown resource: ${key}`);
  return resource;
}

/** Coerces and whitelists an incoming payload against the resource definition. */
export function coercePayload(
  resource: ResourceDef,
  input: Record<string, unknown>,
  { partial = false }: { partial?: boolean } = {},
): Record<string, unknown> {
  const output: Record<string, unknown> = {};
  for (const field of resource.fields) {
    if (!(field.name in input)) {
      if (!partial && field.name in (resource.defaults ?? {})) output[field.name] = resource.defaults![field.name];
      continue;
    }
    const raw = input[field.name];
    switch (field.type) {
      case 'checkbox':
        output[field.name] = raw === true || raw === 'true' || raw === 1 || raw === '1' ? 1 : 0;
        break;
      case 'number':
        output[field.name] = raw === '' || raw === null || raw === undefined ? 0 : Number(raw) || 0;
        break;
      case 'list':
        output[field.name] = Array.isArray(raw) ? JSON.stringify(raw.map(String)) : JSON.stringify(
          String(raw ?? '')
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean),
        );
        break;
      default:
        output[field.name] = raw === null || raw === undefined ? '' : String(raw);
    }
  }
  return output;
}

export function validateRequired(resource: ResourceDef, payload: Record<string, unknown>): string[] {
  const missing: string[] = [];
  for (const field of resource.fields) {
    if (!field.required) continue;
    const value = payload[field.name];
    if (value === undefined || value === null || value === '') missing.push(field.label);
  }
  return missing;
}
