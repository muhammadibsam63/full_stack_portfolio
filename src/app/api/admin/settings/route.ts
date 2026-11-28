import { assertSameOrigin, handleRoute, jsonOk, readJson } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { saveSetting } from '@/lib/settings';
import { getContent } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export async function GET() {
  return handleRoute(async () => {
    await requireAdmin();
    return jsonOk({ content: getContent() });
  });
}

export async function PUT(request: Request) {
  return handleRoute(async () => {
    assertSameOrigin(request);
    const user = await requireAdmin();
    const body = (await readJson(request)) as Record<string, unknown>;

    for (const [key, value] of Object.entries(body)) {
      saveSetting(key, value);
    }
    const { logActivity } = await import('@/lib/settings');
    logActivity(user.email, 'update', 'site_settings', undefined, Object.keys(body).join(', '));

    return jsonOk({ content: getContent() });
  });
}
