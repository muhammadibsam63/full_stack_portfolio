import { DEFAULT_CONTENT, type SiteContent } from './site';
import { all, get, run } from './db';

/** Deep-merges stored settings over the defaults so new keys always resolve. */
function merge<T>(base: T, override: unknown): T {
  if (override === null || override === undefined) return base;
  if (Array.isArray(base)) return (Array.isArray(override) ? override : base) as T;
  if (typeof base === 'object' && base !== null && typeof override === 'object' && !Array.isArray(override)) {
    const result: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const [key, value] of Object.entries(override as Record<string, unknown>)) {
      if (key in result) result[key] = merge(result[key], value);
    }
    return result as T;
  }
  return (typeof override === typeof base ? override : base) as T;
}

export function getContent(): SiteContent {
  const rows = all<{ key: string; value: string }>('SELECT key, value FROM site_settings');
  const content: SiteContent = structuredClone(DEFAULT_CONTENT);
  for (const row of rows) {
    const key = row.key as keyof SiteContent;
    if (!(key in content)) continue;
    try {
      (content as Record<string, unknown>)[key] = merge(content[key], JSON.parse(row.value));
    } catch {
      // Ignore malformed stored JSON and fall back to the default copy.
    }
  }
  return content;
}

export function getSetting<T>(key: keyof SiteContent): T {
  return getContent()[key] as T;
}

export function saveSetting(key: string, value: unknown) {
  run(
    `INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`,
    [key, JSON.stringify(value)],
  );
}

export function logActivity(actor: string, action: string, entity: string, entityId?: string | number, detail = '') {
  run(
    'INSERT INTO activity_log (actor, action, entity, entity_id, detail) VALUES (?, ?, ?, ?, ?)',
    [actor, action, entity, entityId !== undefined ? String(entityId) : null, detail],
  );
}

export function recentActivity(limit = 12) {
  return all<{ id: number; actor: string; action: string; entity: string; entity_id: string | null; detail: string; created_at: string }>(
    'SELECT * FROM activity_log ORDER BY datetime(created_at) DESC, id DESC LIMIT ?',
    [limit],
  );
}

export function findSetting(key: string): unknown {
  const row = get<{ value: string }>('SELECT value FROM site_settings WHERE key = ?', [key]);
  if (!row) return null;
  try {
    return JSON.parse(row.value);
  } catch {
    return null;
  }
}
