import { ApiError, assertSameOrigin, handleRoute, jsonOk, readJson } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { all, get, run } from '@/lib/db';
import { coercePayload, getResource, validateRequired } from '@/lib/resources';
import { logActivity } from '@/lib/settings';
import { slugify } from '@/lib/slug';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ resource: string }> };

function uniqueSlug(table: string, base: string, excludeId?: number) {
  const root = slugify(base) || 'item';
  let candidate = root;
  let n = 2;
  for (;;) {
    const row = get<{ id: number }>(`SELECT id FROM ${table} WHERE slug = ?`, [candidate]);
    if (!row || row.id === excludeId) return candidate;
    candidate = `${root}-${n++}`;
  }
}

export async function GET(_request: Request, { params }: Ctx) {
  return handleRoute(async () => {
    await requireAdmin();
    const { resource: key } = await params;
    const resource = getResource(key);
    const rows = all(`SELECT * FROM ${resource.table} ORDER BY ${resource.orderBy}`);
    return jsonOk({ resource: resource.key, rows });
  });
}

export async function POST(request: Request, { params }: Ctx) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireAdmin();
    const { resource: key } = await params;
    const resource = getResource(key);

    const body = (await readJson(request)) as Record<string, unknown>;
    const payload = coercePayload(resource, body);

    const missing = validateRequired(resource, payload);
    if (missing.length) {
      throw new ApiError(`Please complete: ${missing.join(', ')}.`, 422, { missing });
    }

    if (resource.slugFrom) {
      const source = String(payload.slug ?? '').trim() || String(payload[resource.slugFrom] ?? '');
      payload.slug = uniqueSlug(resource.table, source);
    }

    const columns = Object.keys(payload);
    const result = run(
      `INSERT INTO ${resource.table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
      Object.values(payload),
    );
    const id = Number(result.lastInsertRowid);
    logActivity(user.email, 'create', resource.table, id, String(payload[resource.titleField] ?? id));

    const row = get(`SELECT * FROM ${resource.table} WHERE id = ?`, [id]);
    return jsonOk({ row }, { status: 201 });
  });
}
