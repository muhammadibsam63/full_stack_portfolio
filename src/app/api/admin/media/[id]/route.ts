import fs from 'node:fs/promises';
import { ApiError, assertSameOrigin, handleRoute, jsonOk, readJson } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { get, run } from '@/lib/db';
import { logActivity } from '@/lib/settings';
import { resolveStoredFile } from '@/lib/storage';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireAdmin();
    const { id } = await params;
    const recordId = Number(id);

    const existing = get<{ id: number; filename: string }>('SELECT id, filename FROM media_assets WHERE id = ?', [
      recordId,
    ]);
    if (!existing) throw new ApiError('Media asset not found.', 404);

    const body = (await readJson(request)) as { alt?: unknown; caption?: unknown };
    const alt = typeof body.alt === 'string' ? body.alt.slice(0, 300) : undefined;
    const caption = typeof body.caption === 'string' ? body.caption.slice(0, 300) : undefined;
    if (alt === undefined && caption === undefined) throw new ApiError('Nothing to update.', 400);

    run('UPDATE media_assets SET alt = COALESCE(?, alt), caption = COALESCE(?, caption) WHERE id = ?', [
      alt ?? null,
      caption ?? null,
      recordId,
    ]);
    logActivity(user.email, 'update', 'media_assets', recordId, existing.filename);
    return jsonOk({ row: get('SELECT * FROM media_assets WHERE id = ?', [recordId]) });
  });
}

export async function DELETE(request: Request, { params }: Ctx) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireAdmin();
    const { id } = await params;
    const recordId = Number(id);

    const existing = get<{ id: number; filename: string; stored_name: string }>(
      'SELECT id, filename, stored_name FROM media_assets WHERE id = ?',
      [recordId],
    );
    if (!existing) throw new ApiError('Media asset not found.', 404);

    run('DELETE FROM media_assets WHERE id = ?', [recordId]);
    const path = resolveStoredFile('uploads', existing.stored_name);
    if (path) await fs.unlink(path).catch(() => undefined);

    logActivity(user.email, 'delete', 'media_assets', recordId, existing.filename);
    return jsonOk({ deleted: true });
  });
}
