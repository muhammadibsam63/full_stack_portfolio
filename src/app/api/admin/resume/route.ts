import fs from 'node:fs/promises';
import { ApiError, assertSameOrigin, handleRoute, jsonOk } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { all, get, run } from '@/lib/db';
import { ensureActiveResume, regenerateResume } from '@/lib/pdf';
import { logActivity } from '@/lib/settings';
import { ALLOWED_DOCUMENT_TYPES, MAX_UPLOAD_BYTES, saveFile } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET() {
  return handleRoute(async () => {
    await requireAdmin();
    const rows = all('SELECT * FROM resumes ORDER BY is_active DESC, id DESC');
    return jsonOk({ rows });
  });
}

/** Uploads a replacement PDF, or regenerates the CV from CMS content. */
export async function POST(request: Request) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireAdmin();

    const contentType = request.headers.get('content-type') ?? '';

    if (contentType.includes('application/json')) {
      const body = (await request.json().catch(() => ({}))) as { action?: string; label?: string };
      if (body.action !== 'generate') throw new ApiError('Unknown action.', 400);
      const record = await regenerateResume();
      logActivity(user.email, 'generate', 'resumes', record.id, record.label);
      return jsonOk({ resume: record }, { status: 201 });
    }

    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File) || file.size === 0) throw new ApiError('Choose a PDF to upload.', 422);
    if (!ALLOWED_DOCUMENT_TYPES.includes(file.type)) throw new ApiError('Only PDF files are allowed.', 415);
    if (file.size > MAX_UPLOAD_BYTES) throw new ApiError('The PDF must be 8 MB or smaller.', 413);

    const header = Buffer.from(await file.slice(0, 5).arrayBuffer()).toString('utf8');
    if (header !== '%PDF-') throw new ApiError('That file is not a valid PDF.', 415);

    const stored = await saveFile('resumes', file);
    const label = String(form.get('label') ?? 'Uploaded CV').slice(0, 120);
    const version = String(form.get('version') ?? '1.0').slice(0, 20);

    run('UPDATE resumes SET is_active = 0');
    const result = run(
      `INSERT INTO resumes (label, version, file_name, file_path, size, origin, notes, is_active)
       VALUES (?, ?, ?, ?, ?, 'uploaded', ?, 1)`,
      [label, version, file.name, stored.fullPath, stored.size, String(form.get('notes') ?? '').slice(0, 300)],
    );

    const id = Number(result.lastInsertRowid);
    logActivity(user.email, 'upload', 'resumes', id, file.name);
    return jsonOk({ resume: get('SELECT * FROM resumes WHERE id = ?', [id]) }, { status: 201 });
  });
}

/** Activates an existing version, or deletes one. */
export async function PATCH(request: Request) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireAdmin();
    const body = (await readJsonSafe(request)) as { id?: number; action?: string };

    const id = Number(body.id);
    const row = get<{ id: number; label: string; file_path: string }>('SELECT id, label, file_path FROM resumes WHERE id = ?', [id]);
    if (!row) throw new ApiError('Resume version not found.', 404);

    if (body.action === 'activate') {
      if (!row.file_path) throw new ApiError('This version has no file.', 422);
      await fs.access(row.file_path).catch(() => {
        throw new ApiError('The stored PDF is missing. Re-upload or regenerate it.', 422);
      });
      run('UPDATE resumes SET is_active = 0');
      run('UPDATE resumes SET is_active = 1 WHERE id = ?', [id]);
      logActivity(user.email, 'activate', 'resumes', id, row.label);
      return jsonOk({ resume: get('SELECT * FROM resumes WHERE id = ?', [id]) });
    }

    throw new ApiError('Unknown action.', 400);
  });
}

export async function DELETE(request: Request) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireAdmin();
    const id = Number(new URL(request.url).searchParams.get('id'));

    const row = get<{ id: number; label: string; file_path: string; is_active: number }>(
      'SELECT id, label, file_path, is_active FROM resumes WHERE id = ?',
      [id],
    );
    if (!row) throw new ApiError('Resume version not found.', 404);
    if (row.is_active) throw new ApiError('Activate another version before deleting the active CV.', 409);

    run('DELETE FROM resumes WHERE id = ?', [id]);
    if (row.file_path) await fs.unlink(row.file_path).catch(() => undefined);
    logActivity(user.email, 'delete', 'resumes', id, row.label);
    return jsonOk({ deleted: true });
  });
}

async function readJsonSafe(request: Request) {
  try {
    return await request.json();
  } catch {
    throw new ApiError('Invalid JSON body.', 400);
  }
}

export { ensureActiveResume };
