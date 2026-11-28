import fs from 'node:fs/promises';
import { handleRoute } from '@/lib/api';
import { ensureActiveResume } from '@/lib/pdf';

export const dynamic = 'force-dynamic';

/** Streams the active CV. Generates it from CMS content if none exists yet. */
export async function GET(request: Request) {
  return handleRoute(async () => {
    const resume = await ensureActiveResume();
    const file = await fs.readFile(resume.file_path);
    const inline = new URL(request.url).searchParams.get('inline') === '1';
    const safeName = resume.file_name.replace(/[^\w.\-]+/g, '-');

    return new Response(new Uint8Array(file), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Length': String(file.byteLength),
        'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename="${safeName}"`,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  });
}
