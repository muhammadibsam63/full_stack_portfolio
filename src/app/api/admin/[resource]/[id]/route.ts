import { ApiError, assertSameOrigin, handleRoute, jsonOk, readJson } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { get, run } from '@/lib/db';
import { coercePayload, getResource, validateRequired } from '@/lib/resources';
import { logActivity } from '@/lib/settings';
import { slugify } from '@/lib/slug';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ resource: string; id: string }> };

function uniqueSlug(table: string, base: string, excludeId: number) {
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
    const { resource: key, id } = await params;
    const resource = getResource(key);
    const row = get(`SELECT * FROM ${resource.table} WHERE id = ?`, [Number(id)]);
    if (!row) throw new ApiError('Record not found.', 404);
    return jsonOk({ row });
  });
}

export async function PATCH(request: Request, { params }: Ctx) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireAdmin();
    const { resource: key, id } = await params;
    const resource = getResource(key);
    const recordId = Number(id);

    const existing = get<Record<string, unknown>>(`SELECT * FROM ${resource.table} WHERE id = ?`, [recordId]);
    if (!existing) throw new ApiError('Record not found.', 404);

    const body = (await readJson(request)) as Record<string, unknown>;
    const patch = coercePayload(resource, body, { partial: true });
    if (!Object.keys(patch).length) throw new ApiError('Nothing to update.', 400);

    const merged = { ...existing, ...patch };
    const missing = validateRequired(resource, merged);
    if (missing.length) throw new ApiError(`Please complete: ${missing.join(', ')}.`, 422, { missing });

    if (resource.slugFrom) {
      const source = String(patch.slug ?? existing.slug ?? existing[resource.slugFrom] ?? '');
      merged.slug = uniqueSlug(resource.table, source, recordId);
      patch.slug = merged.slug;
    }

    const columns = Object.keys(patch);
    run(
      `UPDATE ${resource.table} SET ${columns.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`,
      [...Object.values(patch), recordId],
    );
    logActivity(user.email, 'update', resource.table, recordId, String(merged[resource.titleField] ?? recordId));

    const row = get(`SELECT * FROM ${resource.table} WHERE id = ?`, [recordId]);
    return jsonOk({ row });
  });
}

export async function DELETE(request: Request, { params }: Ctx) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireAdmin();
    const { resource: key, id } = await params;
    const resource = getResource(key);
    const recordId = Number(id);

    const existing = get<Record<string, unknown>>(`SELECT * FROM ${resource.table} WHERE id = ?`, [recordId]);
    if (!existing) throw new ApiError('Record not found.', 404);

    run(`DELETE FROM ${resource.table} WHERE id = ?`, [recordId]);
    logActivity(user.email, 'delete', resource.table, recordId, String(existing[resource.titleField] ?? recordId));
    return jsonOk({ deleted: true });
  });
}
