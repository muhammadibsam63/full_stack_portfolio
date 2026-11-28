import { ApiError, assertSameOrigin, handleRoute, jsonOk, readJson } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { get, run } from '@/lib/db';
import { logActivity } from '@/lib/settings';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ id: string }> };
const STATUSES = ['new', 'read', 'archived'];

export async function PATCH(request: Request, { params }: Ctx) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireAdmin();
    const { id } = await params;
    const recordId = Number(id);

    const existing = get<{ id: number; subject: string }>('SELECT id, subject FROM contact_messages WHERE id = ?', [
      recordId,
    ]);
    if (!existing) throw new ApiError('Message not found.', 404);

    const body = (await readJson(request)) as { status?: unknown };
    if (typeof body.status !== 'string' || !STATUSES.includes(body.status)) {
      throw new ApiError('Status must be new, read or archived.', 422);
    }

    run('UPDATE contact_messages SET status = ? WHERE id = ?', [body.status, recordId]);
    logActivity(user.email, 'update', 'contact_messages', recordId, `${existing.subject} → ${body.status}`);
    return jsonOk({ row: get('SELECT * FROM contact_messages WHERE id = ?', [recordId]) });
  });
}

export async function DELETE(request: Request, { params }: Ctx) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireAdmin();
    const { id } = await params;
    const recordId = Number(id);

    const existing = get<{ id: number; subject: string }>('SELECT id, subject FROM contact_messages WHERE id = ?', [
      recordId,
    ]);
    if (!existing) throw new ApiError('Message not found.', 404);

    run('DELETE FROM contact_messages WHERE id = ?', [recordId]);
    logActivity(user.email, 'delete', 'contact_messages', recordId, existing.subject);
    return jsonOk({ deleted: true });
  });
}
