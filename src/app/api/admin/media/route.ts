import { ApiError, assertSameOrigin, handleRoute, jsonOk } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { all, run } from '@/lib/db';
import { logActivity } from '@/lib/settings';
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES, saveFile } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET() {
  return handleRoute(async () => {
    await requireAdmin();
    const rows = all('SELECT * FROM media_assets ORDER BY id DESC');
    return jsonOk({ rows });
  });
}

export async function POST(request: Request) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireAdmin();

    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File) || file.size === 0) throw new ApiError('Choose a file to upload.', 422);
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      throw new ApiError('Only PNG, JPEG, WEBP, AVIF, GIF or SVG images are allowed.', 415);
    }
    if (file.size > MAX_UPLOAD_BYTES) throw new ApiError('Images must be 8 MB or smaller.', 413);

    const stored = await saveFile('uploads', file);
    const alt = String(form.get('alt') ?? '').slice(0, 300);
    const caption = String(form.get('caption') ?? '').slice(0, 300);
    const url = `/api/media-file/${stored.storedName}`;

    const result = run(
      `INSERT INTO media_assets (filename, stored_name, url, mime, size, alt, caption, kind)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'image')`,
      [file.name, stored.storedName, url, file.type, stored.size, alt, caption],
    );

    const id = Number(result.lastInsertRowid);
    logActivity(user.email, 'upload', 'media_assets', id, file.name);
    return jsonOk({ id, url, storedName: stored.storedName }, { status: 201 });
  });
}
