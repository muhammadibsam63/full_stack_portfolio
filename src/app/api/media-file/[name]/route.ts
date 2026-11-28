import fs from 'node:fs/promises';
import path from 'node:path';
import { ApiError, handleRoute } from '@/lib/api';
import { storageRoot } from '@/lib/storage';

export const dynamic = 'force-dynamic';

const TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
};

/** Serves locally stored media. Only flat file names are accepted. */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  return handleRoute(async () => {
    const { name } = await params;
    if (!/^[A-Za-z0-9._-]+$/.test(name) || name.includes('..')) {
      throw new ApiError('Not found.', 404);
    }

    const root = storageRoot('uploads');
    const target = path.join(root, name);
    if (path.dirname(path.resolve(target)) !== path.resolve(root)) {
      throw new ApiError('Not found.', 404);
    }

    let file: Buffer;
    try {
      file = await fs.readFile(target);
    } catch {
      throw new ApiError('Not found.', 404);
    }

    const type = TYPES[path.extname(name).toLowerCase()] ?? 'application/octet-stream';

    return new Response(new Uint8Array(file), {
      headers: {
        'Content-Type': type,
        'Content-Length': String(file.byteLength),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  });
}
